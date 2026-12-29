import { useId, useState, type ComponentType, type ReactNode } from "react";
import {
  AppBar, Button, Card, Checkbox, ContextMenu, Dialog, IconButton, Layer, List, ListItem, Menu, Navigation, Progress, PullToRefresh,
  RadioGroup, SearchField, SegmentedControl, Select, Sheet, Slider, Switch, TextField, Toaster, Toolbar, useToast,
} from "../src/index.js";

/** 데모용 아이콘. 24 격자에 직접 그린 것 */
const Glyph = ({ d, fill }: { d: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const HOME = "M4 11l8-7l8 7v9h-5v-6h-6v6H4z";
const BOOKS = "M5 4h4v16H5zM11 4h4v16h-4zM17 6l3 13";
const GEAR = "M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2";
const HEART = "M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20z";
const PLUS = "M12 5v14M5 12h14";
const MORE = "M5.5 12a.5.5 0 1 0 1 0a.5.5 0 0 0-1 0zM11.5 12a.5.5 0 1 0 1 0a.5.5 0 0 0-1 0zM17.5 12a.5.5 0 1 0 1 0a.5.5 0 0 0-1 0z";
const BACK = "M15 5l-7 7l7 7";

const Row = ({ children }: { children: ReactNode }) => <div className="demo-row">{children}</div>;
const Stack = ({ children }: { children: ReactNode }) => <div className="demo-stack">{children}</div>;
const sizes = ["small", "medium", "large"] as const;

function Buttons() {
  return (
    <Stack>
      <Row>
        <Button variant="primary">확인</Button>
        <Button>취소</Button>
        <Button variant="outline">자세히</Button>
        <Button variant="plain">건너뛰기</Button>
      </Row>
      <Row>
        <Button variant="primary" tone="danger">삭제</Button>
        <Button tone="danger">비우기</Button>
        <Button variant="plain" tone="danger">제거</Button>
      </Row>
      <Row>
        {sizes.map((s) => <Button key={s} size={s} variant="primary" icon={<Glyph d={PLUS} />}>추가</Button>)}
      </Row>
      <Row>
        <Button variant="primary" loading>저장</Button>
        <Button variant="primary" disabled>저장</Button>
        <Button disabled>취소</Button>
        <Button variant="plain" disabled>닫기</Button>
      </Row>
      <ToggleButtons />
    </Stack>
  );
}

function ToggleButtons() {
  const [on, setOn] = useState<Record<string, boolean>>({ secondary: true, outline: true });
  return (
    <Row>
      {(["primary", "secondary", "outline", "plain"] as const).map((v) => (
        <Button key={v} variant={v} pressed={!!on[v]} onClick={() => setOn({ ...on, [v]: !on[v] })}>즐겨찾기</Button>
      ))}
    </Row>
  );
}

function IconButtons() {
  const [on, setOn] = useState(true);
  return (
    <Row>
      <IconButton label="더 보기"><Glyph d={MORE} /></IconButton>
      <IconButton label="추가" variant="primary"><Glyph d={PLUS} /></IconButton>
      <IconButton label="추가" variant="secondary"><Glyph d={PLUS} /></IconButton>
      <IconButton label="추가" variant="outline"><Glyph d={PLUS} /></IconButton>
      <IconButton label="좋아요" pressed={on} onClick={() => setOn(!on)}><Glyph d={HEART} fill={on} /></IconButton>
      <IconButton label="추가" disabled><Glyph d={PLUS} /></IconButton>
    </Row>
  );
}

const GENRES = [{ value: "jazz", label: "재즈" }, { value: "rock", label: "록" }, { value: "folk", label: "포크", disabled: true }];
const REGIONS = [{ label: "수도권", options: [{ value: "seoul", label: "서울" }, { value: "incheon", label: "인천" }] }, { value: "busan", label: "부산" }];
const Fields = () => (
  <Stack>
    <TextField label="이름" description="다른 사람에게 보입니다" />
    <TextField label="이메일" defaultValue="hello" error="이메일 주소를 확인해 주세요" />
    <TextField label="금액" variant="secondary" defaultValue="12000" trailing="원" inputMode="numeric" />
    <TextField label="메모" multiline rows={2} placeholder="자유롭게 적어 주세요" />
    <TextField label="잠긴 값" defaultValue="바꿀 수 없음" disabled />
    <Select label="장르" options={GENRES} defaultValue="jazz" />
    <Select label="지역" variant="secondary" placeholder="고르세요" options={REGIONS} description="가까운 곳부터 보입니다" />
    <Select label="장르" options={GENRES} error="하나를 골라 주세요" placeholder="고르세요" />
    <Select label="잠긴 값" options={GENRES} disabled />
  </Stack>
);

const Search = () => (
  <Stack>
    <SearchField label="검색" clearLabel="지우기" cancelLabel="취소" placeholder="검색" />
    <SearchField label="검색" clearLabel="지우기" defaultValue="재즈" />
  </Stack>
);

function Toggles() {
  const [some, setSome] = useState([true, false]);
  const all = some.every(Boolean);
  return (
    <Stack>
      <Row>
        <Switch label="알림" defaultChecked />
        <Switch label="위치" onLabel="켬" offLabel="끔" />
        <Switch label="잠김" disabled />
        <Switch label="잠김" disabled defaultChecked />
      </Row>
      <Checkbox label="모두" checked={all} indeterminate={!all && some.some(Boolean)} onCheckedChange={(v) => setSome([v, v])} />
      <Checkbox label="메일" description="하루에 한 번 보냅니다" checked={some[0]} onCheckedChange={(v) => setSome([v, some[1]!])} />
      <Checkbox label="문자" checked={some[1]} onCheckedChange={(v) => setSome([some[0]!, v])} />
      <Checkbox label="쓸 수 없음" disabled defaultChecked />
    </Stack>
  );
}

const Radios = () => (
  <RadioGroup
    label="화질"
    defaultValue="auto"
    options={[
      { value: "auto", label: "자동", description: "네트워크에 맞춥니다" },
      { value: "high", label: "높음" },
      { value: "low", label: "낮음", disabled: true },
    ]}
  />
);

const Sliders = () => (
  <Stack>
    <Slider label="밝기" defaultValue={40} />
    <Slider aria-label="크기" defaultValue={70} leading="가" trailing={<b>가</b>} />
    <Slider aria-label="잠김" defaultValue={30} disabled />
  </Stack>
);

const Segments = () => (
  <Stack>
    <SegmentedControl label="기간" options={["일", "주", "월", "년"].map((v) => ({ value: v, label: v }))} defaultValue="주" />
    <SegmentedControl label="기간" disabled options={["일", "주", "월"].map((v) => ({ value: v, label: v }))} />
  </Stack>
);

const Lists = () => {
  const id = useId();
  return (
    <Stack>
      {(["plain", "secondary"] as const).map((variant) => (
        <List key={variant} variant={variant} title="설정" description="바꾸면 바로 적용됩니다">
          <ListItem label="계정" value="hello" leading={<span className="demo-icon"><Glyph d={GEAR} /></span>} navigates onClick={() => {}} />
          <ListItem label="알림" description="소리와 배지" trailing={<Switch aria-label="알림" defaultChecked />} />
          <ListItem label="진동" description="줄 어디를 눌러도 바뀝니다" htmlFor={`${id}-${variant}`} trailing={<Switch id={`${id}-${variant}`} aria-label="진동" />} />
          <ListItem label="고른 항목" selected onClick={() => {}} />
          <ListItem label="로그아웃" tone="danger" onClick={() => {}} />
        </List>
      ))}
    </Stack>
  );
};

const songs = ["새벽 산책", "여름 끝", "느린 기차", "빈 방", "파도 소리"];
const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/** 터치로 밀어 본다. 같은 일을 하는 단추도 함께 둔다 */
function Swipes() {
  const [list, setList] = useState(songs);
  const [liked, setLiked] = useState<string[]>([]);
  const like = (s: string) => setLiked((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]));
  const remove = (s: string) => setList((l) => l.filter((x) => x !== s));
  return (
    <List title="밀기" description="마지막 두 줄은 끝까지 밀어야 실행되거나, 단추만 드러납니다">
      {list.map((s, i) => (
        <ListItem
          key={s}
          label={s}
          value={liked.includes(s) ? "좋아함" : undefined}
          onClick={() => {}}
          trailing={<IconButton label={`${s} 삭제`} size="small" onClick={() => remove(s)}><Glyph d="M6 6l12 12M18 6L6 18" /></IconButton>}
          swipe={{
            start: { mode: "execute", actions: [{ label: "좋아요", icon: <Glyph d={HEART} />, tone: "accent", onSelect: () => like(s) }] },
            end: {
              mode: i === songs.length - 2 ? "execute" : i === songs.length - 1 ? "reveal" : undefined,
              actions: [
                { label: "삭제", icon: <Glyph d="M6 6l12 12M18 6L6 18" />, tone: "danger", onSelect: () => remove(s) },
                { label: "좋아요", icon: <Glyph d={HEART} />, onSelect: () => like(s) },
              ],
            },
          }}
        />
      ))}
    </List>
  );
}

function Selecting() {
  const [on, setOn] = useState(true);
  const [picked, setPicked] = useState<string[]>([songs[1]!]);
  return (
    <Stack>
      <Row>
        <Button size="small" onClick={() => setOn(!on)}>{on ? "완료" : "선택"}</Button>
        <span aria-live="polite">{on ? `${picked.length}개 선택` : ""}</span>
      </Row>
      <List>
        {songs.map((s) => (
          <ListItem
            key={s}
            label={s}
            description="음악가"
            onClick={() => {}}
            checked={on ? picked.includes(s) : undefined}
            onCheckedChange={(v) => setPicked((p) => (v ? [...p, s] : p.filter((x) => x !== s)))}
          />
        ))}
      </List>
    </Stack>
  );
}

function Reordering() {
  const [list, setList] = useState(songs);
  return (
    <List
      variant="secondary"
      title="순서 바꾸기"
      reorder={{
        onMove: (from, to) => setList((l) => move(l, from, to)),
        labels: { handle: "순서 바꾸기", up: "위로", down: "아래로", position: (n, count) => `${count}개 중 ${n}번째` },
      }}
    >
      {list.map((s) => <ListItem key={s} label={s} description={s === "여름 끝" ? "두 줄인 항목" : undefined} onClick={() => {}} />)}
    </List>
  );
}

function Refreshing() {
  const [n, setN] = useState(0);
  const [busy, setBusy] = useState(false);
  const refresh = () => new Promise<void>((done) => setTimeout(() => { setN((v) => v + 1); done(); }, 1500));
  return (
    <Stack>
      <Row>
        <Button size="small" loading={busy} onClick={() => { setBusy(true); void refresh().finally(() => setBusy(false)); }}>새로 고침</Button>
      </Row>
      <div className="demo-frame">
        <PullToRefresh label="새로 고치는 중" doneLabel="새로 고쳤습니다" onRefresh={refresh} refreshing={busy}>
          <List>{Array.from({ length: 14 }, (_, i) => <ListItem key={i} label={`노래 ${i + 1}`} value={`${n}번째`} onClick={() => {}} />)}</List>
        </PullToRefresh>
      </div>
    </Stack>
  );
}

const Cards = () => (
  <Stack>
    <Card actions={<Button size="small">열기</Button>}>기본 카드</Card>
    <Card variant="outline">테두리 카드</Card>
    <Card variant="raised" onClick={() => {}} media={<div className="demo-media" />}>누를 수 있는 카드</Card>
  </Stack>
);

const Progresses = () => (
  <Stack>
    <Progress aria-label="받는 중" value={60} />
    <Progress aria-label="기다리는 중" />
    <Row>
      {sizes.map((s) => <Progress key={s} aria-label="기다리는 중" shape="circular" size={s} />)}
      <Progress aria-label="받는 중" shape="circular" value={60} />
    </Row>
  </Stack>
);

function Overlays() {
  const [grid, setGrid] = useState(true);
  const [open, setOpen] = useState<"dialog" | "danger" | "three" | "sheet" | "full" | "layer" | null>(null);
  const bind = (name: NonNullable<typeof open>) => ({ open: open === name, onOpenChange: (v: boolean) => setOpen(v ? name : null) });
  return (
    <Row>
      <Button onClick={() => setOpen("dialog")}>대화 상자</Button>
      <Button onClick={() => setOpen("danger")}>위험한 확인</Button>
      <Button onClick={() => setOpen("three")}>단추 셋</Button>
      <Button onClick={() => setOpen("sheet")}>시트</Button>
      <Button onClick={() => setOpen("full")}>전체 화면 시트</Button>
      <Button onClick={() => setOpen("layer")}>모양 없는 모달</Button>
      <Menu
        trigger={(p) => <Button {...p}>메뉴</Button>}
        items={[
          { label: "격자로 보기", checked: grid, onSelect: () => setGrid(!grid) },
          { label: "이름 바꾸기", hint: "F2" },
          { label: "옮기기", disabled: true },
          "separator",
          { label: "삭제", tone: "danger" },
        ]}
      />
      <Dialog {...bind("dialog")} title="위치를 사용할까요?" actions={[{ label: "허용", role: "confirm" }, { label: "안 함", role: "cancel" }]}>
        가까운 매장을 보여 주는 데만 씁니다.
      </Dialog>
      <Dialog {...bind("danger")} title="재생 목록을 지울까요?" alert actions={[{ label: "지우기", role: "confirm", tone: "danger" }, { label: "취소", role: "cancel" }]}>
        되돌릴 수 없습니다.
      </Dialog>
      <Dialog
        {...bind("three")}
        title="바뀐 내용을 저장할까요?"
        actions={[{ label: "저장", role: "confirm" }, { label: "저장 안 함", role: "other" }, { label: "취소", role: "cancel" }]}
      />
      <Sheet {...bind("sheet")} title="필터" closeLabel="닫기" confirm={{ label: "완료" }}>
        <Stack>
          <Radios />
          <TextField label="키워드" />
          <Toggles />
        </Stack>
      </Sheet>
      <Sheet
        {...bind("full")}
        history
        size="full"
        title="새 목록"
        closeLabel="닫기"
        confirm={{ label: "만들기" }}
        header={<SearchField label="동영상 찾기" placeholder="찾기" clearLabel="지우기" cancelLabel="취소" />}
        footer={<Button>링크로 더하기</Button>}
        beforeClose={() => window.confirm("쓰던 내용을 버릴까요?")}
        onSubmit={() => {}}
      >
        <TextField label="이름" description="Enter를 누르면 만들기와 같다" />
      </Sheet>
      <Layer {...bind("layer")} label="크게 보기" history dismissOnScrim style={{ background: "#000c" }}>
        <Button onClick={() => setOpen(null)} style={{ margin: 24 }}>닫기</Button>
      </Layer>
      <ContextMenu
        label="사진 메뉴"
        items={() => ({
          title: "바닷가",
          description: "2024년 8월 3일",
          media: <Glyph d={BOOKS} />,
          actions: [
            { label: "열기", icon: <Glyph d={HOME} /> },
            { label: "담기", icon: <Glyph d={PLUS} /> },
            { label: "삭제", icon: <Glyph d={GEAR} />, tone: "danger" },
          ],
          items: [
          { label: "열기", hint: "Enter" },
          { label: "목록에 담기", items: [{ label: "여름" }, { label: "가족", checked: true }, "separator", { label: "새 목록" }] },
          { label: "문서 보기", href: "https://github.com/yutaejeong/os-native-ui", target: "_blank", rel: "noreferrer" },
          { label: "옮기기", disabled: true },
          "separator",
          { label: "삭제", tone: "danger" },
          ],
        })}
      >
        <Card variant="outline" style={{ padding: 24 }}>오른쪽 클릭하거나 길게 누르기</Card>
      </ContextMenu>
    </Row>
  );
}

function Toasts() {
  const Buttons = () => {
    const toast = useToast();
    const upload = () => {
      const id = toast.show({ key: "upload", title: "올리는 중", progress: "indeterminate" });
      for (let i = 1; i <= 4; i++) setTimeout(() => toast.update(id, { description: `4개 중 ${i}개`, progress: i / 4 }), i * 700);
      setTimeout(() => toast.update(id, { title: "올렸습니다", description: undefined, progress: undefined }), 3500);
    };
    return (
      <Row>
        <Button onClick={() => toast.show({ title: "저장했습니다" })}>알림</Button>
        <Button onClick={() => toast.show({ title: "삭제했습니다", action: { label: "실행 취소", onSelect: () => {} } })}>동작이 있는 알림</Button>
        <Button onClick={upload}>진행 알림</Button>
        <Button onClick={() => toast.show({ title: "올리지 못했습니다", description: "연결을 확인해 주세요", tone: "danger", icon: <Glyph d="M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7.5v5.5M12 16.5h.01" /> })}>오류 알림</Button>
      </Row>
    );
  };
  return <Toaster label="알림" closeLabel="닫기"><Buttons /></Toaster>;
}

const items = [
  { value: "home", label: "홈", icon: <Glyph d={HOME} />, selectedIcon: <Glyph d={HOME} fill /> },
  { value: "library", label: "보관함", icon: <Glyph d={BOOKS} />, selectedIcon: <Glyph d={BOOKS} fill />, badge: 3, badgeLabel: "새 항목 3개" },
  { value: "settings", label: "설정", icon: <Glyph d={GEAR} />, badge: true, badgeLabel: "확인할 것 있음" },
];

/** 틀의 너비에 반응하므로 창 크기나 ?design=으로 폭을 바꿔 가며 본다 */
const Shell = () => (
  <div className="demo-frame">
    <Navigation
      label="주 메뉴"
      items={items}
      defaultValue="home"
      toggleLabel="메뉴"
      header={(expanded) =>
        expanded
          ? <Button variant="primary" icon={<Glyph d={PLUS} />}>새 목록</Button>
          : <IconButton variant="primary" label="새 목록"><Glyph d={PLUS} /></IconButton>}
    >
      <AppBar
        title="보관함"
        size="large"
        leading={<IconButton label="뒤로"><Glyph d={BACK} /></IconButton>}
        trailing={<IconButton label="더 보기"><Glyph d={MORE} /></IconButton>}
      />
      <List>
        {Array.from({ length: 14 }, (_, i) => <ListItem key={i} label={`노래 ${i + 1}`} description="음악가" onClick={() => {}} />)}
      </List>
    </Navigation>
  </div>
);
/** 오른쪽 아래를 끌어 너비를 바꾸면 끝쪽부터 넘침 메뉴로 들어간다 */
function Tools() {
  const [loop, setLoop] = useState(true);
  return (
    <div className="demo-frame" style={{ height: "auto", resize: "horizontal", overflow: "hidden", padding: "8px 0" }}>
      <Toolbar
        label="재생 목록 도구"
        moreLabel="더 보기"
        items={[
          { label: "새로 만들기", icon: <Glyph d={PLUS} />, showLabel: true, items: [{ label: "재생 목록" }, { label: "폴더" }] },
          "separator",
          { label: "뒤로", icon: <Glyph d={BACK} /> },
          { label: "보관함에 넣기", icon: <Glyph d={BOOKS} /> },
          { label: "반복", icon: <Glyph d={MORE} />, pressed: loop, onSelect: () => setLoop(!loop) },
          "separator",
          { label: "정렬", items: [{ label: "이름순", checked: true, radio: true }, { label: "날짜순", checked: false, radio: true }] },
          { label: "설정", icon: <Glyph d={GEAR} />, disabled: true },
          { label: "모두 지우기", tone: "danger", overflow: "always" },
          "separator",
          { label: "완료", variant: "primary", overflow: "never" },
        ]}
      />
    </div>
  );
}
const Bar = () => (
  <div className="demo-frame" style={{ height: 180 }}>
    <AppBar title="재생 목록" leading={<IconButton label="뒤로"><Glyph d={BACK} /></IconButton>} trailing={<Button variant="plain">편집</Button>} />
    <List>{Array.from({ length: 6 }, (_, i) => <ListItem key={i} label={`노래 ${i + 1}`} />)}</List>
  </div>
);

/** 컴포넌트마다 한 항목. 모든 디자인에 같은 코드가 그려진다 */
export const stories: { name: string; Story: ComponentType }[] = [
  { name: "Button", Story: Buttons },
  { name: "IconButton", Story: IconButtons },
  { name: "TextField", Story: Fields },
  { name: "SearchField", Story: Search },
  { name: "Switch · Checkbox", Story: Toggles },
  { name: "RadioGroup", Story: Radios },
  { name: "Slider", Story: Sliders },
  { name: "SegmentedControl", Story: Segments },
  { name: "List", Story: Lists },
  { name: "SwipeActions", Story: Swipes },
  { name: "Selection", Story: Selecting },
  { name: "Reorder", Story: Reordering },
  { name: "PullToRefresh", Story: Refreshing },
  { name: "Card", Story: Cards },
  { name: "Progress", Story: Progresses },
  { name: "Dialog · Sheet · Menu", Story: Overlays },
  { name: "Toast", Story: Toasts },
  { name: "Navigation · AppBar", Story: Shell },
  { name: "AppBar", Story: Bar },
  { name: "Toolbar", Story: Tools },
];
