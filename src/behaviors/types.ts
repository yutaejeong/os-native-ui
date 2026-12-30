import type { LongPress } from "./longPress.js";

export interface SheetDrag {
  /** 높이의 이 비율만큼 내리면 닫는다 */
  ratio: number;
  /** 이보다 빠르게 튕기면 닫는다(px/ms) */
  velocity: number;
}

/** reveal은 단추를 드러내기만, execute는 끝까지 밀어 첫 동작 실행만, both는 둘 다 한다 */
export type SwipeMode = "reveal" | "execute" | "both";

export interface SwipeBehavior {
  /** 방식을 정하지 않았을 때 */
  mode: SwipeMode;
  /** 할 수 있는 방식. 없는 것을 고르면 reveal로 한다 */
  modes: readonly SwipeMode[];
  /** 실행되는 거리(px). 행의 폭을 받는다 */
  distance: (width: number) => number;
  /** execute에서 이보다 빠르게 밀면 거리가 모자라도 실행한다(px/ms) */
  velocity: number | null;
}

export interface RefreshBehavior {
  /** 이만큼 내려오면 새로 고친다(px) */
  threshold: number;
  /** 손가락이 움직인 거리 가운데 따라오는 비율 */
  ratio: number;
}

/** extra는 소비자가 넣은 요소다. 한 줄을 다 쓴다 */
export type SheetHeaderPart = "close" | "title" | "confirm" | "extra";

export type ActionRole = "confirm" | "cancel" | "other";

/**
 * CSS만으로 안 되는, 디자인마다 다른 동작의 interface.
 *
 * 움직이는 코드는 모든 디자인이 같이 쓰고, 여기에는 켤지와 어떤 값으로 할지만 적는다.
 * 컴포넌트는 이 이름들만 보고 어떤 디자인인지 묻지 않으므로, 디자인을 더할 때는 객체 하나만 더하면 된다.
 * 클래스 이름, 색, 크기는 CSS의 일이라 넣지 않는다.
 */
export interface DesignBehavior {
  /** 탭·세그먼트의 선택 표시를 누른 채 끌어 고르기 */
  dragSelect: boolean;
  /** 그 표시가 떠 있는 동안 렌즈가 되어 뒤를 맑게 비추고 칸을 확대한다. dragSelect가 있어야 한다. 확대율은 CSS가 정한다 */
  indicatorMagnify: boolean;
  /** 시트를 아래로 끌어 닫기 */
  sheetDrag: SheetDrag | null;
  /** 시트 머리의 요소 순서. DOM 순서이자 초점 순서다. full은 `size="full"`일 때 */
  sheetHeader: { panel: readonly SheetHeaderPart[]; full: readonly SheetHeaderPart[] };
  /** 대화 상자 단추의 순서. 나란히 놓을 때와 쌓을 때 */
  actionOrder: { inline: readonly ActionRole[]; stacked: readonly ActionRole[] };
  /** 나란히 놓을 수 있는 단추의 최대 개수. 폭이 모자라면 이보다 적어도 쌓는다 */
  maxInlineActions: number;
  /** 대화 상자를 열 때 확인 단추에서 시작해 Enter로 확인한다. 위험한 확인이거나 본문에 입력이 있으면 쓰지 않는다 */
  confirmFocus: boolean;
  /** 대화 상자와 시트의 동작 단추가 쓸 Button variant */
  actionVariant: Record<ActionRole, "primary" | "secondary" | "plain">;
  /** 바깥을 눌러 닫기. alert는 언제나 닫히지 않는다 */
  dismissOnScrim: { dialog: boolean; sheet: boolean };
  /** 좁은 화면에서 Navigation이 단추로 여닫는 창인지(Escape, 바깥 누르기, 초점 복귀) */
  navigationPane: boolean;
  /** 동시에 보일 토스트 수와 보이는 시간(ms). null이면 저절로 사라지지 않는다 */
  toast: { max: number; duration: number | null; durationWithAction: number | null };
  /** 메뉴와 여는 단추 사이(px) */
  menuOffset: number;
  /** 목록의 행을 옆으로 밀기 */
  swipe: SwipeBehavior;
  /** 당겨서 새로 고침 */
  refresh: RefreshBehavior;
  submenu: {
    /** 항목의 옆에 두고, 가리켜도 연다. false면 항목 아래에 겹친다. 옆에 자리가 없을 때도 아래에 둔다 */
    beside: boolean;
    /** 항목과 하위 메뉴 사이(px). 음수면 겹친다 */
    offset: number;
  };
  contextMenu: {
    /** 메뉴와 누른 자리 사이(px) */
    offset: number;
    /** 터치로 여는 길게 누르기 */
    longPress: LongPress;
    /** 비활성 항목을 보일지 */
    showDisabled: boolean;
    /** 단축키를 보일지 */
    showHint: boolean;
  };
}
