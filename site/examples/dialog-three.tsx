import { useState } from "react";
import { Button, Dialog } from "os-native-ui";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Close document</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Save your changes?"
        actions={[
          { role: "confirm", label: "Save" },
          { role: "other", label: "Don’t save" },
          { role: "cancel", label: "Cancel" },
        ]}
      />
    </>
  );
}
