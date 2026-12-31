import { useState } from "react";
import { List, ListItem, SearchField } from "os-native-ui";

const cities = ["Amsterdam", "Berlin", "Busan", "Lisbon", "Seoul"];

export default function Example() {
  const [query, setQuery] = useState("");
  const found = cities.filter((city) => city.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <SearchField
        label="Search cities"
        placeholder="Search"
        clearLabel="Clear"
        cancelLabel="Cancel"
        value={query}
        onValueChange={setQuery}
      />
      <List description={found.length ? undefined : "No city matches."}>
        {found.map((city) => <ListItem key={city} label={city} />)}
      </List>
    </>
  );
}
