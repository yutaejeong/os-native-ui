import { useState } from "react";
import { Button, List, ListItem, SearchField, Sheet } from "os-native-ui";

const songs = ["Early Walk", "End of Summer", "Slow Train", "Empty Room", "Sound of Waves", "North Window", "Paper Boats"];

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Add songs</Button>
      <Sheet
        size="full"
        open={open}
        onOpenChange={setOpen}
        title="Add songs"
        closeLabel="Close"
        confirm={{ label: "Add" }}
        header={<SearchField label="Search songs" placeholder="Search" clearLabel="Clear" />}
      >
        <List>
          {songs.map((song) => <ListItem key={song} label={song} defaultChecked={false} />)}
        </List>
      </Sheet>
    </>
  );
}
