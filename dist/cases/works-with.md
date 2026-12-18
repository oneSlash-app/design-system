# Works with

A marketing page shows the tools the product works with, so a visitor can see it fits the tools they use.

For: a marketing site

## Do

- Open the section with `SectionIntro`, such as 'Works with'. Its name is the h2.
- Use `LogoRow` with the `layout` of the option.
- Give every tool its name as text. The logo is a picture of the name, so a screen reader skips it: pass `alt=""` to its `Image`.
- Show every logo at the same size, so no tool stands out.
- Keep `ruled` to six tools or fewer. It is one row from sm, and three across on a phone.
- Make a tool a link only when it goes to a page about that tool. A full web address opens in a new tab and says so.
- List only the tools the product works with today.

## Don't

- Do not make it look like paid placement: no larger logo, no color or box for one tool, and no words such as Featured or Partner on one of them.
- Do not show a logo with no name, or put the name only inside the picture.
- Do not let `ruled` wrap to a second row from sm. Use `wrap` or `boxed` for a longer list.
- Do not put these logos in a feature grid. Use this case, and keep 'Feature grid' for what the product does.

## Option: Logos with names in rows

Use when: Many tools, about eight or more, each with its name, in rows that wrap. Pick it over `boxed` when there are too many tools for a box each, and over `ruled` when they do not fit one row.

Uses: `Image`, `LogoRow`, `PageSection`, `PageShell`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import LogoRow from 'oneslash-design-system/components/logoRow';
import Image from 'oneslash-design-system/components/image';
import { PageSection } from 'oneslash-design-system/components/layout';

// Made-up marks stand in for the logos of the tools. All in one color and one size, so no tool stands out.
const shapes = [
  "%3Ccircle cx='12' cy='12' r='9'/%3E",
  "%3Crect x='4' y='4' width='16' height='16' rx='3'/%3E",
  "%3Cpath d='M12 3 22 21H2Z'/%3E",
  "%3Cpath d='M12 2 22 12 12 22 2 12Z'/%3E",
  "%3Cpath d='M12 2 21 8V16L12 22 3 16V8Z'/%3E",
  "%3Cpath d='M3 4h18v6H3zM3 14h18v6H3z'/%3E",
];
const mark = (i: number) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7a8c'%3E${shapes[i % shapes.length]}%3C/svg%3E`;

const tools = ['Velloway', 'Paperline', 'Harbor Mail', 'Fernway', 'Quillbase', 'Tallow', 'Dunmarrow', 'Larkwend', 'Pinecrest', 'Pellisand', 'Orrowick', 'Cobalt Row'];

export default function WorksWithWrap() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="works-with" name="Works with" statement="Acme reads from the tools your team already uses." />
        {/* Each mark beside its name, in rows that wrap. The name is the text; the mark is hidden from a screen reader. */}
        <LogoRow items={tools.map((name, i) => ({ name, logo: <Image src={mark(i)} alt="" width={28} height={28} /> }))} />
      </PageSection>
    </PageShell>
  );
}
```

## Option: Logos in boxes

Use when: A few main tools, four or eight so the boxes fill their rows, and each has a page of its own on the site. Pick it over `wrap` or `ruled` when each tool links to a page about it.

Uses: `Image`, `LogoRow`, `PageSection`, `PageShell`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import LogoRow from 'oneslash-design-system/components/logoRow';
import Image from 'oneslash-design-system/components/image';
import { PageSection } from 'oneslash-design-system/components/layout';

// Made-up marks stand in for the logos of the tools. All in one color and one size, so no tool stands out.
const mark = (shape: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7a8c'%3E${shape}%3C/svg%3E`;

// Each tool has a page of its own on this site that says what Acme does with it
const tools = [
  { name: 'Velloway', shape: "%3Ccircle cx='12' cy='12' r='9'/%3E", href: '/works-with/velloway' },
  { name: 'Paperline', shape: "%3Crect x='4' y='4' width='16' height='16' rx='3'/%3E", href: '/works-with/paperline' },
  { name: 'Harbor Mail', shape: "%3Cpath d='M12 3 22 21H2Z'/%3E", href: '/works-with/harbor-mail' },
  { name: 'Fernway', shape: "%3Cpath d='M12 2 22 12 12 22 2 12Z'/%3E", href: '/works-with/fernway' },
];

export default function WorksWithBoxed() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="works-with" name="Works with" statement="Acme connects to the four tools your team uses most." />
        {/* Four across from sm, two on a phone. Each box is one link, named by the tool, to a page about it. */}
        <LogoRow
          layout="boxed"
          items={tools.map((t) => ({ name: t.name, href: t.href, logo: <Image src={mark(t.shape)} alt="" width={32} height={32} /> }))}
        />
      </PageSection>
    </PageShell>
  );
}
```

## Option: One ruled row

Use when: Six tools or fewer, in one row from sm. Pick it over `wrap` when the list is short, and over `boxed` when the tools have no pages of their own.

Uses: `Image`, `LogoRow`, `PageSection`, `PageShell`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import LogoRow from 'oneslash-design-system/components/logoRow';
import Image from 'oneslash-design-system/components/image';
import { PageSection } from 'oneslash-design-system/components/layout';

// Made-up marks stand in for the logos of the tools. All in one color and one size, so no tool stands out.
const shapes = [
  "%3Ccircle cx='12' cy='12' r='9'/%3E",
  "%3Crect x='4' y='4' width='16' height='16' rx='3'/%3E",
  "%3Cpath d='M12 3 22 21H2Z'/%3E",
  "%3Cpath d='M12 2 22 12 12 22 2 12Z'/%3E",
  "%3Cpath d='M12 2 21 8V16L12 22 3 16V8Z'/%3E",
  "%3Cpath d='M3 4h18v6H3zM3 14h18v6H3z'/%3E",
];
const mark = (i: number) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7a8c'%3E${shapes[i]}%3C/svg%3E`;

const tools = ['Velloway', 'Paperline', 'Harbor Mail', 'Fernway', 'Quillbase', 'Tallow'];

export default function WorksWithRuled() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="works-with" name="Works with" statement="Acme works where your words already are." />
        {/* Six tools in one row with hairlines between, three across on a phone. A longer list goes in wrap or boxed. */}
        <LogoRow layout="ruled" items={tools.map((name, i) => ({ name, logo: <Image src={mark(i)} alt="" width={28} height={28} /> }))} />
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple use a `List` or a `Grid` of `Label`s, each with the tool's image and name. On Android use a list or a grid of rows with a leading image.
