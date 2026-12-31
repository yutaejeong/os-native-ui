import { Checkbox } from "os-native-ui";

export default function Example() {
  return (
    <>
      <Checkbox label="Email me a receipt" defaultChecked />
      <Checkbox label="Send offers" description="About once a month" />
      <Checkbox label="Unavailable" disabled />
    </>
  );
}
