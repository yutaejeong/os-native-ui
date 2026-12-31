import { TextField } from "os-native-ui";

export default function Example() {
  return (
    <>
      <TextField label="Name" description="Other people can see this" />
      <TextField label="Amount" variant="secondary" defaultValue="12.50" trailing="USD" inputMode="decimal" />
    </>
  );
}
