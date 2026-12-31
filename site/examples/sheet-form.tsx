import { useState } from "react";
import { Button, Select, Sheet, TextField } from "os-native-ui";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit device</Button>
      {/* onSubmit makes Enter act like the confirm button */}
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Edit device"
        closeLabel="Close"
        confirm={{ label: "Done" }}
        onSubmit={() => {}}
      >
        <div style={{ display: "grid", gap: 16 }}>
          <TextField label="Name" defaultValue="Studio" />
          <Select label="Room" options={[{ value: "office", label: "Office" }, { value: "kitchen", label: "Kitchen" }]} />
        </div>
      </Sheet>
    </>
  );
}
