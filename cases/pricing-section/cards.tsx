'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Button from '../../components/button';
import { formatMoney } from '../../components/formatNumber';
import { Grid, PageSection, Stack } from '../../components/layout';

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
