import { useState } from "react";
import { TextField } from "os-native-ui";

export default function Example() {
  const [email, setEmail] = useState("sam@");
  const valid = /^\S+@\S+\.\S+$/.test(email);
  return (
    <TextField
      label="Email"
      type="email"
      value={email}
      onValueChange={setEmail}
      error={!valid && "Enter an address like sam@example.com"}
    />
  );
}
