import { Card, ContextMenu } from "os-native-ui";
import { Copy, Share, Trash } from "./icons";

export default function Example() {
  return (
    <ContextMenu
      label="Photo"
      items={[
        { label: "Copy", icon: <Copy />, hint: "Ctrl+C" },
        { label: "Share", icon: <Share /> },
        "separator",
        { label: "Delete", icon: <Trash />, tone: "danger" },
      ]}
    >
      <Card variant="outline">Right-click here, or press and hold.</Card>
    </ContextMenu>
  );
}
