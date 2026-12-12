// The web files carry text sizes in rem, so text follows the font size a reader sets in the browser.
// designTokens.js keeps px, which the native emitters and tokens.json read.
const toRem = (px) => {
  const m = /^(-?[\d.]+)px$/.exec(px);
  if (!m) throw new Error(`${px} is not a px value`);
  return Number(m[1]) === 0 ? '0px' : `${Number(m[1]) / 16}rem`;
};

// A text style with its size, line height and letter spacing in rem.
const textInRem = (t) => ({ ...t, size: toRem(t.size), lineHeight: toRem(t.lineHeight), letterSpacing: toRem(t.letterSpacing) });

module.exports = { toRem, textInRem };
