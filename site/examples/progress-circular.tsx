import { Progress } from "os-native-ui";

export default function Example() {
  return (
    <>
      <Progress aria-label="Loading" shape="circular" size="small" />
      <Progress aria-label="Loading" shape="circular" />
      <Progress aria-label="Loading" shape="circular" size="large" />
      <Progress aria-label="Downloading" shape="circular" value={60} />
    </>
  );
}
