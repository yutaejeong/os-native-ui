import { useState } from "react";
import { Button } from "os-native-ui";

export default function Example() {
  const [following, setFollowing] = useState(true);
  const [muted, setMuted] = useState(false);
  return (
    <>
      <Button pressed={following} onClick={() => setFollowing(!following)}>Follow</Button>
      <Button variant="outline" pressed={muted} onClick={() => setMuted(!muted)}>Mute</Button>
    </>
  );
}
