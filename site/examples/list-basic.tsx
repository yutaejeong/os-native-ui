import { List, ListItem, Switch } from "os-native-ui";
import { Bell, Cloud, Disk } from "./icons";

export default function Example() {
  return (
    <List variant="secondary" title="Device" description="Changes apply right away.">
      <ListItem leading={<Bell />} label="Notifications" trailing={<Switch aria-label="Notifications" defaultChecked />} />
      <ListItem leading={<Cloud />} label="Backup" value="On" navigates onClick={() => {}} />
      <ListItem leading={<Disk />} label="Storage" value="64 GB" navigates onClick={() => {}} />
      <ListItem label="Sign out" tone="danger" onClick={() => {}} />
    </List>
  );
}
