import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  // 예제의 import 문을 사용자가 쓰는 그대로 둔다
  resolve: { alias: [{ find: /^os-native-ui$/, replacement: `${import.meta.dirname}/../src/index.ts` }] },
  // light-dark()를 그대로 둔다. 라이브러리가 지원하는 가장 낮은 버전과 같다
  build: { target: ["chrome123", "safari17.5", "firefox125"] },
});
