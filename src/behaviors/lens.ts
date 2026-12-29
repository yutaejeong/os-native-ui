/** 모서리가 완전히 둥근 상자. 가운데와 크기(px)로 적는다 */
export interface LensBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

const n = (v: number) => +v.toFixed(2);

const pill = ({ x, y, w, h }: LensBox) => {
  const r = Math.min(w, h) / 2;
  const a = `a${n(r)} ${n(r)} 0 0 1`;
  const [across, down] = [n(w - 2 * r), n(h - 2 * r)];
  return `M${n(x - w / 2 + r)} ${n(y - h / 2)}h${across}${a} ${n(r)} ${n(r)}v${down}${a} ${n(-r)} ${n(r)}h${-across}${a} ${n(-r)} ${n(-r)}v${-down}${a} ${n(r)} ${n(-r)}Z`;
};

export const lensPath = (box: LensBox) => `path("${pill(box)}")`;

/** 렌즈 자리만 뚫린 모양. 바깥은 그림자와 배지가 잘리지 않게 넉넉히 둔다 */
export const holePath = (box: LensBox, width: number, height: number) =>
  `path(evenodd, "M-99 -99H${n(width + 99)}V${n(height + 99)}H-99Z${pill(box)}")`;

interface Hole {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * 선택 표시를 렌즈로 쓴다. 표시가 지금 놓인 자리와 크기를 재서, 칸의 복제본은 렌즈 모양으로 오리고
 * (`--nui-run-lens`) 막대와 진짜 아이콘·라벨에는 그 자리에 구멍을 낸다(`--nui-run-hole`).
 * Safari에는 뒤의 것을 확대하는 기능이 없어서 복제본을 확대한다. 표시의 모양과 확대율은 모두 CSS가 정한다.
 *
 * 구멍은 칸이 아니라 그 안의 아이콘과 라벨에 낸다. clip-path는 누르는 자리까지 없애므로 칸에 내면 click이 사라진다.
 */
export function createLens(el: HTMLElement, name: string) {
  const find = (part: string) => el.querySelector<HTMLElement>(`:scope > .nui-${name}__${part}`);
  let holes: Hole[] | null = null;

  const measure = (lens: HTMLElement, left: number, top: number, k: number): Hole[] =>
    [...el.querySelectorAll<HTMLElement>(`.nui-${name}__icon, .nui-${name}__label`)]
      .filter((e) => !lens.contains(e))
      .map((e) => {
        const r = e.getBoundingClientRect();
        return { el: e, x: (r.left - left) * k, y: (r.top - top) * k, w: r.width * k, h: r.height * k };
      });

  const clear = () => {
    for (const { el: e } of holes ?? []) {
      e.style.removeProperty("--nui-run-hole");
      if (!e.style.length) e.removeAttribute("style");
    }
    holes = null;
    for (const v of ["lens", "hole", "lens-x", "lens-y"]) el.style.removeProperty(`--nui-run-${v}`);
  };

  return {
    /** 복제본이 아직 없으면 아무것도 하지 않는다. 구멍만 먼저 나면 칸이 깜박인다 */
    paint() {
      const [lens, indicator] = [find("lens"), find("indicator")];
      if (!lens || !indicator) return;
      const box = el.getBoundingClientRect();
      // 조상이 확대·축소되어 있어도 el 안의 px로 센다
      const k = el.offsetWidth / box.width || 1;
      const left = box.left + el.clientLeft / k;
      const top = box.top + el.clientTop / k;
      holes ??= measure(lens, left, top, k);
      const at = indicator.getBoundingClientRect();
      const css = getComputedStyle(indicator, "::before");
      const m = /^matrix\(([^,]+),[^,]+,[^,]+,([^,]+)/.exec(css.transform);
      const shape: LensBox = {
        x: (at.left + at.width / 2 - left) * k,
        y: (at.top + at.height / 2 - top) * k,
        w: (parseFloat(css.width) || 0) * (m ? Number(m[1]) : 1),
        h: (parseFloat(css.height) || 0) * (m ? Number(m[2]) : 1),
      };
      el.style.setProperty("--nui-run-lens", lensPath(shape));
      el.style.setProperty("--nui-run-lens-x", `${n(shape.x)}px`);
      el.style.setProperty("--nui-run-lens-y", `${n(shape.y)}px`);
      el.style.setProperty("--nui-run-hole", holePath(shape, el.clientWidth, el.clientHeight));
      for (const { el: e, x, y, w, h } of holes)
        e.style.setProperty("--nui-run-hole", holePath({ ...shape, x: shape.x - x, y: shape.y - y }, w, h));
    },
    clear,
  };
}
