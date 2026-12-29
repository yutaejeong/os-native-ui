import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useRefresh } from "../behaviors/index.js";
import { parts } from "../parts.js";
import { useMergedRef } from "./util.js";

export interface PullToRefreshProps extends ComponentPropsWithoutRef<"div"> {
  /** 충분히 당겨 놓았을 때. Promise를 돌려주면 끝날 때까지 도는 표시를 보인다 */
  onRefresh: () => unknown;
  /** 새로 고침 단추처럼 다른 길로 시작했을 때도 표시를 보이려면 준다. 실패했으면 끝낼 때 doneLabel을 비운다 */
  refreshing?: boolean;
  /** 새로 고치는 동안 스크린 리더가 읽을 말 */
  label: string;
  /** 끝났을 때 한 번 읽을 말. onRefresh의 Promise가 거절되면 읽지 않는다 */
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
  const [done, setDone] = useState(false);
  /** Promise가 도는 동안에는 그 결과가 성공인지 정한다 */
  const promised = useRef(false);
  useEffect(() => {
    if (!refreshing || promised.current) return;
    return () => setDone(true);
  }, [refreshing]);
  useRefresh(root, !busy && !disabled, () => {
    const result = onRefresh();
    if (!(result instanceof Promise)) return;
    promised.current = true;
    setWorking(true);
    setDone(false);
    const end = (ok: boolean) => {
      promised.current = false;
      setWorking(false);
      setDone(ok);
    };
    void result.then(
      () => end(true),
      (error: unknown) => {
        end(false);
        // 표시만 거두고, 다루지 않은 오류는 브라우저까지 보낸다
        throw error;
      },
    );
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
      <span {...nui("status")} role="status">{busy ? label : done ? doneLabel : null}</span>
    </div>
  );
});
