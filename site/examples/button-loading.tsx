import { useState } from "react";
import { Button } from "os-native-ui";

export default function Example() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1600);
  };
  return (
    <>
      <Button variant="primary" loading={saving} onClick={save}>Save changes</Button>
      <Button disabled>Unavailable</Button>
    </>
  );
}
