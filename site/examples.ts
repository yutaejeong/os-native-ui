import type { ComponentType } from "react";

// 화면에 그리는 파일과 보여 주는 코드가 같은 파일이다
const modules = import.meta.glob<{ default: ComponentType }>(["./examples/*.tsx", "!./examples/icons.tsx"], { eager: true });
const sources = import.meta.glob<string>("./examples/*.tsx", { eager: true, query: "?raw", import: "default" });

export const component = (file: string) => modules[`./examples/${file}.tsx`]!.default;
export const source = (file: string) => sources[`./examples/${file}.tsx`]!.trim();
