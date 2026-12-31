import { useState } from "react";
import { IconButton, List, ListItem } from "os-native-ui";
import { Trash } from "./icons";

export default function Example() {
  const [mail, setMail] = useState(["Your order has shipped", "Dinner on Friday?", "Train tickets"]);
  const remove = (subject: string) => setMail((all) => all.filter((x) => x !== subject));
  return (
    <List description={mail.length ? undefined : "Nothing left here."}>
      {mail.map((subject) => (
        <ListItem
          key={subject}
          label={subject}
          swipe={{ end: { actions: [{ label: "Delete", icon: <Trash />, tone: "danger", onSelect: () => remove(subject) }] } }}
          // Swiping works with touch only, so offer a button too
          trailing={<IconButton label={`Delete ${subject}`} onClick={() => remove(subject)}><Trash /></IconButton>}
        />
      ))}
    </List>
  );
}
