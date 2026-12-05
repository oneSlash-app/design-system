# Product cards

A maker lists its products on one page, and each product has its own site.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. A list of products has no main action of its own: each card is a link, not a Button.
- Use `LinkCard` with `image`, `title`, `description` and `caption`, in `Grid columns={2}`.
- Pass `external`. The list stays open in its tab while the product opens in another, and a screen reader hears that the link opens in a new tab. This follows the case 'Site footer': a link to another site opens in a new tab and says so.
- Give each product a title that is its name, a description of one short line, and a caption that says what kind of product it is.
- Pass `alt: ''` for the picture when the title names the product, so a screen reader does not say it twice. Otherwise say what the picture shows.
- Open the section with `SectionIntro`, such as 'Products'.
- Keep to six cards or fewer.

## Don't

- Do not put a Button inside a card. The card is the link.
- Do not link only the title or only the picture.
- Do not name the link 'Learn more'. The title is the name.
- Do not open a link to a page of your own site in a new tab.

## Example: Cards in a grid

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

## Native

On Apple use a `Link` in a `List` row with an `Image`, which opens Safari. On Android use a card that opens a custom tab.
