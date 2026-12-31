import { Select } from "os-native-ui";

export default function Example() {
  return (
    <Select
      label="Repeat"
      defaultValue="weekly"
      options={[
        { value: "daily", label: "Every day" },
        { value: "weekly", label: "Every week" },
        { value: "monthly", label: "Every month" },
      ]}
    />
  );
}
