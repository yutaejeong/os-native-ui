import { forwardRef, useEffect, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useRefresh } from "../behaviors/index.js";
import { parts } from "../parts.js";
import { useMergedRef } from "./util.js";

export interface PullToRefreshProps extends ComponentPropsWithoutRef<"div"> {
  /** 충분히 당겨 놓았을 때. Promise를 돌려주면 끝날 때까지 도는 표시를 보인다 */
  onRefresh: () => unknown;
  /** 새로 고침 단추처럼 다른 길로 시작했을 때도 표시를 보이려면 준다 */
  refreshing?: boolean;
  /** 새로 고치는 동안 스크린 리더가 읽을 말 */
  label: string;
  /** 끝났을 때 한 번 읽을 말 */
  doneLabel?: string;
  disabled?: boolean;
  /** 스크롤되는 내용 */
  children?: ReactNode;
}

const nui = parts("pull-to-refresh");
const progress = parts("progress");

/**
 * 스크롤 영역(없으면 창)의 맨 위에서 아래로 당겨 새로 고치기. 터치에서만 움직인다.
 * 마우스와 키보드로는 당길 수 없으므로 새로 고침 단추를 함께 둔다.
 */
export const PullToRefresh = forwardRef<HTMLDivElement, PullToRefreshProps>(function PullToRefresh(
  { onRefresh, refreshing = false, label, doneLabel, disabled = false, className, children, ...rest },
  outer,
) {
  const [root, ref] = useMergedRef(outer);
  const [working, setWorking] = useState(false);
  const busy = working || refreshing;
  const [ran, setRan] = useState(false);
  useEffect(() => {
    if (busy) setRan(true);
  }, [busy]);
  useRefresh(root, !busy && !disabled, () => {
    const result = onRefresh();
    if (!(result instanceof Promise)) return;
    setWorking(true);
    const done = () => setWorking(false);
    // 실패는 소비자가 다룬다. 여기서는 표시만 거둔다
    result.then(done, done);
  });
  return (
    <div {...rest} {...nui("root", { refreshing: busy }, className)} ref={ref}>
      <div {...nui("indicator")} aria-hidden>
        <span {...progress("root", { shape: "circular", size: "small", tone: "accent" })} aria-valuenow={busy ? undefined : 0}>
          <span {...progress("track")} />
          <span {...progress("fill")} />
        </span>
      </div>
      <div {...nui("content")} aria-busy={busy || undefined}>{children}</div>
      <span {...nui("status")} role="status">{busy ? label : ran ? doneLabel : null}</span>
    </div>
  );
});
