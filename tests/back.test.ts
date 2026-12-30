// @vitest-environment jsdom
import { backCases } from "./backCases.js";

// jsdom에는 Navigation API가 없다
backCases("뒤로 가기: Navigation API 없음", (hash) => {
  location.hash = hash;
});
