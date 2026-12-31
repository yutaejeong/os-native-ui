import { useState } from "react";
import { Button, IconButton, Layer } from "os-native-ui";
import { Close } from "./icons";

const photo = "linear-gradient(#8ec5e8 55%, #3f8f8a 55% 78%, #ead9b0 78%)";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>View photo</Button>
      <Layer label="Photo" open={open} onOpenChange={setOpen} dismissOnScrim style={{ background: "#000d" }}>
        <div style={{ position: "absolute", inset: "25% 0", background: photo }} />
        <div style={{ position: "absolute", top: 12, insetInlineEnd: 12 }}>
          <IconButton label="Close" variant="secondary" onClick={() => setOpen(false)}><Close /></IconButton>
        </div>
      </Layer>
    </>
  );
}
