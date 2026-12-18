'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import PlanGrid from '../../components/planGrid';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { formatMoney } from '../../components/formatNumber';
import { PageSection, Stack } from '../../components/layout';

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
