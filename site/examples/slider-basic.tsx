import { Slider } from "os-native-ui";

export default function Example() {
  return (
    <>
      <Slider label="Brightness" defaultValue={60} />
      <Slider aria-label="Text size" defaultValue={2} min={0} max={4} leading={<small>A</small>} trailing={<big>A</big>} />
    </>
  );
}
