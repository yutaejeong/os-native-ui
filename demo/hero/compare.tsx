import { useState } from "react";
import {
  AppBar, Button, Card, Dialog, IconButton, List, ListItem, Menu, NativeUI, Navigation, SegmentedControl, Sheet, Slider, Switch, TextField,
  type Design,
} from "../../src/index.js";
import { back, bell, cloud, disk, home, homeFill, person, personFill, plus, shelf, shelfFill } from "./glyphs.js";

type Shot = { scheme: "light" | "dark"; shot: string };
const NAMES: Record<Design, string> = { ios: "iOS", macos: "macOS", android: "Android", windows: "Windows" };

/** 모든 디자인이 똑같이 쓰는 화면 하나 */
function App({ shot }: { shot: string }) {
  const [range, setRange] = useState("Week");
  return (
    <Navigation
      label="Main"
      defaultValue="home"
      toggleLabel="Menu"
      items={[
        { value: "home", label: "Home", icon: home, selectedIcon: homeFill },
        { value: "library", label: "Library", icon: shelf, selectedIcon: shelfFill, badge: 3, badgeLabel: "3 new" },
        { value: "you", label: "You", icon: person, selectedIcon: personFill },
      ]}
    >
      <AppBar
        title="Settings"
        leading={<IconButton label="Back">{back}</IconButton>}
        trailing={<Menu defaultOpen={shot === "menu"} trigger={(p) => <IconButton {...p} label="Add">{plus}</IconButton>} items={[{ label: "New folder" }, { label: "Sort by name", checked: true }, "separator", { label: "Delete", tone: "danger" }]} />}
      />
      <div className="screen">
        <div className="column">
        <SegmentedControl label="Range" options={["Day", "Week", "Month"].map((v) => ({ value: v, label: v }))} value={range} onValueChange={setRange} />
        <List variant="secondary" title="Device">
          <ListItem leading={bell} label="Notifications" trailing={<Switch aria-label="Notifications" defaultChecked />} />
          <ListItem leading={cloud} label="Backup" trailing={<Switch aria-label="Backup" />} />
          <ListItem leading={disk} label="Storage" value="64 GB" navigates onClick={() => {}} />
        </List>
        </div>
        <div className="column">
        <Card><Slider label="Brightness" defaultValue={60} /></Card>
        <TextField label="Device name" defaultValue="Studio" />
        <div className="actions"><Button variant="primary">Save</Button><Button>Cancel</Button></div>
        </div>
      </div>
      <Dialog
        defaultOpen={shot === "dialog"}
        alert
        title="Delete this backup?"
        actions={[{ label: "Delete", role: "confirm", tone: "danger" }, { label: "Cancel", role: "cancel" }]}
      >
        You can’t undo this.
      </Dialog>
      <Sheet defaultOpen={shot === "sheet"} title="Edit device" closeLabel="Close" confirm={{ label: "Done" }}>
        <TextField label="Device name" defaultValue="Studio" />
      </Sheet>
    </Navigation>
  );
}

export function AppView({ design, scheme, shot }: Shot & { design: Design }) {
  return <NativeUI design={design} scheme={scheme} className="app"><App shot={shot} /></NativeUI>;
}

/** 대화상자와 막대가 화면 크기를 따르므로 디자인마다 따로 된 화면(iframe)에 그린다 */
export function Compare({ scheme, shot }: Shot) {
  const frame = (d: Design) => (
    <figure key={d}>
      <iframe title={NAMES[d]} src={`?view=app&design=${d}&scheme=${scheme}&shot=${shot}`} />
      <figcaption>{NAMES[d]}</figcaption>
    </figure>
  );
  return (
    <main className="compare">
      {frame("ios")}
      {frame("android")}
      <div className="wides">
        {frame("macos")}
        {frame("windows")}
      </div>
    </main>
  );
}
