import { Card } from "os-native-ui";

const media = <div style={{ height: 110, background: "linear-gradient(#8ec5e8 55%, #3f8f8a 55% 78%, #ead9b0 78%)" }} />;

export default function Example() {
  return (
    <Card variant="raised" media={media} onClick={() => {}}>
      <strong>Haeundae Beach</strong>
      <br />
      40 minutes by train
    </Card>
  );
}
