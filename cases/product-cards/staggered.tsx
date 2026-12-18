'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Card from '../../components/card';
import Image from '../../components/image';
import Tag from '../../components/tag';
import { Grid, PageSection } from '../../components/layout';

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
