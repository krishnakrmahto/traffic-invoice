/** Glyph widths of Anek Condensed ExtraBold, in ems. */
const DIGIT_EM = 0.455;
const COMMA_EM = 0.2;
const RUPEE_EM = 0.37;

/** Largest font size at which "₹" plus the amount fits on one line. */
export function amountFontSize(amount: string, width: number, max: number): number {
  const ems = [...amount].reduce(
    (total, char) => total + (char === ',' ? COMMA_EM : DIGIT_EM),
    RUPEE_EM,
  );
  return Math.min(max, Math.floor(width / ems));
}
