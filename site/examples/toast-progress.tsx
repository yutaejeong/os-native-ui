import { Button, Toaster, useToast } from "os-native-ui";

function Upload() {
  const toast = useToast();
  const upload = () => {
    // A toast stays open while it has progress
    const id = toast.show({ key: "upload", title: "Uploading", progress: 0 });
    for (let i = 1; i <= 4; i++) setTimeout(() => toast.update(id, { progress: i / 4 }), i * 600);
    setTimeout(() => toast.show({ key: "upload", title: "Uploaded" }), 3000);
  };
  return <Button onClick={upload}>Upload</Button>;
}

export default function Example() {
  return (
    <Toaster label="Notifications" closeLabel="Close">
      <Upload />
    </Toaster>
  );
}
