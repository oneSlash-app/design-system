# Product cards

A maker lists its products on one page, and each product has its own site.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. A list of products has no main action of its own: each card is a link, not a Button.
- Use `LinkCard` with `image`, `title`, `description` and `caption`, in `Grid columns={2}`, for `grid`.
- Pass `external`. The list stays open in its tab while the product opens in another, and a screen reader hears that the link opens in a new tab. This follows the case 'Site footer': a link to another site opens in a new tab and says so.
- Give each product a title that is its name, one short line about it, and a few words that say what kind of product it is. In `grid` these are the `description` and the `caption`.
- Give the picture empty alt text when the title names the product, so a screen reader does not say it twice. Otherwise say what the picture shows.
- Open the section with `SectionIntro`, such as 'Products'.
- Keep to six cards or fewer.

## Don't

- Do not put a Button inside a card. The card is the link.
- Do not link only the title or only the picture.
- Do not name the link 'Learn more'. The title is the name.
- Do not open a link to a page of your own site in a new tab.

## Option: Cards in a grid

Use when: A maker lists two to six products, and each one leads to its own site.

Uses: `Grid`, `LinkCard`, `PageSection`, `PageShell`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import LinkCard from 'oneslash-design-system/components/linkCard';
import { Grid, PageSection } from 'oneslash-design-system/components/layout';

// Stand-ins for a picture of each product. A real page passes a screenshot or the product's mark.
const notesPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23efe9df'/%3E%3Crect x='200' y='50' width='240' height='260' rx='14' fill='%23ffffff'/%3E%3Crect x='224' y='84' width='120' height='12' rx='6' fill='%23aab8c6'/%3E%3Crect x='224' y='116' width='190' height='10' rx='5' fill='%23dfe7ef'/%3E%3Crect x='224' y='142' width='170' height='10' rx='5' fill='%23dfe7ef'/%3E%3Crect x='224' y='168' width='190' height='10' rx='5' fill='%23dfe7ef'/%3E%3Crect x='224' y='194' width='110' height='10' rx='5' fill='%23dfe7ef'/%3E%3C/svg%3E";
const tasksPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23e6efe9'/%3E%3Crect x='180' y='60' width='280' height='52' rx='12' fill='%23ffffff'/%3E%3Crect x='180' y='134' width='280' height='52' rx='12' fill='%23ffffff'/%3E%3Crect x='180' y='208' width='280' height='52' rx='12' fill='%23ffffff'/%3E%3Crect x='198' y='78' width='16' height='16' rx='4' fill='%232f6b4f'/%3E%3Crect x='198' y='152' width='16' height='16' rx='4' fill='%232f6b4f'/%3E%3Crect x='198' y='226' width='16' height='16' rx='4' fill='%23aab8c6'/%3E%3Crect x='230' y='82' width='160' height='8' rx='4' fill='%23dfe7ef'/%3E%3Crect x='230' y='156' width='120' height='8' rx='4' fill='%23dfe7ef'/%3E%3Crect x='230' y='230' width='140' height='8' rx='4' fill='%23dfe7ef'/%3E%3C/svg%3E";

export default function ProductCardsGrid() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="products" name="Products" statement="Apps from Acme, each with its own site." />
        {/* Two across from md, one on a phone. Each card is one link to the product's own site, in a new tab, and says so to a screen reader. */}
        <Grid columns={2}>
          <LinkCard
            href="https://notes.acme.example"
            title="Acme Notes"
            description="Write a thing down once and find it again."
            caption="Notes app"
            image={{ src: notesPicture, alt: '' }}
            external
          />
          <LinkCard
            href="https://tasks.acme.example"
            title="Acme Tasks"
            description="A short list for today, and a long one for later."
            caption="Task app"
            image={{ src: tasksPicture, alt: '' }}
            external
          />
        </Grid>
      </PageSection>
    </PageShell>
  );
}
```

## Option: Tiles at two heights

Use when: Two to six products, each with a large picture, and the list is the main part of the page. Pick it over `grid` when the pictures carry the page and an even grid would look flat.

Do:
- Use `Grid columns={2} align="start"` of `Card look="open"` with `href`, `external`, a `picture` and a `pictureRatio`. Give the first tile 4 / 5, the next two 5 / 4, the next 4 / 5, and so on, so tall and wide take turns.
- Put what kind of product it is in a `Tag` in `tag`, and one short line in `body`.
- Keep the tiles in list order. Tab and a screen reader go across the first row, then the next.

Uses: `Card`, `Grid`, `Image`, `PageSection`, `PageShell`, `SectionIntro`, `Tag`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Card from 'oneslash-design-system/components/card';
import Image from 'oneslash-design-system/components/image';
import Tag from 'oneslash-design-system/components/tag';
import { Grid, PageSection } from 'oneslash-design-system/components/layout';

// Stand-ins for a picture of each product, tall (4:5) or wide (5:4). A real page passes a screenshot or the product's mark.
const tall = (fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect width='400' height='500' fill='%23${fill}'/%3E%3Crect x='110' y='90' width='180' height='320' rx='24' fill='%23ffffff'/%3E%3Crect x='136' y='130' width='100' height='12' rx='6' fill='%23${ink}'/%3E%3Crect x='136' y='166' width='128' height='10' rx='5' fill='%23dfe7ef'/%3E%3Crect x='136' y='190' width='112' height='10' rx='5' fill='%23dfe7ef'/%3E%3C/svg%3E`;
const wide = (fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 400'%3E%3Crect width='500' height='400' fill='%23${fill}'/%3E%3Crect x='70' y='90' width='360' height='220' rx='16' fill='%23ffffff'/%3E%3Crect x='96' y='120' width='140' height='12' rx='6' fill='%23${ink}'/%3E%3Crect x='96' y='156' width='300' height='10' rx='5' fill='%23dfe7ef'/%3E%3Crect x='96' y='180' width='260' height='10' rx='5' fill='%23dfe7ef'/%3E%3C/svg%3E`;

// Tall and wide take turns: tall then wide in the first row, wide then tall in the next. The rows line up, so a wide tile has space under it
const products = [
  { name: 'Acme Notes', kind: 'Notes app', line: 'Write a thing down once and find it again.', href: 'https://notes.acme.example', src: tall('efe9df', 'aab8c6'), ratio: 4 / 5 },
  { name: 'Acme Tasks', kind: 'Task app', line: 'A short list for today, and a long one for later.', href: 'https://tasks.acme.example', src: wide('e6efe9', '2f6b4f'), ratio: 5 / 4 },
  { name: 'Acme Calendar', kind: 'Calendar', line: "Your week and your team's, side by side.", href: 'https://calendar.acme.example', src: wide('eef2f6', 'aab8c6'), ratio: 5 / 4 },
  { name: 'Acme Forms', kind: 'Forms', line: 'Ask a question and get the answers in one table.', href: 'https://forms.acme.example', src: tall('e6efe9', '2f6b4f'), ratio: 4 / 5 },
];

export default function ProductCardsStaggered() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="products" name="Products" statement="Apps from Acme, each with its own site." />
        {/* Two across from md, one on a phone. Each tile keeps its own height, and the rows line up at the top.
            The page reads in list order: across the first row, then the next. Each tile is one link to the product's own site,
            in a new tab, and says so to a screen reader. The picture grows a little on hover, unless the reader asks for less motion. */}
        <Grid columns={2} align="start">
          {products.map((p) => (
            <Card
              key={p.name}
              look="open"
              href={p.href}
              external
              picture={<Image src={p.src} alt="" width={p.ratio > 1 ? 500 : 400} height={p.ratio > 1 ? 400 : 500} />}
              pictureRatio={p.ratio}
              title={p.name}
              tag={<Tag variant="contained" size="small" label={p.kind} />}
              body={p.line}
            />
          ))}
        </Grid>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple use a `Link` in a `List` row with an `Image`, which opens Safari. On Android use a card that opens a custom tab.
