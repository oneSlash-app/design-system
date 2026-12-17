'use client';
import PageShell from '../../components/pageShell';
import SiteSection from '../../components/siteSection';
import Closing from '../../components/closing';
import Button from '../../components/button';

export default function PageEndCentered() {
  return (
    <PageShell>
      {/* The last block of the page: short words and the same actions as the header and the hero, over a soft glow. */}
      <SiteSection glow="soft">
        <Closing
          layout="centered"
          title="Bring your team and its agent together"
          lead="Start on Free with 3 members, and add people when you need them."
          actions={
            <>
              <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
              <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
            </>
          }
          note="No card needed."
        />
      </SiteSection>
    </PageShell>
  );
}
