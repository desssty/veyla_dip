import localFont from "next/font/local";

export const helvetica = localFont({
  src: "../public/fonts/HelveticaNeue-Roman.otf",
  variable: "--font-helvetica",
  display: "swap",
  weight: "500", // Medium
});

export const didot = localFont({
  src: "../public/fonts/didot_bold.otf",
  variable: "--font-didot",
  display: "swap",
  weight: "700",
});
