import { useState } from "react";
import { Checkbox } from "os-native-ui";

export default function Example() {
  const [mail, setMail] = useState(true);
  const [text, setText] = useState(false);
  const setAll = (on: boolean) => {
    setMail(on);
    setText(on);
  };
  return (
    <>
      <Checkbox label="All notices" checked={mail && text} indeterminate={mail !== text} onCheckedChange={setAll} />
      <Checkbox label="Email" checked={mail} onCheckedChange={setMail} />
      <Checkbox label="Text message" checked={text} onCheckedChange={setText} />
    </>
  );
}
