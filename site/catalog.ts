import type {
  AppBarProps, ButtonProps, CardProps, CheckboxProps, ContextMenuProps, DialogProps, IconButtonProps, LayerProps, ListItemProps, ListProps,
  MenuItem, MenuProps, NativeUIProps, NavigationItem, NavigationProps, ProgressProps, PullToRefreshProps, RadioGroupProps, SearchFieldProps,
  SegmentedControlProps, SelectProps, SheetProps, SliderProps, SwitchProps, TextFieldProps, ToasterProps, ToastOptions, ToolbarItem, ToolbarProps,
} from "../src/index.js";

/** [영어, 한국어] */
export type Text = readonly [en: string, ko: string];

/** 이름, 타입, 기본값("*"는 필수), 설명. 이름은 실제 타입으로 검사한다 */
type Row<P> = readonly [name: keyof P & string, type: string, or: string, en: string, ko: string];
export interface Table {
  name: string;
  rows: readonly Row<any>[];
}
const table = <P,>(name: string, rows: readonly Row<P>[]): Table => ({ name, rows });

export interface Example {
  /** examples/<file>.tsx */
  file: string;
  title: Text;
  note?: Text;
  /** 화면 크기를 따르는 것은 따로 된 화면(iframe)에 그린다. 값은 높이(px) */
  frame?: number;
}
export interface Entry {
  slug: string;
  name: string;
  summary: Text;
  examples: readonly Example[];
  props: readonly Table[];
}
export interface Group {
  title: Text;
  entries: readonly Entry[];
}

const VARIANT = '"primary" | "secondary" | "outline" | "plain"';
const SIZE = '"small" | "medium" | "large"';
const TONE = '"neutral" | "accent" | "danger" | "success" | "warning"';
const NODE = "ReactNode";

const FIELD = [
  ["label", NODE, "*", "Name of the field", "입력란의 이름"],
  ["hideLabel", "boolean", "false", "Keep the label for screen readers only", "라벨을 스크린 리더에만 줍니다"],
  ["variant", '"outline" | "secondary"', '"outline"', "Outlined or filled look", "테두리형 또는 채운 모양"],
  ["size", SIZE, '"medium"', "Height of the field", "입력란의 높이"],
  ["leading", NODE, "", "Icon or text at the start", "앞쪽의 아이콘이나 글자"],
  ["description", NODE, "", "Help text. An error takes its place", "도움말. 오류가 있으면 그 자리에 오류가 보입니다"],
  ["error", NODE, "", "Error text. Also marks the field as invalid", "오류 문구. 주면 잘못된 입력으로 표시됩니다"],
] as const;
const VALUE = [
  ["value", "string", "", "Controlled value", "제어하는 값"],
  ["defaultValue", "string", "", "Starting value", "처음 값"],
  ["onValueChange", "(value) => void", "", "Runs when the value changes", "값이 바뀔 때 부릅니다"],
] as const;
const CHECKED = [
  ["checked", "boolean", "", "Controlled state", "제어하는 상태"],
  ["defaultChecked", "boolean", "false", "Starting state", "처음 상태"],
  ["onCheckedChange", "(checked) => void", "", "Runs when it is turned on or off", "켜고 끌 때 부릅니다"],
  ["tone", TONE, '"accent"', "Color when on", "켜졌을 때의 색"],
] as const;
const MODAL = [
  ["open", "boolean", "", "Controlled state", "제어하는 열림 상태"],
  ["defaultOpen", "boolean", "false", "Start open", "열린 채 시작합니다"],
  ["onOpenChange", "(open) => void", "", "Runs when it opens or closes", "열리고 닫힐 때 부릅니다"],
  ["beforeClose", "(reason) => boolean | void | Promise", "", "Return false to stay open", "false를 돌려주면 닫지 않습니다"],
  ["history", "boolean", "false", "Let the back button close it", "뒤로 가기로 닫습니다"],
] as const;
const SCRIM = ["dismissOnScrim", "boolean", "", "Close on a press outside. Follows the design when left out", "바깥을 눌러 닫을지. 생략하면 디자인을 따릅니다"] as const;

export const groups: readonly Group[] = [
  {
    title: ["Actions", "동작"],
    entries: [
      {
        slug: "button",
        name: "Button",
        summary: ["Starts an action. Say how important it is, and each design picks the matching look.", "동작을 시작합니다. 중요한 정도만 정하면 모양은 디자인이 고릅니다."],
        examples: [
          { file: "button-variants", title: ["Variants", "종류"] },
          { file: "button-sizes", title: ["Sizes and icons", "크기와 아이콘"] },
          { file: "button-tone", title: ["Destructive actions", "되돌리기 어려운 동작"], note: ["iOS and macOS use red text instead of a red fill, as Apple advises.", "iOS와 macOS에서는 Apple의 권고대로 빨간 면 대신 빨간 글자를 씁니다."] },
          { file: "button-loading", title: ["Loading and disabled", "진행 중과 비활성"], note: ["The width and the focus stay as they are while it loads.", "진행 중에도 너비와 초점이 그대로 유지됩니다."] },
          { file: "button-toggle", title: ["Toggle", "켜고 끄기"] },
        ],
        props: [table<ButtonProps>("Button", [
          ["children", NODE, "*", "Label", "라벨"],
          ["variant", VARIANT, '"secondary"', "How strongly it stands out", "강조하는 정도"],
          ["size", SIZE, '"medium"', "Height of the button", "버튼의 높이"],
          ["tone", TONE, "", "Meaning of the color. accent for primary, otherwise neutral", "색의 뜻. primary면 accent, 나머지는 neutral"],
          ["icon", NODE, "", "Icon before the label", "라벨 앞의 아이콘"],
          ["loading", "boolean", "false", "Show a spinner and ignore presses", "스피너를 보이고 누르기를 막습니다"],
          ["pressed", "boolean", "", "Makes it a toggle button", "켜고 끄는 버튼이 됩니다"],
          ["href", "string", "", "Makes it a link", "링크가 됩니다"],
        ])],
      },
      {
        slug: "icon-button",
        name: "IconButton",
        summary: ["A button with only an icon. The label is required, because screen readers need it.", "아이콘만 있는 버튼입니다. 스크린 리더가 읽을 이름은 꼭 주어야 합니다."],
        examples: [
          { file: "icon-button-variants", title: ["Variants", "종류"] },
          { file: "icon-button-toggle", title: ["Toggle", "켜고 끄기"] },
        ],
        props: [table<IconButtonProps>("IconButton", [
          ["label", "string", "*", "Name for screen readers", "스크린 리더가 읽는 이름"],
          ["children", NODE, "*", "Icon", "아이콘"],
          ["variant", VARIANT, '"plain"', "How strongly it stands out", "강조하는 정도"],
          ["size", SIZE, '"medium"', "Size of the button", "버튼의 크기"],
          ["tone", TONE, "", "Meaning of the color", "색의 뜻"],
          ["pressed", "boolean", "", "Makes it a toggle button", "켜고 끄는 버튼이 됩니다"],
        ])],
      },
      {
        slug: "menu",
        name: "Menu",
        summary: ["A list of actions or choices that opens from a button.", "버튼에서 열리는 동작이나 선택 목록입니다."],
        examples: [
          { file: "menu-basic", title: ["Checks, hints and separators", "체크, 단축키, 구분선"], frame: 300 },
          { file: "menu-actions", title: ["Quick actions and a submenu", "빠른 동작과 하위 메뉴"], frame: 380 },
        ],
        props: [
          table<MenuProps>("Menu", [
            ["items", '(MenuItem | "separator")[]', "*", "What the menu contains", "메뉴의 항목"],
            ["trigger", "(props) => ReactElement", "", "Button that opens it. Spread the props onto it", "여는 버튼. 받은 props를 그대로 펼칩니다"],
            ["actions", "MenuAction[]", "", "Frequent actions in a row at the top", "맨 위 한 줄에 놓는 자주 쓰는 동작"],
            ["title", NODE, "", "What the menu is about", "무엇에 대한 메뉴인지 알리는 제목"],
            ["description", NODE, "", "Text under the title", "제목 아래의 글"],
            ["media", NODE, "", "Picture before the title", "제목 앞의 그림"],
            ["anchor", "Element | { x, y }", "", "Where to open without a trigger", "여는 버튼이 없을 때 놓을 자리"],
            ["open", "boolean", "", "Controlled state", "제어하는 열림 상태"],
            ["onOpenChange", "(open) => void", "", "Runs when it opens or closes", "열리고 닫힐 때 부릅니다"],
          ]),
          table<MenuItem>("MenuItem", [
            ["label", NODE, "*", "Text of the item", "항목의 글자"],
            ["onSelect", "() => void", "", "Runs when the item is chosen", "골랐을 때 부릅니다"],
            ["icon", NODE, "", "Icon at the start", "앞쪽 아이콘"],
            ["hint", NODE, "", "Shortcut at the end", "끝쪽의 단축키"],
            ["tone", '"neutral" | "danger"', '"neutral"', "Marks a destructive action", "되돌리기 어려운 동작을 표시합니다"],
            ["checked", "boolean", "", "Makes it a choice. Add radio for one of many", "고르는 항목이 됩니다. 하나만 고르면 radio를 더합니다"],
            ["href", "string", "", "Makes it a link", "링크가 됩니다"],
            ["items", "MenuItem[]", "", "Opens a submenu, one level deep", "하위 메뉴를 엽니다. 한 단계만 됩니다"],
          ]),
        ],
      },
      {
        slug: "context-menu",
        name: "ContextMenu",
        summary: ["Opens on right-click, the menu key and long press. Offer the same actions elsewhere too.", "오른쪽 클릭, 메뉴 키, 길게 누르기로 열립니다. 같은 동작을 다른 곳에도 두세요."],
        examples: [{ file: "context-menu-basic", title: ["Around any content", "내용 감싸기"], frame: 300, note: ["iOS and macOS hide the shortcut.", "iOS와 macOS에서는 단축키를 숨깁니다."] }],
        props: [table<ContextMenuProps>("ContextMenu", [
          ["items", "MenuEntry[] | (target) => MenuEntry[] | MenuContent | null", "*", "The items, or a function that picks them for the pressed element", "항목, 또는 누른 요소에 맞는 항목을 돌려주는 함수"],
          ["label", "string", "*", "Name of the menu", "메뉴의 이름"],
          ["children", NODE, "*", "The menu opens inside this", "이 안에서 메뉴가 열립니다"],
          ["title", NODE, "", "Heading of the menu", "메뉴의 제목"],
          ["onOpenChange", "(open) => void", "", "Runs when it opens or closes", "열리고 닫힐 때 부릅니다"],
          ["history", "boolean", "false", "Let the back button close it", "뒤로 가기로 닫습니다"],
        ])],
      },
      {
        slug: "toolbar",
        name: "Toolbar",
        summary: ["A row of tools. Whatever does not fit moves into a menu.", "도구를 한 줄로 놓습니다. 자리가 모자란 것은 메뉴로 들어갑니다."],
        examples: [{ file: "toolbar-basic", title: ["Groups and overflow", "묶음과 넘침 메뉴"] }],
        props: [
          table<ToolbarProps>("Toolbar", [
            ["label", "string", "*", "Name of the toolbar", "도구 막대의 이름"],
            ["items", '(ToolbarItem | "separator")[]', "*", "Tools, most important first", "도구. 중요한 것부터 적습니다"],
            ["moreLabel", "string", "*", "Name of the button that opens the rest", "넘친 항목을 여는 버튼의 이름"],
          ]),
          table<ToolbarItem>("ToolbarItem", [
            ["label", "string", "*", "Name, and the text in the menu", "이름이자 메뉴에 보일 글자"],
            ["icon", NODE, "", "Icon", "아이콘"],
            ["showLabel", "boolean", "false", "Show the label next to the icon", "아이콘 옆에 라벨도 보입니다"],
            ["pressed", "boolean", "", "Makes it a toggle", "켜고 끄는 버튼이 됩니다"],
            ["variant", '"plain" | "secondary" | "primary"', '"plain"', "Emphasis. Use it once", "강조. 하나에만 씁니다"],
            ["overflow", '"auto" | "never" | "always"', '"auto"', "Whether it may move into the menu", "메뉴로 들어갈 수 있는지"],
            ["items", "MenuItem[]", "", "Opens a menu", "메뉴를 엽니다"],
            ["onSelect", "() => void", "", "Runs when it is pressed", "눌렀을 때 부릅니다"],
          ]),
        ],
      },
    ],
  },
  {
    title: ["Inputs", "입력"],
    entries: [
      {
        slug: "text-field",
        name: "TextField",
        summary: ["One or more lines of text, with help and error text built in.", "한 줄 또는 여러 줄의 글을 받습니다. 도움말과 오류 문구가 들어 있습니다."],
        examples: [
          { file: "text-field-basic", title: ["Variants", "종류"] },
          { file: "text-field-error", title: ["Error", "오류"] },
          { file: "text-field-multiline", title: ["Several lines", "여러 줄"] },
        ],
        props: [table<TextFieldProps>("TextField", [
          ...FIELD,
          ["trailing", NODE, "", "Unit or button at the end", "끝쪽의 단위나 버튼"],
          ["multiline", "boolean", "false", "Use a textarea", "여러 줄 입력으로 바꿉니다"],
          ...VALUE,
        ])],
      },
      {
        slug: "select",
        name: "Select",
        summary: ["Picks one from a list. The open list is the one of the device.", "목록에서 하나를 고릅니다. 열린 목록은 기기의 것을 그대로 씁니다."],
        examples: [
          { file: "select-basic", title: ["Basic", "기본"] },
          { file: "select-groups", title: ["Groups and placeholder", "묶음과 안내 글자"] },
        ],
        props: [table<SelectProps>("Select", [
          ["options", "(SelectOption | { label, options })[]", "*", "Choices, or titled groups of them", "선택지, 또는 제목이 붙은 묶음"],
          ...FIELD,
          ["placeholder", "string", "", "Text before anything is chosen", "고르기 전에 보일 글자"],
          ...VALUE,
        ])],
      },
      {
        slug: "search-field",
        name: "SearchField",
        summary: ["A search box with a clear button, and Cancel where the platform has one.", "지우기 버튼이 있는 검색란입니다. 취소를 쓰는 플랫폼에서는 취소도 보입니다."],
        examples: [{ file: "search-field-basic", title: ["Filtering a list", "목록 거르기"] }],
        props: [table<SearchFieldProps>("SearchField", [
          ["label", "string", "*", "Name for screen readers", "스크린 리더가 읽는 이름"],
          ["clearLabel", "string", "*", "Name of the clear button", "지우기 버튼의 이름"],
          ["cancelLabel", "string", "", "Text of Cancel, for designs that have it", "취소를 쓰는 디자인에서 보일 글자"],
          ["onCancel", "() => void", "", "Runs when Cancel is pressed", "취소를 눌렀을 때 부릅니다"],
          ...VALUE,
        ])],
      },
      {
        slug: "switch",
        name: "Switch",
        summary: ["Turns one setting on or off right away.", "설정 하나를 바로 켜고 끕니다."],
        examples: [
          { file: "switch-basic", title: ["Basic", "기본"] },
          { file: "switch-row", title: ["In a list row", "목록의 행에서"] },
        ],
        props: [table<SwitchProps>("Switch", [
          ["label", NODE, "", "Visible label. Use aria-label when there is none", "보이는 라벨. 없으면 aria-label을 씁니다"],
          ["onLabel", NODE, "", "Text shown while it is on", "켜졌을 때 옆에 보일 글자"],
          ["offLabel", NODE, "", "Text shown while it is off", "꺼졌을 때 옆에 보일 글자"],
          ...CHECKED,
        ])],
      },
      {
        slug: "checkbox",
        name: "Checkbox",
        summary: ["Chooses any number of options.", "여러 개를 고를 수 있습니다."],
        examples: [
          { file: "checkbox-basic", title: ["Basic", "기본"] },
          { file: "checkbox-indeterminate", title: ["Partly selected", "일부만 선택"] },
        ],
        props: [table<CheckboxProps>("Checkbox", [
          ["label", NODE, "", "Visible label. Use aria-label when there is none", "보이는 라벨. 없으면 aria-label을 씁니다"],
          ["description", NODE, "", "Text under the label", "라벨 아래의 글"],
          ["indeterminate", "boolean", "false", "Only some of a group are chosen", "묶음의 일부만 골라진 상태"],
          ...CHECKED,
        ])],
      },
      {
        slug: "radio-group",
        name: "RadioGroup",
        summary: ["Chooses exactly one, with every option in view.", "모든 선택지를 보면서 하나만 고릅니다."],
        examples: [{ file: "radio-group-basic", title: ["Basic", "기본"] }],
        props: [table<RadioGroupProps>("RadioGroup", [
          ["label", NODE, "*", "Name of the group", "묶음의 이름"],
          ["options", "{ value, label, description?, disabled? }[]", "*", "The choices", "선택지"],
          ...VALUE,
          ["name", "string", "", "Name in a form", "폼으로 보낼 때의 이름"],
          ["required", "boolean", "false", "Must be answered before the form is sent", "골라야 폼을 보낼 수 있습니다"],
          ["tone", TONE, '"accent"', "Color of the chosen option", "고른 항목의 색"],
        ])],
      },
      {
        slug: "slider",
        name: "Slider",
        summary: ["Picks a number by dragging.", "끌어서 값을 정합니다."],
        examples: [
          { file: "slider-basic", title: ["Basic", "기본"] },
          { file: "slider-value", title: ["Steps and spoken value", "단계와 읽어 줄 값"] },
        ],
        props: [table<SliderProps>("Slider", [
          ["label", NODE, "", "Visible label. Use aria-label when there is none", "보이는 라벨. 없으면 aria-label을 씁니다"],
          ["value", "number", "", "Controlled value", "제어하는 값"],
          ["defaultValue", "number", "min", "Starting value", "처음 값"],
          ["onValueChange", "(value) => void", "", "Runs when the value changes", "값이 바뀔 때 부릅니다"],
          ["min", "number", "0", "Smallest value", "최솟값"],
          ["max", "number", "100", "Largest value", "최댓값"],
          ["step", "number", "1", "Distance between values", "값의 간격"],
          ["leading", NODE, "", "Icon for the smallest value", "최솟값의 뜻을 보이는 아이콘"],
          ["trailing", NODE, "", "Icon for the largest value", "최댓값의 뜻을 보이는 아이콘"],
          ["formatValue", "(value) => string", "", "What screen readers say, such as a unit", "스크린 리더가 읽을 값. 단위를 붙일 때 씁니다"],
        ])],
      },
      {
        slug: "segmented-control",
        name: "SegmentedControl",
        summary: ["Switches between a few views. On iOS you can drag the selection.", "몇 가지 보기를 오갑니다. iOS에서는 선택면을 끌 수 있습니다."],
        examples: [{ file: "segmented-control-basic", title: ["Basic", "기본"] }],
        props: [table<SegmentedControlProps>("SegmentedControl", [
          ["label", "string", "*", "Name for screen readers", "스크린 리더가 읽는 이름"],
          ["options", "{ value, label, icon?, disabled? }[]", "*", "The choices. Five or fewer", "선택지. 5개 이하를 권합니다"],
          ...VALUE,
          ["name", "string", "", "Name in a form", "폼으로 보낼 때의 이름"],
          ["disabled", "boolean", "false", "Turns the whole control off", "전체를 쓸 수 없게 합니다"],
        ])],
      },
    ],
  },
  {
    title: ["Content", "내용"],
    entries: [
      {
        slug: "list",
        name: "List",
        summary: ["Rows of content. They can also be selected, reordered and swiped.", "내용을 행으로 보여 줍니다. 고르기, 순서 바꾸기, 밀기도 됩니다."],
        examples: [
          { file: "list-basic", title: ["Settings", "설정"] },
          { file: "list-select", title: ["Selecting", "여러 개 고르기"], note: ["Shift selects a range, and Ctrl or ⌘ with A selects all.", "Shift로 범위를, Ctrl(⌘)+A로 전부를 고릅니다."] },
          { file: "list-reorder", title: ["Reordering", "순서 바꾸기"], note: ["Drag the handle, or press it and use the arrow keys.", "손잡이를 끌거나, 누른 뒤 화살표 키를 씁니다."] },
          { file: "list-swipe", title: ["Swiping", "밀기"], note: ["Works with touch. A full swipe deletes on iOS and macOS.", "터치로 동작합니다. iOS와 macOS에서는 끝까지 밀면 지워집니다."] },
        ],
        props: [
          table<ListProps>("List", [
            ["variant", '"plain" | "secondary"', '"plain"', "Plain rows, or a grouped surface", "이어지는 행 또는 묶인 면"],
            ["title", NODE, "", "Heading above the rows", "행 위의 제목"],
            ["description", NODE, "", "Text below the rows", "행 아래의 글"],
            ["reorder", "{ onMove, labels }", "", "Adds a handle to every row", "모든 행에 손잡이를 답니다"],
            ["children", NODE, "", "ListItem elements, each with a key", "key가 있는 ListItem"],
          ]),
          table<ListItemProps>("ListItem", [
            ["label", NODE, "*", "Main text", "주된 글자"],
            ["description", NODE, "", "Second line", "둘째 줄"],
            ["leading", NODE, "", "Icon or picture at the start", "앞쪽의 아이콘이나 그림"],
            ["value", NODE, "", "Current value at the end", "끝쪽의 현재 값"],
            ["trailing", NODE, "", "Separate control, such as a switch", "스위치처럼 따로 조작하는 요소"],
            ["onClick", "(event) => void", "", "Makes the row a button", "행이 버튼이 됩니다"],
            ["href", "string", "", "Makes the row a link", "행이 링크가 됩니다"],
            ["navigates", "boolean", "false", "Shows that it leads to another screen", "다른 화면으로 간다는 표시"],
            ["htmlFor", "string", "", "Id of the control in trailing, to press it from anywhere on the row", "trailing에 둔 컨트롤의 id. 행 어디를 눌러도 바뀝니다"],
            ["checked", "boolean", "", "Makes the row selectable", "고를 수 있는 행이 됩니다"],
            ["onCheckedChange", "(checked) => void", "", "Runs when it is selected or not", "고르거나 풀 때 부릅니다"],
            ["selected", "boolean", "false", "Marks the current row", "지금 보고 있는 행을 표시합니다"],
            ["swipe", "{ start?, end? }", "", "Actions behind the row", "행 뒤에 숨은 동작"],
            ["tone", '"neutral" | "danger"', '"neutral"', "Marks a destructive action", "되돌리기 어려운 동작을 표시합니다"],
            ["disabled", "boolean", "false", "Turns the row off", "행을 쓸 수 없게 합니다"],
          ]),
        ],
      },
      {
        slug: "card",
        name: "Card",
        summary: ["Groups related content on one surface.", "관련된 내용을 한 면에 묶습니다."],
        examples: [
          { file: "card-variants", title: ["Variants", "종류"] },
          { file: "card-pressable", title: ["Pressable, with a picture", "그림이 있고 누를 수 있는 카드"] },
        ],
        props: [table<CardProps>("Card", [
          ["variant", '"secondary" | "outline" | "raised"', '"secondary"', "Filled, outlined or raised", "채움, 테두리, 떠 있음"],
          ["media", NODE, "", "Picture at the top, without padding", "위쪽에 여백 없이 놓이는 그림"],
          ["actions", NODE, "", "Buttons at the bottom. Not on pressable cards", "아래쪽 버튼. 누를 수 있는 카드에는 못 씁니다"],
          ["onClick", "(event) => void", "", "Makes the card a button", "카드가 버튼이 됩니다"],
          ["href", "string", "", "Makes the card a link", "카드가 링크가 됩니다"],
        ])],
      },
      {
        slug: "pull-to-refresh",
        name: "PullToRefresh",
        summary: ["Reloads a scrolling list by pulling it down with a finger.", "손가락으로 당겨 내려 목록을 새로 고칩니다."],
        examples: [{ file: "pull-to-refresh-basic", title: ["With a button", "버튼과 함께"], frame: 380 }],
        props: [table<PullToRefreshProps>("PullToRefresh", [
          ["onRefresh", "() => unknown", "*", "Runs after a long enough pull. Return a promise to keep the spinner", "충분히 당기면 부릅니다. Promise를 돌려주면 끝날 때까지 돕니다"],
          ["label", "string", "*", "Read out while it refreshes", "새로 고치는 동안 읽을 말"],
          ["doneLabel", "string", "", "Read out once it succeeds", "성공하면 읽을 말"],
          ["refreshing", "boolean", "", "Show the spinner when a button started it", "버튼으로 시작했을 때도 표시를 보입니다"],
          ["disabled", "boolean", "false", "Turns pulling off", "당기기를 끕니다"],
        ])],
      },
    ],
  },
  {
    title: ["Feedback", "알림과 상태"],
    entries: [
      {
        slug: "toast",
        name: "Toast",
        summary: ["A short message that leaves by itself. Call it from anywhere with useToast.", "저절로 사라지는 짧은 알림입니다. useToast로 어디서든 부릅니다."],
        examples: [
          { file: "toast-basic", title: ["Message, action and error", "알림, 동작, 오류"], frame: 260 },
          { file: "toast-progress", title: ["Progress", "진행률"], frame: 260 },
        ],
        props: [
          table<ToastOptions>("toast.show()", [
            ["title", NODE, "*", "The message", "알림의 글"],
            ["description", NODE, "", "Second line", "둘째 줄"],
            ["icon", NODE, "", "Icon at the start", "앞쪽 아이콘"],
            ["tone", TONE, '"neutral"', "danger is shown and read out right away", "danger는 바로 보이고 바로 읽습니다"],
            ["action", "{ label, onSelect }", "", "One button, such as Undo", "실행 취소 같은 버튼 하나"],
            ["duration", "number | null", "", "Milliseconds. null stays until closed", "보이는 시간(ms). null이면 닫을 때까지 남습니다"],
            ["key", "string", "", "Replaces the toast that has the same key", "같은 key의 알림을 그 자리에서 바꿉니다"],
            ["progress", 'number | "indeterminate"', "", "From 0 to 1. The toast stays while it is set", "0~1. 있는 동안 사라지지 않습니다"],
          ]),
          table<ToasterProps>("Toaster", [
            ["label", "string", "*", "Name of the notification area", "알림 영역의 이름"],
            ["closeLabel", "string", "", "Name of the close button. No button without it", "닫기 버튼의 이름. 없으면 버튼도 없습니다"],
            ["children", NODE, "", "Your app", "앱의 내용"],
          ]),
        ],
      },
      {
        slug: "progress",
        name: "Progress",
        summary: ["Shows how far something is, or that it is still going.", "얼마나 진행됐는지, 또는 아직 진행 중인지 보여 줍니다."],
        examples: [
          { file: "progress-linear", title: ["Linear", "선형"] },
          { file: "progress-circular", title: ["Circular", "원형"] },
        ],
        props: [table<ProgressProps>("Progress", [
          ["value", "number", "", "Leave it out when you don’t know how long it takes", "얼마나 걸릴지 모르면 주지 않습니다"],
          ["max", "number", "100", "Value when finished", "끝났을 때의 값"],
          ["shape", '"linear" | "circular"', '"linear"', "Bar or ring", "막대 또는 원"],
          ["size", SIZE, '"medium"', "Diameter of the ring", "원의 지름"],
          ["tone", TONE, '"accent"', "Color", "색"],
          ["aria-label", "string", "*", "Name. aria-labelledby works too", "이름. aria-labelledby도 됩니다"],
        ])],
      },
    ],
  },
  {
    title: ["Overlays", "위에 뜨는 화면"],
    entries: [
      {
        slug: "dialog",
        name: "Dialog",
        summary: ["Asks a question. You say what each action means, and the design decides where it goes.", "질문을 합니다. 동작의 뜻만 정하면 놓을 자리는 디자인이 정합니다."],
        examples: [
          { file: "dialog-confirm", title: ["Confirmation", "확인"], frame: 340 },
          { file: "dialog-three", title: ["Three actions", "동작 세 개"], frame: 340 },
        ],
        props: [table<DialogProps>("Dialog", [
          ["title", NODE, "*", "The question", "질문"],
          ["actions", "{ role, label, tone?, onSelect?, closes? }[]", "*", "role is confirm, other or cancel", "role은 confirm, other, cancel 중 하나"],
          ["children", NODE, "", "Details", "본문"],
          ["icon", NODE, "", "Icon above the title", "제목 위의 아이콘"],
          ["alert", "boolean", "false", "Must be answered. Never closes on a press outside", "꼭 답해야 하는 질문. 바깥을 눌러 닫히지 않습니다"],
          ["size", SIZE, '"medium"', "Maximum width", "최대 너비"],
          ...MODAL,
          SCRIM,
        ])],
      },
      {
        slug: "sheet",
        name: "Sheet",
        summary: ["A small task over the page: a sheet on phones, a card on the Mac, a drawer on Windows.", "페이지 위에서 하는 작은 작업입니다. 휴대폰에서는 시트, Mac에서는 카드, Windows에서는 서랍입니다."],
        examples: [
          { file: "sheet-form", title: ["Form", "폼"], frame: 480 },
          { file: "sheet-full", title: ["Full screen, with search", "검색이 있는 전체 화면"], frame: 480 },
        ],
        props: [table<SheetProps>("Sheet", [
          ["title", NODE, "*", "Heading", "제목"],
          ["closeLabel", "string", "*", "Name of the close button", "닫기 버튼의 이름"],
          ["confirm", "{ label, onSelect?, disabled?, loading? }", "", "Done button in the header", "머리의 완료 버튼"],
          ["header", NODE, "", "Fixed row, such as a search field", "검색란처럼 위에 고정할 한 줄"],
          ["footer", NODE, "", "Fixed row at the bottom", "아래에 고정할 한 줄"],
          ["size", `${SIZE} | "full"`, '"medium"', "full covers the screen", "full은 화면을 덮습니다"],
          ["onSubmit", "(event) => void", "", "Makes it a form. Enter acts like the done button", "폼이 됩니다. Enter가 완료 버튼과 같아집니다"],
          ...MODAL,
          SCRIM,
        ])],
      },
      {
        slug: "layer",
        name: "Layer",
        summary: ["A modal without any look, for a photo viewer or a map.", "모양이 없는 모달입니다. 사진 보기나 지도에 씁니다."],
        examples: [{ file: "layer-viewer", title: ["Photo viewer", "사진 보기"], frame: 380 }],
        props: [table<LayerProps>("Layer", [
          ["label", "string", "*", "Name for screen readers", "스크린 리더가 읽는 이름"],
          ["children", NODE, "", "Everything you see is yours", "보이는 것은 모두 직접 그립니다"],
          ...MODAL,
          ["dismissOnScrim", "boolean", "false", "Close on a press outside the content", "내용이 없는 자리를 눌러 닫을지"],
        ])],
      },
    ],
  },
  {
    title: ["App structure", "앱의 틀"],
    entries: [
      {
        slug: "navigation",
        name: "Navigation",
        summary: ["Moves between the main parts of an app. It becomes a bar, a rail or a sidebar to fit its width.", "앱의 큰 화면들을 오갑니다. 너비에 맞춰 막대, 레일, 사이드바가 됩니다."],
        examples: [{ file: "navigation-basic", title: ["Around the page", "페이지 감싸기"], frame: 480, note: ["The layout follows the width of the component, not the window.", "배치는 창이 아니라 컴포넌트의 너비를 따릅니다."] }],
        props: [
          table<NavigationProps>("Navigation", [
            ["label", "string", "*", "Name of the bar", "막대의 이름"],
            ["items", "NavigationItem[]", "*", "Three to five places", "갈 곳 3~5개"],
            ["children", NODE, "", "The page it moves", "막대가 바꿔 주는 내용"],
            ["value", "string", "", "Controlled value", "제어하는 값"],
            ["defaultValue", "string", "", "Starting value", "처음 값"],
            ["onValueChange", "(value, event) => void", "", "Runs when the place changes", "옮길 때 부릅니다"],
            ["toggleLabel", "string", "", "Name of the button that folds the bar. No button without it", "막대를 접는 버튼의 이름. 없으면 버튼도 없습니다"],
            ["skipLabel", "string", "", "Adds a link that skips to the content", "내용으로 건너뛰는 링크를 만듭니다"],
            ["header", `${NODE} | (expanded) => ${NODE}`, "", "Button or search above the items of a side bar", "옆 막대의 항목 위에 놓을 버튼이나 검색"],
            ["defaultCollapsed", "boolean", "false", "Start folded on wide screens", "넓어도 접힌 채 시작합니다"],
          ]),
          table<NavigationItem>("NavigationItem", [
            ["value", "string", "*", "Identifies the place", "갈 곳을 구별하는 값"],
            ["label", NODE, "*", "Visible name", "보이는 이름"],
            ["icon", NODE, "*", "Icon", "아이콘"],
            ["selectedIcon", NODE, "", "Icon while selected. Filled works best", "골랐을 때의 아이콘. 채운 모양이 좋습니다"],
            ["href", "string", "", "Makes it a link", "링크가 됩니다"],
            ["badge", "boolean | number | string", "", "A dot, or a count", "점 또는 숫자"],
            ["badgeLabel", "string", "", "What the badge means, for screen readers", "스크린 리더가 읽을 배지의 뜻"],
          ]),
        ],
      },
      {
        slug: "app-bar",
        name: "AppBar",
        summary: ["The title of a screen, with its buttons. It reacts when content scrolls beneath it.", "화면의 제목과 버튼을 둡니다. 내용이 밑으로 지나가면 모습이 바뀝니다."],
        examples: [{ file: "app-bar-large", title: ["Large title", "큰 제목"], frame: 380, note: ["Scroll the content to see the title change.", "내용을 스크롤하면 제목이 바뀝니다."] }],
        props: [table<AppBarProps>("AppBar", [
          ["title", NODE, "*", "Title of the screen", "화면의 제목"],
          ["leading", NODE, "", "Buttons at the start, such as Back", "뒤로 가기 같은 앞쪽 버튼"],
          ["trailing", NODE, "", "Buttons at the end", "끝쪽 버튼"],
          ["size", '"medium" | "large"', '"medium"', "large shows a big title until you scroll", "large는 스크롤하기 전까지 큰 제목을 보입니다"],
          ["headingLevel", "1 | 2 | 3 | 4 | 5 | 6", "1", "Heading level of the title", "제목의 단계"],
          ["scroller", "Element | null", "", "Scrolling element, if it picks the wrong one", "스크롤 영역을 잘못 찾을 때 직접 줍니다"],
        ])],
      },
      {
        slug: "native-ui",
        name: "NativeUI",
        summary: ["Goes around your app and picks the design. Nest it to change one part.", "앱을 감싸고 디자인을 고릅니다. 겹쳐 쓰면 그 부분만 바뀝니다."],
        examples: [
          { file: "native-ui-accent", title: ["Brand color", "브랜드 색"] },
          { file: "native-ui-nested", title: ["Another design inside", "안쪽만 다른 디자인"] },
        ],
        props: [table<NativeUIProps>("NativeUI", [
          ["design", '"auto" | "ios" | "macos" | "android" | "windows"', '"auto"', "auto follows the device", "auto는 기기를 따릅니다"],
          ["scheme", '"system" | "light" | "dark"', '"system"', "Light or dark", "밝게 또는 어둡게"],
          ["fallback", "Design", '"windows"', "Design for other devices, such as Linux", "Linux처럼 해당 없는 기기에서 쓸 디자인"],
          ["accent", "string", "", "Brand color", "브랜드 색"],
          ["accentDark", "string", "accent", "Brand color in dark mode", "어두울 때의 브랜드 색"],
          ["onAccent", "string", "", "Text on the brand color. Chosen for you for hex and rgb()", "브랜드 색 위의 글자색. hex와 rgb()면 알아서 고릅니다"],
          ["nonce", "string", "", "For a Content Security Policy", "콘텐츠 보안 정책(CSP)에 쓰는 값"],
        ])],
      },
    ],
  },
];

export const entries: readonly Entry[] = groups.flatMap((g) => g.entries);
