/** Drawn by hand on a 24 grid. The library ships no icons, so bring your own set */
const icon = (d: string, fill = false) => (
  <svg viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const HOME = "M4 11l8-7l8 7v9h-5v-6h-6v6H4z";
const SHELF = "M5 4h4v16H5zM11 4h4v16h-4zM17 6l3 13";
const PERSON = "M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM5 20c0-4 3-5.5 7-5.5s7 1.5 7 5.5z";
const HEART = "M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20z";
const BASKET = "M3.5 10h17l-2 10h-13zM8 10l3-6M16 10l-3-6M10 13.5v3M14 13.5v3";
const BOOK = "M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5c2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V20";

export const Home = () => icon(HOME);
export const HomeFill = () => icon(HOME, true);
export const Shelf = () => icon(SHELF);
export const ShelfFill = () => icon(SHELF, true);
export const Person = () => icon(PERSON);
export const PersonFill = () => icon(PERSON, true);
export const Heart = () => icon(HEART);
export const HeartFill = () => icon(HEART, true);
export const Basket = () => icon(BASKET);
export const BasketFill = () => icon("M3.5 10h17l-2 10h-13zM8 10l3-6M16 10l-3-6", true);
export const Book = () => icon(BOOK);
export const BookFill = () => icon("M11.3 6.3C9.5 5 7 4.5 4 5v13.5c2.8-.4 5.4 0 7.3 1.2zM12.7 6.3C14.5 5 17 4.5 20 5v13.5c-2.8-.4-5.4 0-7.3 1.2z", true);
export const Gear = () => icon("M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2");
export const Plus = () => icon("M12 5v14M5 12h14");
export const Close = () => icon("M6 6l12 12M18 6L6 18");
export const Back = () => icon("M15 5l-7 7l7 7");
export const More = () => icon("M5.5 12a.5.5 0 1 0 1 0a.5.5 0 0 0-1 0zM11.5 12a.5.5 0 1 0 1 0a.5.5 0 0 0-1 0zM17.5 12a.5.5 0 1 0 1 0a.5.5 0 0 0-1 0z");
export const Bell = () => icon("M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4");
export const Cloud = () => icon("M7 18a4 4 0 0 1 0-8a5.5 5.5 0 0 1 10.5 1.5A3.3 3.3 0 0 1 17 18z");
export const Disk = () => icon("M4 14h16v5H4zM4 14l3-9h10l3 9M16 16.5h1");
export const Trash = () => icon("M4.5 7h15M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5");
export const Pencil = () => icon("M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5");
export const Copy = () => icon("M9 9h11v11H9zM15 9V4H4v11h5");
export const Share = () => icon("M12 15V4M8 7.5l4-4l4 4M6 11H5v9h14v-9h-1");
export const Repeat = () => icon("M5 11V9a2 2 0 0 1 2-2h12M16 4l3 3l-3 3M19 13v2a2 2 0 0 1-2 2H5M8 20l-3-3l3-3");
export const Sun = () => icon("M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM12 2.5V4M12 20v1.5M2.5 12H4M20 12h1.5M5.3 5.3l1 1M17.7 17.7l1 1M5.3 18.7l1-1M17.7 6.3l1-1");
