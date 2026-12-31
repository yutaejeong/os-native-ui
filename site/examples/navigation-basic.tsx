import { useState } from "react";
import { AppBar, List, ListItem, Navigation } from "os-native-ui";
import { Home, HomeFill, Person, PersonFill, Shelf, ShelfFill } from "./icons";

const titles = { home: "Home", library: "Library", you: "You" };

export default function Example() {
  const [page, setPage] = useState<keyof typeof titles>("home");
  return (
    <Navigation
      label="Main"
      toggleLabel="Menu"
      value={page}
      onValueChange={setPage}
      items={[
        { value: "home", label: "Home", icon: <Home />, selectedIcon: <HomeFill /> },
        { value: "library", label: "Library", icon: <Shelf />, selectedIcon: <ShelfFill />, badge: 3, badgeLabel: "3 new" },
        { value: "you", label: "You", icon: <Person />, selectedIcon: <PersonFill /> },
      ]}
    >
      <AppBar title={titles[page]} />
      <List>
        {Array.from({ length: 12 }, (_, i) => <ListItem key={i} label={`${titles[page]} item ${i + 1}`} />)}
      </List>
    </Navigation>
  );
}
