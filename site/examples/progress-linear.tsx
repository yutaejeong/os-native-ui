import { Progress } from "os-native-ui";

export default function Example() {
  return (
    <>
      <Progress aria-label="Downloading" value={60} />
      <Progress aria-label="Connecting" />
    </>
  );
}
