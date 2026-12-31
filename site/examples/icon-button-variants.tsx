import { IconButton } from "os-native-ui";
import { More, Plus, Share } from "./icons";

export default function Example() {
  return (
    <>
      <IconButton label="Add" variant="primary"><Plus /></IconButton>
      <IconButton label="Share" variant="secondary"><Share /></IconButton>
      <IconButton label="Share" variant="outline"><Share /></IconButton>
      <IconButton label="More"><More /></IconButton>
    </>
  );
}
