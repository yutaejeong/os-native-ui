import { Button, Toaster, useToast } from "os-native-ui";

function Buttons() {
  const toast = useToast();
  return (
    <>
      <Button onClick={() => toast.show({ title: "Saved" })}>Save</Button>
      <Button onClick={() => toast.show({ title: "Message deleted", action: { label: "Undo", onSelect: () => {} } })}>Delete</Button>
      <Button onClick={() => toast.show({ title: "Couldn’t send", description: "Check your connection", tone: "danger" })}>Send</Button>
    </>
  );
}

// Put one Toaster near the root of your app
export default function Example() {
  return (
    <Toaster label="Notifications" closeLabel="Close">
      <Buttons />
    </Toaster>
  );
}
