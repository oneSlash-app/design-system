'use client';
import PageShell from '../../components/pageShell';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import Hero from '../../components/hero';
import Button from '../../components/button';
import Paragraph from '../../components/paragraph';
import { Cluster } from '../../components/layout';

export default function LandingHeroWindow() {
  return (
    <>
      <SiteHeader brand={{ href: '#top', name: 'Acme' }} links={[{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '#pricing' }]} surface="glass" mainId="window-main" />
      <PageShell fluid id="window-main" tabIndex={-1}>
        {/* A window hero sits in a section with spacing="none": the hero sets its own height, and the panel keeps its 8px inset. */}
        <SiteSection frame="panel" glow="soft" underHeader spacing="none">
          <Hero
            layout="left"
            height="window"
            titleSize="display"
            titleMotion="rise"
            pill={{ label: 'New: task threads', href: '#task-threads' }}
            title={['Your team and', 'its agent, together']}
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
            foot={
              <Cluster>
                <Paragraph tone="secondary" size="body2" measure="none">Made by Dana Lee and the Acme team</Paragraph>
                <Button size="medium" type="tertiary" state="enabled" label="Scroll to features" href="#features" />
              </Cluster>
            }
          />
        </SiteSection>
        <SiteSection aria-labelledby="window-more">
          <Paragraph id="window-more" tone="secondary" measure="lede">Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer.</Paragraph>
        </SiteSection>
      </PageShell>
    </>
  );
}
