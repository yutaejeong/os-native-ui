import { Button, Menu } from "os-native-ui";
import { Copy, Pencil, Share } from "./icons";

export default function Example() {
  return (
    <Menu
      trigger={(props) => <Button {...props}>Holiday</Button>}
      title="Holiday"
      description="128 photos"
      actions={[
        { label: "Copy", icon: <Copy /> },
        { label: "Share", icon: <Share /> },
        { label: "Edit", icon: <Pencil /> },
      ]}
      items={[
        { label: "Add to", items: [{ label: "Favorites" }, { label: "Family" }, "separator", { label: "New album" }] },
        { label: "Download" },
      ]}
    />
  );
}
