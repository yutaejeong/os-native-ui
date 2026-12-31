import { useState } from "react";
import { Toolbar } from "os-native-ui";
import { Copy, Pencil, Plus, Repeat, Share } from "./icons";

export default function Example() {
  const [loop, setLoop] = useState(true);
  return (
    <Toolbar
      label="Playlist"
      moreLabel="More"
      items={[
        { label: "New", icon: <Plus />, showLabel: true },
        "separator",
        { label: "Edit", icon: <Pencil /> },
        { label: "Copy", icon: <Copy /> },
        { label: "Repeat", icon: <Repeat />, pressed: loop, onSelect: () => setLoop(!loop) },
        "separator",
        { label: "Share", icon: <Share /> },
        { label: "Clear all", tone: "danger", overflow: "always" },
        "separator",
        { label: "Done", variant: "primary", overflow: "never" },
      ]}
    />
  );
}
