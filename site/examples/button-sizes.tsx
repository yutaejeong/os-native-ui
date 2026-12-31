import { Button } from "os-native-ui";
import { Plus } from "./icons";

export default function Example() {
  return (
    <>
      <Button size="small" icon={<Plus />}>Add</Button>
      <Button size="medium" icon={<Plus />}>Add</Button>
      <Button size="large" icon={<Plus />}>Add</Button>
    </>
  );
}
