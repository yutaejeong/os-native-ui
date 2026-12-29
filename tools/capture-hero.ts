/**
 * README 이미지를 다시 찍는다: `node tools/capture-hero.ts [hero|compare]`
 *
 * 설치된 Chrome과 ffmpeg(libwebp)를 쓰고 저장소에는 의존성을 더하지 않는다. 자리가 다르면 CHROME, FFMPEG로 알려 준다.
 * KEEP=1이면 프레임 PNG를 남긴다.
 * 화면을 녹화하지 않고 시각을 하나씩 옮기며 찍으므로 느린 컴퓨터에서도 결과가 같다.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { createServer } from "vite";

const FPS = 20;
/** 이 크기(바이트)를 넘으면 품질을 낮춰 다시 만든다 */
const LIMIT = 4_800_000;
const root = join(import.meta.dirname, "..");
const out = join(root, "docs/assets");
const only = process.argv[2];
const ffmpeg = process.env.FFMPEG ?? "ffmpeg";
const chrome = process.env.CHROME ?? [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => existsSync(p));
if (!chrome) throw new Error("Chrome을 찾지 못했습니다. CHROME에 실행 파일 경로를 넣어 주세요.");

const work = mkdtempSync(join(tmpdir(), "nui-hero-"));
mkdirSync(out, { recursive: true });

const server = await createServer({
  root: join(root, "demo"),
  configFile: join(root, "demo/vite.config.ts"),
  cacheDir: join(work, "vite"),
  logLevel: "error",
  server: { port: 0, hmr: false, watch: null },
});
await server.listen();
const { port } = server.httpServer!.address() as { port: number };

const proc = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${join(work, "chrome")}`, "--hide-scrollbars", "--no-first-run", "about:blank"]);
const endpoint = await new Promise<string>((ok, fail) => {
  let log = "";
  proc.stderr.on("data", (d) => {
    log += d;
    const url = /ws:\/\/\S+/.exec(log)?.[0];
    if (url) ok(url);
  });
  proc.once("error", fail);
  proc.once("exit", () => fail(new Error(log)));
});

const socket = new WebSocket(endpoint);
await new Promise((ok) => socket.addEventListener("open", ok));
let id = 0;
const waiting = new Map<number, { ok: (v: any) => void; fail: (e: Error) => void }>();
socket.addEventListener("message", (e) => {
  const m = JSON.parse(String(e.data));
  const w = waiting.get(m.id);
  if (!w) return;
  waiting.delete(m.id);
  if (m.error) w.fail(new Error(m.error.message));
  else w.ok(m.result);
});
const send = (method: string, params: object = {}, sessionId?: string) =>
  new Promise<any>((ok, fail) => {
    waiting.set(++id, { ok, fail });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

async function open(query: string, width: number, height: number, scale: number) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (method: string, params?: object) => send(method, params, sessionId);
  await s("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
  await s("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  await s("Page.navigate", { url: `http://localhost:${port}/hero/index.html?${query}` });
  const run = async (expression: string) => {
    const r = await s("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const until = async (expression: string) => {
    for (let i = 0; !(await run(expression).catch(() => false)); i++) {
      if (i > 300) throw new Error(`기다리다 그만둠: ${expression}`);
      await sleep(100);
    }
  };
  const shot = async (file: string) => {
    const { data } = await s("Page.captureScreenshot", { format: "png" });
    writeFileSync(file, Buffer.from(data, "base64"));
  };
  return { run, until, shot, close: () => send("Target.closeTarget", { targetId }) };
}

const report = (file: string) => console.log(`${file}  ${(statSync(file).size / 1e6).toFixed(2)} MB`);

try {
  for (const scheme of ["light", "dark"]) {
    if (only !== "compare") {
      const page = await open(`scheme=${scheme}`, 1600, 900, 1);
      await page.until("typeof seek === 'function'");
      const loop: number = await page.run("LOOP");
      const count = Math.round((loop / 1000) * FPS);
      const frames = join(work, scheme);
      mkdirSync(frames);
      // 첫 바퀴는 흘려보내고 둘째 바퀴를 찍는다. 그래야 끝에서 처음으로 넘어가는 전환까지 이어진다
      for (let i = 0; i < count * 2; i++) {
        await page.run(`seek(${(i * 1000) / FPS})`);
        if (i >= count) await page.shot(join(frames, `${String(i - count).padStart(4, "0")}.png`));
      }
      await page.close();
      const file = join(out, `hero-${scheme}.webp`);
      for (let quality = 92; ; quality -= 4) {
        execFileSync(ffmpeg, [
          "-loglevel", "error", "-y", "-framerate", String(FPS), "-i", join(frames, "%04d.png"),
          "-c:v", "libwebp_anim", "-pix_fmt", "yuva420p", "-quality", String(quality), "-compression_level", "4", "-loop", "0", file,
        ]);
        if (statSync(file).size <= LIMIT || quality <= 40) break;
      }
      report(file);
    }
    if (only !== "hero")
      for (const shot of ["screen", "dialog"]) {
        const page = await open(`view=compare&scheme=${scheme}&shot=${shot}`, 1320, 860, 1.25);
        await page.until("document.querySelectorAll('iframe').length === 3 && [...document.querySelectorAll('iframe')].every((f) => f.contentDocument.querySelector('.app'))");
        await sleep(1500);
        const png = join(work, "still.png");
        await page.shot(png);
        await page.close();
        const file = join(out, `compare-${shot}-${scheme}.webp`);
        execFileSync(ffmpeg, ["-loglevel", "error", "-y", "-i", png, "-c:v", "libwebp", "-pix_fmt", "yuva420p", "-quality", "88", "-compression_level", "6", file]);
        report(file);
      }
  }
} finally {
  await send("Browser.close").catch(() => {});
  socket.close();
  await server.close();
  await sleep(500);
  if (process.env.KEEP) console.log(`프레임: ${work}`);
  else rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
