import { useEffect, useRef } from "react";
import { NativeUI, SegmentedControl, type Design } from "os-native-ui";
import { component } from "./examples.js";
import { previews } from "./previews.js";
import type { Look } from "./frame.js";
import { useSettings, useText } from "./state.js";

/** 같은 출처의 iframe. 디자인과 명암은 메시지로 바꾸므로 안의 상태가 이어진다 */
export function Frame({ path, design, title, ...rest }: { path: string; design: Design; title: string; className?: string; style?: React.CSSProperties; inert?: boolean }) {
  const { scheme } = useSettings();
  const ref = useRef<HTMLIFrameElement>(null);
  const look: Look = { design, scheme };
  const src = useRef(`/frame/${path}?design=${design}&scheme=${scheme}`);
  const latest = useRef(look);
  latest.current = look;
  useEffect(() => {
    const send = () => ref.current?.contentWindow?.postMessage({ look: latest.current }, location.origin);
    send();
    const ready = (e: MessageEvent) => {
      if (e.source === ref.current?.contentWindow && e.data?.ready) send();
    };
    addEventListener("message", ready);
    return () => removeEventListener("message", ready);
  }, [design, scheme]);
  return <iframe {...rest} ref={ref} title={title} src={src.current} loading="lazy" tabIndex={rest.inert ? -1 : undefined} />;
}

/** 고르는 컨트롤 자체도 라이브러리의 것이다 */
export function DesignPicker<T extends string>({ value, options, onChange, design }: { value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void; design: Design }) {
  const { scheme } = useSettings();
  const t = useText();
  return (
    <NativeUI design={design} scheme={scheme}>
      <SegmentedControl className="picker" data-many={options.length > 4 || undefined} label={t(["Design", "디자인"])} options={options} value={value} onValueChange={onChange} />
    </NativeUI>
  );
}

export function Preview({ slug, zoom, design, name }: { slug: string; zoom?: number; design: Design; name: string }) {
  const { scheme } = useSettings();
  if (zoom) {
    return (
      <div className="preview" inert>
        <Frame inert path={`preview/${slug}`} design={design} title={name} style={{ width: `${100 / zoom}%`, height: `${100 / zoom}%`, transform: `scale(${zoom})` }} />
      </div>
    );
  }
  const View = previews[slug]!;
  return (
    <div className="preview" inert>
      <NativeUI design={design} scheme={scheme} className="preview-body"><View /></NativeUI>
    </div>
  );
}

export function Live({ file, design }: { file: string; design: Design }) {
  const { scheme } = useSettings();
  const View = component(file);
  return <NativeUI design={design} scheme={scheme} className="live"><View /></NativeUI>;
}
