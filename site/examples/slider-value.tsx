import { useState } from "react";
import { Slider } from "os-native-ui";

export default function Example() {
  const [minutes, setMinutes] = useState(25);
  return (
    <Slider
      label={`Timer: ${minutes} min`}
      min={5}
      max={60}
      step={5}
      value={minutes}
      onValueChange={setMinutes}
      formatValue={(value) => `${value} minutes`}
    />
  );
}
