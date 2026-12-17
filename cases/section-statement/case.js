module.exports = {
  id: 'section-statement',
  title: 'Section statement',
  kind: 'design',
  level: 'organism',
  area: 'marketing',
  surface: ['site'],
  situation: 'A section on a site opens by naming itself and making its point in one large line.',
  options: [
    {
      id: 'stacked',
      title: 'Name over the statement',
      useWhen: 'Most sections: the statement reads best right under its name.',
      example: 'stacked.tsx',
    },
    {
      id: 'beside',
      title: 'Name beside the statement',
      useWhen: 'A long section, where the name should stay in view while the words beside it scroll.',
      example: 'beside.tsx',
    },
    {
      id: 'centered',
      title: 'Centered, with a quiet second line',
      useWhen: 'A short section that opens a group of cards, and the statement fits in two lines.',
      example: 'centered.tsx',
    },
  ],
  do: [
    'Use `SectionIntro` with a `name` and a `statement`. The name is the section\'s h2, so a contents list shows it.',
    'Write one statement for each section. It makes one point.',
    'Put the words that carry on from the statement in `children`: paragraphs, then links.',
    'Use `LinkRows` for two to five links to other parts of the page or the site. Give it an `aria-label`.',
    'Use `quiet` for a second line in the quiet text color, when the statement has two halves.',
    'Use `titleMotion="rise"` on one statement, with the statement written as an array of lines.',
  ],
  dont: [
    'Do not give a section two statements.',
    'Do not use a statement for a section with nothing to say. Use a plain `Heading`.',
    'Do not let the statement rise in every section. Use it once on a page.',
    'Do not use `LinkRows` for more than five links.',
  ],
  native: 'On Apple a screen names itself with its navigation title, and a group with a section header in a `List`. On Android use a top app bar title and a list section header.',
  notBuiltYet: 'Verified at the released package. No product builds this yet: the section openers on jinhwankim.com are plain headings with a paragraph under them.',
  seenIn: [
    { product: 'jinhwankim.com', path: 'app/page.js' },
  ],
};
