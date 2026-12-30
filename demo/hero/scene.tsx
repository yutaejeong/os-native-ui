import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  AppBar, Button, Card, Checkbox, IconButton, List, ListItem, Navigation, Progress, NativeUI,
  SegmentedControl, Slider, Switch, TextField, type Design,
} from "../../src/index.js";
import { advance, playing } from "./clock.js";
import { back, bell, cloud, disk, heart, home, homeFill, person, personFill, plus, shelf, shelfFill } from "./glyphs.js";

/** 한 바퀴(ms). 모든 움직임이 이 시간에 제자리로 돌아온다 */
export const LOOP = 7200;

const wave = (t: number, phase = 0, times = 1) => Math.sin((t / LOOP) * times * 2 * Math.PI + phase);
/** from에서 to까지만 참 */
const during = (t: number, from: number, to: number) => t >= from && t < to;

declare global {
  interface Window {
    LOOP: number;
    seek(t: number): void;
  }
}

function useClock() {
  const [t, setT] = useState(0);
  useEffect(() => {
    window.LOOP = LOOP;
    window.seek = (at) => {
      flushSync(() => setT(at % LOOP));
      advance(at, LOOP);
    };
    if (!playing) return;
    let id = requestAnimationFrame(function tick(now) {
      setT(now % LOOP);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return t;
}

/** 판 위에 떠 있는 한 층. 바탕이 없는 층은 그림자를 끈다 */
function Layer({ x, y, w, h, z, lift, r = 12, drop = true, children, style }: {
  x: number; y: number; w?: number; h?: number; z: number; lift: number; r?: number | string; drop?: boolean; children: ReactNode; style?: CSSProperties;
}) {
  const up = 2 + z * lift;
  // 판과 그림자는 움직이지 않는다. 천천히 변하는 그러데이션은 WebP에서 얼룩이 된다
  const shade = 2 + z * 0.8;
  return (
    <div className="layer" style={{ left: x, top: y, width: w, height: h }}>
      {drop && <i className="drop" style={{ borderRadius: r, transform: `translate3d(${-shade * 0.18}px, ${shade * 0.3}px, 1px)`, filter: `blur(${4 + shade * 0.16}px)` }} />}
      <div className="face" style={{ transform: `translateZ(${up}px)`, ...style }}>{children}</div>
    </div>
  );
}

const TABS = ["home", "library", "you"] as const;
const RANGES = ["Day", "Week", "Month"];

type Place = "bar" | "range" | "list" | "card" | "check" | "field" | "act" | "prog" | "nav";
/** 판의 크기와 층의 자리 [x, y, 너비]. 0이면 내용에 맞춘다 */
const PHONE: { size: [number, number]; at: Record<Place, [number, number, number]> } = {
  size: [340, 740],
  at: { bar: [0, 0, 340], range: [16, 88, 308], list: [16, 146, 308], card: [16, 344, 308], check: [16, 452, 296], field: [16, 502, 308], act: [16, 606, 0], prog: [16, 0, 0], nav: [0, 656, 340] },
};
const FRAMES: Record<Design, typeof PHONE> = {
  ios: PHONE,
  android: PHONE,
  macos: {
    size: [760, 400],
    at: { bar: [236, 0, 524], range: [252, 60, 0], list: [252, 106, 236], card: [508, 106, 236], check: [510, 196, 230], field: [252, 246, 236], act: [508, 265, 0], prog: [252, 340, 492], nav: [0, 0, 236] },
  },
  windows: {
    size: [720, 500],
    at: { bar: [49, 0, 671], range: [73, 78, 0], list: [73, 140, 300], card: [397, 140, 300], check: [397, 270, 288], field: [73, 324, 300], act: [397, 360, 0], prog: [73, 446, 624], nav: [0, 0, 48] },
  },
};

/** 네 판에 똑같은 컴포넌트를 준다. 다른 것은 자리(좁은 판, 넓은 판)뿐이다 */
function Slab({ design, scheme, t, phase, name, by, style }: {
  design: Design; scheme: "light" | "dark"; t: number; phase: number; name: string; by: string; style: CSSProperties;
}) {
  const { size: [W, H], at } = FRAMES[design];
  const wide = FRAMES[design] !== PHONE;
  const glass = design === "ios" || design === "macos";
  const round = design === "macos" ? 10 : wide ? 4 : 20;
  // 층이 벌어졌다 모인다
  const lift = 0.78 + 0.62 * wave(t, phase);
  // 상태는 판마다 조금씩 늦게 바뀐다
  const s = t - 260 * (phase / 2.1);
  const tab = TABS[during(s, 1200, 3100) ? 1 : during(s, 3100, 5000) ? 2 : 0]!;
  const range = RANGES[during(s, 1700, 3700) ? 2 : during(s, 3700, 5500) ? 0 : 1]!;
  const place = (k: Place) => ({ x: at[k][0], y: at[k][1], w: at[k][2] || undefined });

  return (
    <>
    <div className="ground" style={{ width: W, height: H, ...style }} />
    <NativeUI design={design} scheme={scheme} className="slab" style={{ width: W, height: H, ...style }}>
      {Array.from({ length: 9 }, (_, i) => <div key={i} className="edge" style={{ transform: `translateZ(${-2 * (i + 1)}px)` }} />)}
      <div className="plate" />
      <p className="caption"><b>{name}</b> {by}</p>

      <Layer {...place("bar")} z={12} lift={lift} r={0} drop={!glass} style={glass ? {} : { overflow: "hidden", borderRadius: wide ? "0 12px 0 0" : "34px 34px 0 0" }}>
        <AppBar
          title="Settings"
          leading={<IconButton label="Back">{back}</IconButton>}
          trailing={<IconButton label="Add">{plus}</IconButton>}
        />
      </Layer>
      <Layer {...place("range")} z={26} lift={lift} r={design === "macos" ? 8 : 18} drop={design !== "windows"}>
        <SegmentedControl label="Range" options={RANGES.map((v) => ({ value: v, label: v }))} value={range} onValueChange={() => {}} />
      </Layer>
      <Layer {...place("list")} z={20} lift={lift} r={round}>
        <List variant="secondary">
          <ListItem leading={bell} label="Notifications" trailing={<Switch aria-label="Notifications" checked={!during(s, 900, 4300)} onChange={() => {}} />} />
          <ListItem leading={cloud} label="Backup" trailing={<Switch aria-label="Backup" checked={during(s, 2300, 6000)} onChange={() => {}} />} />
          <ListItem leading={disk} label="Storage" value="64 GB" navigates onClick={() => {}} />
        </List>
      </Layer>
      <Layer {...place("card")} z={46} lift={lift} r={round}>
        <Card variant="raised">
          <Slider label="Brightness" value={Math.round(1000 * (0.52 - 0.3 * wave(t, phase * 0.4))) / 10} step={0.1} onValueChange={() => {}} />
        </Card>
      </Layer>
      <Layer {...place("check")} z={14} lift={lift} drop={false} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Checkbox label="Sync over Wi-Fi" checked={!during(s, 2700, 5200)} onChange={() => {}} />
        <Progress aria-label="Syncing" shape="circular" size="small" />
      </Layer>
      <Layer {...place("field")} z={22} lift={lift} r={12} drop={design !== "android"}>
        <TextField label="Device name" defaultValue="Studio" />
      </Layer>
      <Layer {...place("act")} z={40} lift={lift} r={24} style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Button variant="primary">Save</Button>
        <Button>Cancel</Button>
        <IconButton label="Favorite" pressed={!during(s, 1500, 4700)}>{heart}</IconButton>
      </Layer>
      {wide && (
        <Layer {...place("prog")} z={24} lift={lift} r={2}>
          <Progress aria-label="Backup" value={55 + 35 * wave(t, -1.2)} />
        </Layer>
      )}
      <Layer {...place("nav")} h={wide ? H : 84} z={wide ? 12 : 40} lift={lift} r={design === "macos" ? 18 : wide ? 0 : 28} drop={design !== "macos"} style={design === "windows" ? { overflow: "hidden", borderRadius: "12px 0 0 12px" } : design === "android" ? { overflow: "hidden", borderRadius: "0 0 34px 34px" } : {}}>
        <div style={{ width: W, height: "100%" }}>
          <Navigation
            label="Main"
            value={tab}
            items={[
              { value: "home", label: "Home", icon: home, selectedIcon: homeFill },
              { value: "library", label: "Library", icon: shelf, selectedIcon: shelfFill, badge: 3, badgeLabel: "3 new" },
              { value: "you", label: "You", icon: person, selectedIcon: personFill },
            ]}
            style={{ minBlockSize: 0, blockSize: "100%", background: "none" }}
          />
        </div>
      </Layer>
    </NativeUI>
    </>
  );
}

export function Hero({ scheme }: { scheme: "light" | "dark" }) {
  const t = useClock();
  const slab = { scheme, t };
  return (
    <main className="stage">
      <header className="brand">
        <h1>os-native-ui</h1>
        <p>One set of React components.<br />Native on every platform.</p>
      </header>
      <div className="world" style={{ transform: "translate(-34px, 62px) scale(.85) rotateX(52deg) rotateZ(-34deg)" }}>
        <Slab {...slab} design="ios" name="iOS" by="Liquid Glass" phase={0} style={{ left: -634, top: -514 }} />
        <Slab {...slab} design="android" name="Android" by="Material 3" phase={1.6} style={{ left: -285, top: -424 }} />
        <Slab {...slab} design="macos" name="macOS" by="Liquid Glass" phase={3.2} style={{ left: 96, top: -590 }} />
        <Slab {...slab} design="windows" name="Windows" by="Fluent 2" phase={4.8} style={{ left: 96, top: -50 }} />
      </div>
    </main>
  );
}
