import { useState } from "react";
import { List, ListItem } from "os-native-ui";

const photos = ["Beach", "Harbor", "Old town", "Night market"];

export default function Example() {
  const [picked, setPicked] = useState(["Harbor"]);
  return (
    <List title={`${picked.length} selected`}>
      {photos.map((name) => (
        <ListItem
          key={name}
          label={name}
          checked={picked.includes(name)}
          onCheckedChange={(on) => setPicked((all) => (on ? [...all, name] : all.filter((x) => x !== name)))}
        />
      ))}
    </List>
  );
}
