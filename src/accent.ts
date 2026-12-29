import type { CSSProperties } from "react";

export interface AccentProps {
  /** 브랜드 색. 생략하면 바깥 NativeUI를 따르고, 바깥에도 없으면 디자인의 기본 강조색 */
  accent?: string;
  /** 어두울 때의 브랜드 색. 기본값은 accent */
  accentDark?: string;
  /** accent 위의 글자색. accent가 #hex나 rgb()면 대비를 계산해 고르고, 아니면 직접 준다 */
  onAccent?: string;
  onAccentDark?: string;
}

type RGB = [number, number, number];

/** #rgb, #rrggbb, rgb(r g b), rgb(r, g, b). 투명한 색과 다른 형식은 null */
function parse(color: string): RGB | null {
  const c = color.trim();
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(c)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((d) => d + d).join("") : hex;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as RGB;
  }
  const rgb = /^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*\)$/i.exec(c);
  return rgb && [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
}

/** WCAG 상대 휘도 */
export function luminance(rgb: readonly number[]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as RGB;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 흰 글자가 4.5:1을 넘으면 흰색, 아니면 검정. 둘 중 하나는 언제나 4.5:1을 넘는다. 읽을 수 없는 색이면 undefined */
export function onColor(color: string): string | undefined {
  const rgb = parse(color);
  return rgb ? (1.05 / (luminance(rgb) + 0.05) >= 4.5 ? "#ffffff" : "#000000") : undefined;
}

/** base.css의 [data-nui-accent] 규칙이 읽는 입력값. 빠진 값은 CSS가 기본값을 갖는다 */
export function accentStyle({ accent, accentDark, onAccent, onAccentDark }: AccentProps): CSSProperties {
  if (!accent) return {};
  const vars = {
    "--nui-accent": accent,
    "--nui-accent-dark": accentDark,
    "--nui-on-accent": onAccent ?? onColor(accent),
    "--nui-on-accent-dark": onAccentDark ?? (accentDark ? onColor(accentDark) : undefined),
  };
  return Object.fromEntries(Object.entries(vars).filter(([, v]) => v !== undefined)) as CSSProperties;
}
