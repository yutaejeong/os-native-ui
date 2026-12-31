import { useState } from "react";
import { Button, List, ListItem, PullToRefresh } from "os-native-ui";

export default function Example() {
  const [count, setCount] = useState(3);
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    setBusy(true);
    await new Promise((done) => setTimeout(done, 1500));
    setCount((n) => n + 1);
    setBusy(false);
  };
  return (
    <PullToRefresh label="Refreshing" doneLabel="Up to date" onRefresh={refresh} refreshing={busy}>
      {/* Pulling works with touch only, so offer a button too */}
      <Button onClick={refresh}>Refresh</Button>
      <List>
        {Array.from({ length: count }, (_, i) => <ListItem key={i} label={`Message ${count - i}`} />)}
      </List>
    </PullToRefresh>
  );
}
