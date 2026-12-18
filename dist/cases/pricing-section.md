# Pricing section

A visitor to the public site compares the plans and signs up for one.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'.
- Show the same plans as the case 'Plan picker', word for word: the names, the prices and what each includes. A price comes from `formatMoney`, as the rule 'A number shows its unit and never shows 0 for unknown' says.
- For `cards`, make each plan a `Surface` with its name as a level 3 heading, its price, a `List` of what it includes and one `Button` with `fullWidth`. Put them in `Grid columns={3}`, which stacks them on a phone. Give each `Surface` `padding="small"`, so the longest label stays inside its Button from md.
- For `columns`, use `PlanGrid layout="columns"`. Give each plan its amount in `price` and what it covers, such as 'per member per month', in `period`, so the amount is set large. Give `highlight` to the plan with the primary Button, and to no other.
- Name each Button for the plan: 'Sign Up for Free', 'Sign Up for Pro', 'Sign Up for Business'. Give it an `href` to the sign-up page with the plan in the address, so it works as a link.
- Make the Button of the plan most visitors start on primary, and the others secondary. A visitor has no current plan, so no card carries 'Current plan'.
- Put the section's name in `SectionIntro`, so the section has a level 2 heading and a link of its own.
- Put one line under the cards that says what the prices are in and who pays: 'Prices in USD. Pro and Business bill each member monthly.'
- Add a `SegmentedControl` for monthly and yearly as the case 'Range switch' says once a plan bills by the year. Leave it out while every plan bills monthly.
- Use the same plan names, prices and limits on the site and in the app, as the rule 'A site promises only what the app does, in the app's words' says.
- Send a paid plan's Button to sign-up with that plan, as the case 'Sign-up from the site' says.

## Don't

- Do not name a Button 'Get Started', 'Choose' or 'Select'. Name the plan it signs up for.
- Do not open the sign-up page in a new tab.
- Do not give two plans a primary Button.
- Do not change a price or a limit here without changing it in the cases 'Plan picker', 'Plan comparison', 'Comparison with another product' and 'Sign-up from the site' too. A visitor sees one set of plans.
- Do not make a card clickable as a whole. Its Button is the one control.
- Do not write a different price or limit in `columns`. It shows the same plans as `cards`, with the amount set apart from what it covers.

## Option: Plan cards side by side

Use when: The plans a visitor can sign up for are shown on the public site, two or three at once. They differ mostly in what each includes. Pick `columns` when the price is what a visitor compares first.

Uses: `Button`, `Grid`, `Heading`, `List`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `Surface`, `formatMoney`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Button from 'oneslash-design-system/components/button';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

// The same plans as the case 'Plan picker': names, prices and what each includes. A real site reads them from one place.
const plans = [
  { id: 'free', name: 'Free', price: `${formatMoney(0)} per month`, includes: ['3 members', '50 AI agent responses a month', '1 GB of storage'] },
  { id: 'pro', name: 'Pro', price: `${formatMoney(8)} per member per month`, includes: ['Unlimited members', '1,000 AI agent responses a month', '50 GB of storage', 'Export to PDF'] },
  { id: 'business', name: 'Business', price: `${formatMoney(16)} per member per month`, includes: ['Unlimited members', '10,000 AI agent responses a month', '500 GB of storage', 'Export to PDF', 'Priority support'] },
];

export default function PricingSectionCards() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="pricing" name="Pricing" statement="Pick the plan that fits your team." />
        <Stack gap="medium">
          {/* Three across from md, stacked on a phone. A visitor has no current plan, so each plan asks to sign up. */}
          {/* The small padding leaves room for the longest label, 'Sign Up for Business', inside its Button at md. */}
          <Grid columns={3}>
            {plans.map((p) => (
              <Surface key={p.id} padding="small">
                <Stack gap="large">
                  <Stack gap="small">
                    <Heading level={3} size="h6">{p.name}</Heading>
                    <Paragraph tone="secondary" size="body2" measure="none">{p.price}</Paragraph>
                  </Stack>
                  <List items={p.includes} size="body2" marker="dot" />
                  {/* The one primary Button is the plan to start with. Each is a link, so it works without a script. */}
                  <Button
                    size="medium"
                    type={p.id === 'pro' ? 'primary' : 'secondary'}
                    state="enabled"
                    label={`Sign Up for ${p.name}`}
                    href={`https://acme.example/sign-up?plan=${p.id}`}
                    fullWidth
                  />
                </Stack>
              </Surface>
            ))}
          </Grid>
          <Paragraph tone="secondary" size="body2" measure="none">Prices in USD. Pro and Business bill each member monthly.</Paragraph>
        </Stack>
      </PageSection>
    </PageShell>
  );
}
```

## Option: Open columns with a large price

Use when: The price is what a visitor compares first, and the page has room to set it large. Pick `cards` when the plans differ mostly in what they include.

Uses: `Button`, `PageSection`, `PageShell`, `Paragraph`, `PlanGrid`, `SectionIntro`, `Stack`, `formatMoney`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import PlanGrid from 'oneslash-design-system/components/planGrid';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

// The same plans as the option 'cards' and the case 'Plan picker': names, prices and what each includes.
// The price is split from what it covers, so the amount can be set large. A real site reads them from one place.
const plans = [
  { id: 'free', name: 'Free', price: formatMoney(0), period: 'per month', includes: ['3 members', '50 AI agent responses a month', '1 GB of storage'] },
  { id: 'pro', name: 'Pro', price: formatMoney(8), period: 'per member per month', includes: ['Unlimited members', '1,000 AI agent responses a month', '50 GB of storage', 'Export to PDF'] },
  { id: 'business', name: 'Business', price: formatMoney(16), period: 'per member per month', includes: ['Unlimited members', '10,000 AI agent responses a month', '500 GB of storage', 'Export to PDF', 'Priority support'] },
];

export default function PricingSectionColumns() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="pricing-columns" name="Pricing" statement="Pick the plan that fits your team." />
        <Stack gap="medium">
          {/* Open columns with a rule on top, three across from md and stacked on a phone. Pro, the plan most visitors start on,
              has the rule in the primary color and the one primary Button. Each Button is a link, so it works without a script. */}
          <PlanGrid
            layout="columns"
            plans={plans.map((p) => ({
              id: p.id,
              name: p.name,
              price: p.price,
              period: p.period,
              features: p.includes,
              highlight: p.id === 'pro',
              action: (
                <Button
                  size="medium"
                  type={p.id === 'pro' ? 'primary' : 'secondary'}
                  state="enabled"
                  label={`Sign Up for ${p.name}`}
                  href={`https://acme.example/sign-up?plan=${p.id}`}
                  fullWidth
                />
              ),
            }))}
          />
          <Paragraph tone="secondary" size="body2" measure="none">Prices in USD. Pro and Business bill each member monthly.</Paragraph>
        </Stack>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple an app has no pricing section. The plans are in the app as a `List` with the system purchase sheet, as the case 'Plan picker' says.
