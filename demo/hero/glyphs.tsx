/** 24 격자에 직접 그린 아이콘 */
const glyph = (d: string, fill = false) => (
  <svg viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const HOME = "M4 11l8-7l8 7v9h-5v-6h-6v6H4z";
const SHELF = "M5 4h4v16H5zM11 4h4v16h-4zM17 6l3 13";
const PERSON = "M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM5 20c0-4 3-5.500 7-5.500s7 1.500 7 5.500z";

export const home = glyph(HOME);
export const homeFill = glyph(HOME, true);
export const shelf = glyph(SHELF);
export const shelfFill = glyph(SHELF, true);
export const person = glyph(PERSON);
export const personFill = glyph(PERSON, true);
export const back = glyph("M15 5l-7 7l7 7");
export const plus = glyph("M12 5v14M5 12h14");
export const heart = glyph("M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z", true);
export const bell = glyph("M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4");
export const cloud = glyph("M7 18a4 4 0 0 1 0-8a5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17 18z");
export const disk = glyph("M4 14h16v5H4zM4 14l3-9h10l3 9M16 16.500h1");
