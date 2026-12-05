'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Figure from '../../components/figure';
import Image from '../../components/image';
import { PageSection } from '../../components/layout';

// A stand-in for a screenshot of the app: a thread with a question, the agent's reply and two source cards.
// A real page passes a screenshot of the app as it is today, with made-up people and work in it.
const threadPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 400'%3E%3Crect width='640' height='400' fill='%23eef2f6'/%3E%3Crect width='150' height='400' fill='%23dfe7ef'/%3E%3Crect x='20' y='28' width='80' height='12' rx='6' fill='%23aab8c6'/%3E%3Crect x='20' y='68' width='100' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='94' width='90' height='10' rx='5' fill='%23c2cfdb'/%3E%3Ccircle cx='190' cy='52' r='12' fill='%23aab8c6'/%3E%3Crect x='212' y='44' width='120' height='10' rx='5' fill='%23aab8c6'/%3E%3Crect x='212' y='64' width='300' height='10' rx='5' fill='%23c2cfdb'/%3E%3Ccircle cx='190' cy='132' r='12' fill='%232f6b4f'/%3E%3Crect x='212' y='124' width='100' height='10' rx='5' fill='%232f6b4f'/%3E%3Crect x='212' y='144' width='360' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='212' y='164' width='280' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='212' y='192' width='170' height='48' rx='10' fill='%23ffffff'/%3E%3Crect x='392' y='192' width='170' height='48' rx='10' fill='%23ffffff'/%3E%3Crect x='170' y='336' width='440' height='40' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";

export default function ProductDemoStill() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-demo-still" name="Ask the agent in the thread" statement="Acme Agent reads the thread and the docs, then answers with its sources." />
        {/* The caption says what the picture shows and that it is an example. The alt says it for a screen reader. */}
        <Figure crop={16 / 10} caption="Example: Dana asks when the pricing page goes live, and Acme Agent answers with two sources. The names are made up.">
          <Image
            src={threadPicture}
            alt="A thread in Acme. Dana Lee asks when the new pricing page goes live. Acme Agent answers Nov 20, 2026, and links the launch plan and a message in the launch channel."
            width={640}
            height={400}
          />
        </Figure>
      </PageSection>
    </PageShell>
  );
}
