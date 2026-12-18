'use client';
import PageShell from '../../components/pageShell';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import SiteFooter from '../../components/siteFooter';
import Hero from '../../components/hero';
import SectionIntro from '../../components/sectionIntro';
import MediaRow, { MediaRows } from '../../components/mediaRow';
import LinkCard from '../../components/linkCard';
import Button from '../../components/button';
import Figure from '../../components/figure';
import Image from '../../components/image';
import { Grid, Stack } from '../../components/layout';

// The kit's logo, drawn large over the title. It decorates, so it passes alt="". A real site passes its own mark.
const mark =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%232f6b4f'/%3E%3Cpath d='M40 16 24 48' stroke='%23ffffff' stroke-width='6' stroke-linecap='round'/%3E%3C/svg%3E";

// Stand-ins for a picture of each idea. A real site passes its own pictures.
const picture = (shapes: string, fill: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23${fill}'/%3E${shapes}%3C/svg%3E`;
const box = (x: number, y: number, w: number, h: number, fill: string) =>
  `%3Crect x='${x}' y='${y}' width='${w}' height='${h}' rx='12' fill='%23${fill}'/%3E`;

// Three ideas the kit is built on. Each row ends with one check line that says what the idea gives you.
const ideas = [
  {
    title: 'Start from a part',
    body: 'Every screen is made from the same small set of parts. A new screen starts from a part that already works.',
    proof: 'A new screen in an afternoon',
    src: picture(box(80, 80, 200, 140, 'ffffff') + box(360, 80, 200, 140, 'ffffff') + box(80, 260, 480, 140, '2f6b4f'), 'e6efe9'),
    alt: 'Three parts placed side by side on a page',
  },
  {
    title: 'Say it in plain words',
    body: 'Labels say what happens, in short words. A person reads them once and knows what to do.',
    proof: 'Fewer questions to support',
    src: picture(box(120, 120, 400, 48, 'ffffff') + box(120, 200, 300, 24, 'aab8c6') + box(120, 300, 160, 56, '2f6b4f'), 'eef2f6'),
    alt: 'A short label over a line of help and one button',
  },
  {
    title: 'One set of colors',
    body: 'Each color has a name, not a value. Pick light or dark, and every part follows.',
    proof: 'One change, every screen',
    src: picture(box(60, 80, 250, 320, 'ffffff') + box(330, 80, 250, 320, '1f2a33'), 'efe9df'),
    alt: 'The same card in a light theme and a dark theme',
  },
];

// The places in the docs, each with a line that says what is there
const places = [
  { id: 'start', title: 'Get started', line: 'Install the kit and build a screen.' },
  { id: 'parts', title: 'Parts', line: 'Every part, with its props and an example.' },
  { id: 'cases', title: 'Cases', line: 'What to build for a common job, and why.' },
  { id: 'tokens', title: 'Colors and type', line: 'The names to use for color, size and space.' },
  { id: 'motion', title: 'Motion', line: 'How things move, and how to turn it off.' },
  { id: 'changes', title: 'Release notes', line: 'What changed in each version.' },
];

const links = [
  { label: 'Release Notes', href: '#changes' },
  { label: 'Contact', href: '#contact' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'GitHub', href: 'https://github.com/acme/acme-kit', external: true },
];

export default function ContentHomePageDocs() {
  return (
    <>
      {/* A glass bar: the page blurs behind it as it scrolls. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme Kit' }}
        links={[{ label: 'Get Started', href: '#start' }, { label: 'Parts', href: '#parts' }, { label: 'Cases', href: '#cases' }]}
        surface="glass"
        mainId="docs-main"
      />
      <PageShell sections id="docs-main" tabIndex={-1}>
        {/* The hero fills the window. The large mark sits over the title. */}
        <SiteSection spacing="none">
          <Hero
            height="window"
            mark={<Image src={mark} alt="" width={128} height={128} />}
            title="Acme Kit"
            lede="The parts, colors and rules every Acme app is built from."
            actions={
              <>
                <Button size="large" type="primary" state="enabled" label="Get Started" href="#start" />
                <Button size="large" type="secondary" state="enabled" label="Browse Parts" href="#parts" />
              </>
            }
          />
        </SiteSection>
        <SiteSection>
          <Stack gap="giant">
            <SectionIntro id="docs-ideas" name="How it works" statement={['Built on', 'three ideas.']} />
            {/* The picture switches sides each row. On a phone the words come first, then the picture. */}
            <MediaRows alternate>
              {ideas.map((idea) => (
                <MediaRow
                  key={idea.title}
                  title={idea.title}
                  body={idea.body}
                  proof={idea.proof}
                  media={
                    <Figure crop={4 / 3}>
                      <Image src={idea.src} alt={idea.alt} width={640} height={480} />
                    </Figure>
                  }
                />
              ))}
            </MediaRows>
          </Stack>
        </SiteSection>
        <SiteSection>
          <Stack gap="xxlarge">
            <SectionIntro id="docs-places" name="In the docs" statement={['Find the page', 'you need.']} />
            {/* Three across from md, one on a phone. Every card is one link. */}
            <Grid columns={3}>
              {places.map((p) => (
                <LinkCard key={p.id} href={`#${p.id}`} title={p.title} description={p.line} />
              ))}
            </Grid>
          </Stack>
        </SiteSection>
      </PageShell>
      {/* One row of links, then the legal line. */}
      <SiteFooter brand={{ href: '#top', name: 'Acme Kit' }} links={links} legal="© 2026 Acme. Released under the MIT License." />
    </>
  );
}
