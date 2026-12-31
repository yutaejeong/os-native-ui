import { Select } from "os-native-ui";

export default function Example() {
  return (
    <Select
      label="City"
      placeholder="Choose a city"
      options={[
        { label: "Korea", options: [{ value: "seoul", label: "Seoul" }, { value: "busan", label: "Busan" }] },
        { label: "Japan", options: [{ value: "tokyo", label: "Tokyo" }, { value: "osaka", label: "Osaka" }] },
      ]}
    />
  );
}
