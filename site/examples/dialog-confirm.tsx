import { useState } from "react";
import { Button, Dialog } from "os-native-ui";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button tone="danger" onClick={() => setOpen(true)}>Delete backup</Button>
      <Dialog
        alert
        open={open}
        onOpenChange={setOpen}
        title="Delete this backup?"
        // The order here does not matter. Each design puts the buttons in its own order
        actions={[
          { role: "confirm", label: "Delete", tone: "danger" },
          { role: "cancel", label: "Cancel" },
        ]}
      >
        You can’t undo this.
      </Dialog>
    </>
  );
}
