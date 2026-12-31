import { Button, NativeUI, useDesign } from "os-native-ui";

const Current = () => <Button variant="primary">{useDesign()}</Button>;

export default function Example() {
  return (
    <>
      <Current />
      {/* Nesting changes only this part */}
      <NativeUI design="android">
        <Current />
      </NativeUI>
    </>
  );
}
