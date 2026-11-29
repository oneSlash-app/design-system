module.exports = {
  id: 'faq',
  title: 'FAQ',
  kind: 'design',
  level: 'organism',
  area: 'marketing',
  situation: 'A marketing page answers the questions a visitor asks before signing up.',
  options: [
    {
      id: 'accordion',
      title: 'Questions that open',
      useWhen: 'There are more than about five questions, or the answers are long, and a visitor reads only some of them.',
      example: 'accordion.tsx',
    },
    {
      id: 'open-list',
      title: 'Questions with their answers showing',
      useWhen: 'There are up to five short answers that everyone should read.',
      example: 'open-list.tsx',
    },
  ],
  do: [
    "Put the section's name in `SectionIntro`, so the section has a level 2 heading. Write each question as the visitor would ask it, in sentence case, ending in a question mark.",
    "Use `Accordion` for `accordion`, with the questions as the titles and `headingLevel={3}`, one level below the section's heading.",
    "Add `linkable` to the Accordion, so a link such as `#faq-refunds` opens that item and scrolls it under the `SiteHeader`, also on a page that only renders in the browser.",
    "Keep `multiple` on, its default, so a visitor can keep two answers open to compare. Use `multiple={false}` only when two open answers push the next question off the screen.",
    "Make each question a level 3 `Heading` for `open-list`, with its answer in a `Paragraph` under it.",
    "Write each answer as a `Paragraph` of one or two sentences. Name the one next step when there is one, such as the address to write to.",
    "Put a question that most visitors have first, and one that few have last.",
  ],
  dont: [
    'Do not build the open and close by hand. `Accordion` does the heading, the Button, `aria-expanded` and the keys.',
    'Do not use `<details>`, which has no heading and no deep link.',
    'Do not hide up to five short answers behind a click. Show them.',
    'Do not put a Button or a form inside an answer. An answer is for reading.',
    'Do not write answers that sound like a sales page.',
  ],
  native: 'On Apple use a `List` of `DisclosureGroup` rows. On Android use a list with an expandable row. A short list is plain text under a heading.',
  notBuiltYet: "Verified at origin/main. The oneSlash homepage (src/app/page.tsx, `Faq`) builds its questions by hand: a `<button aria-expanded>` that is not inside a heading, no `aria-controls`, no way to link to one question, one open at a time, and the closed answers stay in the page unhidden, so a screen reader still reads them. Scindo's marketing page (apps/marketing/src/app/page.tsx, `#faq`) uses a `<details>` and `<summary>` per question with a hand-drawn plus sign: no heading, no link to one question and no arrow-key movement. Neither site's questions have an id in the address.",
  seenIn: [
    { product: 'oneSlash homepage', path: 'src/app/page.tsx' },
    { product: 'Scindo', path: 'apps/marketing/src/app/page.tsx' },
  ],
};
