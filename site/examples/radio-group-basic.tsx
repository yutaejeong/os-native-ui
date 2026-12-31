import { RadioGroup } from "os-native-ui";

export default function Example() {
  return (
    <RadioGroup
      label="Video quality"
      defaultValue="auto"
      options={[
        { value: "auto", label: "Automatic", description: "Adjusts to your connection" },
        { value: "high", label: "High" },
        { value: "low", label: "Data saver" },
      ]}
    />
  );
}
