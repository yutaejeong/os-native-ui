import { useState } from "react";
import { Button, Menu } from "os-native-ui";

export default function Example() {
  const [grid, setGrid] = useState(true);
  return (
    <Menu
      trigger={(props) => <Button {...props}>View</Button>}
      items={[
        { label: "Show as grid", checked: grid, onSelect: () => setGrid(!grid) },
        { label: "Rename", hint: "F2" },
        { label: "Move", disabled: true },
        "separator",
        { label: "Delete", tone: "danger" },
      ]}
    />
  );
}
