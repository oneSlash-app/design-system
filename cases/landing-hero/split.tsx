'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Button from '../../components/button';
import Paragraph from '../../components/paragraph';
import Figure from '../../components/figure';
import Image from '../../components/image';
import { Cluster, Grid, Stack } from '../../components/layout';

// A stand-in for a picture of the product. A real page passes a screenshot.
const appPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23eef2f6'/%3E%3Crect width='170' height='480' fill='%23dfe7ef'/%3E%3Crect x='20' y='28' width='90' height='12' rx='6' fill='%23aab8c6'/%3E%3Crect x='20' y='72' width='120' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='100' width='100' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='128' width='110' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='200' y='28' width='180' height='14' rx='7' fill='%23aab8c6'/%3E%3Crect x='200' y='80' width='300' height='44' rx='10' fill='%23ffffff'/%3E%3Crect x='260' y='148' width='340' height='44' rx='10' fill='%232f6b4f'/%3E%3Crect x='200' y='216' width='260' height='44' rx='10' fill='%23ffffff'/%3E%3Crect x='200' y='400' width='400' height='40' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";

export default function LandingHeroSplit() {
  return (
    <PageShell wide>
      {/* Two columns from md. On a phone the words come first and the picture sits under them. */}
      <Grid columns={2} gap="giant">
        <Stack gap="xxlarge">
          <PageHeader
            level={1}
            eyebrow="Team workspace with an AI agent"
            title="A shared workspace for your team and its agent"
            lede="Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer."
          />
          <Stack gap="medium">
            <Cluster>
              <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
              <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
            </Cluster>
            <Paragraph tone="secondary" size="body2" measure="none">Free for up to 3 members.</Paragraph>
          </Stack>
        </Stack>
        <Figure crop={4 / 3}>
          <Image src={appPicture} alt="The Acme workspace: a list of channels on the left and a conversation with the agent on the right" width={640} height={480} />
        </Figure>
      </Grid>
    </PageShell>
  );
}
