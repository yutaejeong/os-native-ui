import { Switch } from "os-native-ui";

export default function Example() {
  return (
    <>
      <Switch label="Wi-Fi" defaultChecked />
      <Switch label="Bluetooth" />
      <Switch label="Locked" disabled defaultChecked />
    </>
  );
}
