import { useEffect, type ComponentType } from "react";
import {
  AppBar, Button, Card, Checkbox, Dialog, IconButton, Layer, List, ListItem, Menu, NativeUI, Navigation, Progress, PullToRefresh, RadioGroup,
  SearchField, SegmentedControl, Select, Sheet, Slider, Switch, TextField, Toaster, Toolbar, useToast,
} from "os-native-ui";
import { Back, Bell, Cloud, Copy, Heart, Home, HomeFill, Pencil, Person, Plus, Share, Shelf, Trash } from "./examples/icons.js";

const noop = () => {};

function Notice() {
  const toast = useToast();
  useEffect(() => {
    const id = toast.show({ title: "Message deleted", action: { label: "Undo", onSelect: noop }, duration: null });
    return () => toast.dismiss(id);
  }, []);
  return null;
}

/** 갤러리의 작은 그림. 누를 수 없고 카드 전체가 링크다 */
export const previews: Record<string, ComponentType> = {
  button: () => <><Button variant="primary">Save</Button><Button>Cancel</Button></>,
  "icon-button": () => <><IconButton label="Add" variant="primary"><Plus /></IconButton><IconButton label="Share" variant="secondary"><Share /></IconButton><IconButton label="Like"><Heart /></IconButton></>,
  toolbar: () => <Toolbar label="Tools" moreLabel="More" items={[{ label: "New", icon: <Plus /> }, { label: "Edit", icon: <Pencil /> }, { label: "Copy", icon: <Copy /> }, "separator", { label: "Done", variant: "primary" }]} />,
  "text-field": () => <TextField label="Name" defaultValue="Studio" />,
  select: () => <Select label="Repeat" options={[{ value: "week", label: "Every week" }]} />,
  "search-field": () => <SearchField label="Search" placeholder="Search" clearLabel="Clear" />,
  switch: () => <><Switch aria-label="On" defaultChecked /><Switch aria-label="Off" /></>,
  checkbox: () => <div className="stack"><Checkbox label="Email" defaultChecked /><Checkbox label="Text message" /></div>,
  "radio-group": () => <RadioGroup label="Quality" defaultValue="auto" options={[{ value: "auto", label: "Automatic" }, { value: "high", label: "High" }]} />,
  slider: () => <Slider aria-label="Brightness" defaultValue={60} />,
  "segmented-control": () => <SegmentedControl label="Range" defaultValue="Week" options={["Day", "Week", "Month"].map((v) => ({ value: v, label: v }))} />,
  list: () => (
    <List variant="secondary">
      <ListItem leading={<Bell />} label="Notifications" trailing={<Switch aria-label="Notifications" defaultChecked />} />
      <ListItem leading={<Cloud />} label="Backup" value="On" navigates onClick={noop} />
    </List>
  ),
  card: () => <Card variant="raised">Next train in 6 minutes.</Card>,
  progress: () => <><Progress aria-label="Loading" shape="circular" /><Progress aria-label="Downloading" value={60} style={{ flex: 1 }} /></>,
  "native-ui": () => <>{[["#0f766e", "#5eead4"], ["#b4234a", "#fda4b8"], ["#8a5a00", "#f5c451"]].map(([a, b]) => <Accent key={a} a={a!} b={b!} />)}</>,
};
const Accent = ({ a, b }: { a: string; b: string }) => <NativeUI accent={a} accentDark={b}><Button variant="primary">Save</Button></NativeUI>;

/** 화면 위에 뜨거나 화면을 채우는 것. 따로 된 화면(iframe)에 그리고 zoom만큼 줄인다 */
export const framed: Record<string, { zoom: number; View: ComponentType }> = {
  menu: { zoom: 0.8, View: () => <Menu defaultOpen label="View" trigger={(p) => <Button {...p}>View</Button>} items={[{ label: "Show as grid", checked: true }, { label: "Rename" }, "separator", { label: "Delete", tone: "danger" }]} /> },
  "context-menu": {
    zoom: 0.8,
    View: () => <><Card variant="outline" style={{ inlineSize: "100%" }}>Holiday photo</Card><Menu defaultOpen label="Photo" anchor={{ x: 110, y: 46 }} items={[{ label: "Copy", icon: <Copy /> }, { label: "Share", icon: <Share /> }, { label: "Delete", icon: <Trash />, tone: "danger" }]} /></>,
  },
  "pull-to-refresh": { zoom: 0.8, View: () => <PullToRefresh label="Refreshing" onRefresh={noop} refreshing><List>{["Your order has shipped", "Dinner on Friday?", "Train tickets"].map((v) => <ListItem key={v} label={v} />)}</List></PullToRefresh> },
  toast: { zoom: 0.8, View: () => <Toaster label="Notifications" closeLabel="Close"><Notice /></Toaster> },
  dialog: { zoom: 0.72, View: () => <Dialog alert defaultOpen title="Delete this backup?" actions={[{ role: "confirm", label: "Delete", tone: "danger" }, { role: "cancel", label: "Cancel" }]}>You can’t undo this.</Dialog> },
  sheet: { zoom: 0.5, View: () => <Sheet defaultOpen title="Edit device" closeLabel="Close" confirm={{ label: "Done" }}><TextField label="Name" defaultValue="Studio" /></Sheet> },
  layer: { zoom: 0.72, View: () => <Layer defaultOpen label="Photo" style={{ background: "#000d" }}><div style={{ position: "absolute", inset: "18% 0", background: "linear-gradient(#8ec5e8 55%, #3f8f8a 55% 78%, #ead9b0 78%)" }} /></Layer> },
  navigation: {
    zoom: 0.5,
    View: () => (
      <Navigation label="Main" defaultValue="home" toggleLabel="Menu" items={[{ value: "home", label: "Home", icon: <Home />, selectedIcon: <HomeFill /> }, { value: "library", label: "Library", icon: <Shelf />, badge: 3, badgeLabel: "3 new" }, { value: "you", label: "You", icon: <Person /> }]}>
        <AppBar title="Home" />
        <List>{["Early Walk", "End of Summer", "Slow Train"].map((v) => <ListItem key={v} label={v} />)}</List>
      </Navigation>
    ),
  },
  "app-bar": { zoom: 0.8, View: () => <><AppBar title="Playlists" leading={<IconButton label="Back"><Back /></IconButton>} trailing={<IconButton label="Add"><Plus /></IconButton>} /><List>{["Morning", "Focus", "Evening"].map((v) => <ListItem key={v} label={v} />)}</List></> },
};
