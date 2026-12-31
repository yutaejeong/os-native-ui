import { useState } from "react";
import { List, ListItem } from "os-native-ui";

export default function Example() {
  const [stops, setStops] = useState(["Bakery", "Post office", "Library", "Station"]);
  const move = (from: number, to: number) =>
    setStops((all) => {
      const next = [...all];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  return (
    <List
      variant="secondary"
      reorder={{
        onMove: move,
        labels: { handle: "Reorder", up: "Move up", down: "Move down", position: (n, count) => `${n} of ${count}` },
      }}
    >
      {stops.map((stop) => <ListItem key={stop} label={stop} />)}
    </List>
  );
}
