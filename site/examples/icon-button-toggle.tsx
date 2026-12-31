import { useState } from "react";
import { IconButton } from "os-native-ui";
import { Heart, HeartFill } from "./icons";

export default function Example() {
  const [liked, setLiked] = useState(true);
  return (
    <IconButton label="Like" pressed={liked} onClick={() => setLiked(!liked)}>
      {liked ? <HeartFill /> : <Heart />}
    </IconButton>
  );
}
