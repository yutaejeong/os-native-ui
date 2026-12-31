import { Button, NativeUI, Slider, Switch } from "os-native-ui";

export default function Example() {
  return (
    <NativeUI accent="#0f766e" accentDark="#5eead4">
      <Button variant="primary">Save</Button>
      <Switch label="Sync" defaultChecked />
      <Slider aria-label="Volume" defaultValue={50} />
    </NativeUI>
  );
}
