import { Button, Card } from "os-native-ui";

export default function Example() {
  return (
    <>
      <Card actions={<Button size="small">Renew</Button>}>Your pass ends on Friday.</Card>
      <Card variant="outline">Platform 4 is closed today.</Card>
      <Card variant="raised">Next train in 6 minutes.</Card>
    </>
  );
}
