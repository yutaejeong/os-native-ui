import { useId } from "react";
import { List, ListItem, Switch } from "os-native-ui";

export default function Example() {
  const id = useId();
  return (
    <List variant="secondary">
      {/* htmlFor lets people press anywhere on the row */}
      <ListItem
        label="Vibrate"
        description="When a message arrives"
        htmlFor={id}
        trailing={<Switch id={id} aria-label="Vibrate" defaultChecked />}
      />
    </List>
  );
}
