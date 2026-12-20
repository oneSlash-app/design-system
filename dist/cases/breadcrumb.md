# Breadcrumb

A page on a site sits under other pages, and the person needs to see where it is and go back up.

For: a marketing site, an app

## Do

- Put `Breadcrumb` above the `PageHeader`, from the top level down to this page.
- Name each level by its page's title: 'Docs', 'Components', 'Code Block'.
- Put the current page last. It is not a link, and it is marked as the current page.
- Link every other level to its page.
- Use a tertiary `Button` with `decoIcon="ChevronLeft"` and `href` for a page one level down, named for the index: 'Back to Blog'.
- Let a long trail wrap on a phone. Never cut a level short.

## Don't

- Do not put a breadcrumb in an app page. Follow the case 'Page header with actions': Back goes one step up.
- Do not repeat the page's title as a link in the trail. The last level is the page itself, as text.
- Do not show more than four levels. A trail that long says the site has too many levels.
- Do not name a level by its address or a code, such as 'docs' or 'cmp-12'.
- Do not use a breadcrumb for a page two levels deep. One link back to its index is enough.

## Option: A linked trail above the title

Use when: The page is three or more levels deep, such as a page in a docs site or a help center.

Uses: `Breadcrumb`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Breadcrumb from 'oneslash-design-system/components/breadcrumb';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

// Each level is named by its page's title. The last is this page, so it is not a link.
const trail = [
  { label: 'Docs', href: '/docs' },
  { label: 'Components', href: '/docs/components' },
  { label: 'Code Block' },
];

export default function BreadcrumbTrail() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="large">
          <Breadcrumb items={trail} />
          <PageHeader level={1} title="Code Block" lede="Shows code in a mono face, with a Copy Button and an optional file name." />
        </Stack>
        <PageSection>
          <SectionIntro id="breadcrumb-use" name="When to use it">
            <Paragraph>Use it for a command or a file a person will copy. For a word of code inside a sentence, use inline code.</Paragraph>
          </SectionIntro>
        </PageSection>
      </Stack>
    </PageShell>
  );
}
```

## Option: One link back to the index

Use when: The page is two levels deep, one under its index, such as a post under the blog.

Uses: `Button`, `Cluster`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import { ChevronLeft } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Button from 'oneslash-design-system/components/button';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

export default function BreadcrumbBackLink() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="large">
          {/* One level up: a link named for the index it goes to */}
          <Cluster>
            <Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Blog" href="/blog" />
          </Cluster>
          <PageHeader
            level={1}
            title="How task threads work"
            lede="One piece of work and all of its talk, in one thread."
            facts={[{ label: 'Published', value: 'Nov 12, 2026' }]}
          />
        </Stack>
        <Stack gap="large">
          <Paragraph>A task thread holds the messages, the files and the decisions for one piece of work. Anyone who opens the task sees all of it.</Paragraph>
          <Paragraph>When the work is done, the thread stays, so the reasons stay with it.</Paragraph>
        </Stack>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple the navigation stack and its back button do this job. On Android use the top app bar with Up.
