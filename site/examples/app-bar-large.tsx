import { AppBar, IconButton, List, ListItem } from "os-native-ui";
import { Back, More } from "./icons";

export default function Example() {
  return (
    <>
      <AppBar
        size="large"
        title="Playlists"
        leading={<IconButton label="Back"><Back /></IconButton>}
        trailing={<IconButton label="More"><More /></IconButton>}
      />
      <List>
        {Array.from({ length: 16 }, (_, i) => <ListItem key={i} label={`Playlist ${i + 1}`} />)}
      </List>
    </>
  );
}
