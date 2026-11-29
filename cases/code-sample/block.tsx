'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Paragraph from '../../components/paragraph';
import CodeBlock from '../../components/codeBlock';
import { PageSection, Stack } from '../../components/layout';

// Made-up code for a made-up client. A real page shows code that runs.
const code = `const acme = createClient({ workspace: 'design' });

const answer = await acme.agent.ask({
  channel: 'launch-plan',
  question: 'What is left before the launch?',
});

console.log(answer.text, answer.sources);`;

export default function CodeSampleBlock() {
  return (
    <PageShell>
      <PageSection gap="xlarge">
        <SectionIntro id="code-sample-block-intro" name="Ask the agent" statement="Make a client, then ask a question in a channel.">
          <Paragraph tone="secondary">The answer comes back with the notes and messages it used.</Paragraph>
        </SectionIntro>
        <Stack gap="medium">
          {/* The label names the block, its scroll region and its Copy Button. A long line scrolls inside the block, never the page. */}
          <CodeBlock id="code-sample-block" label="ask.ts" language="TypeScript" code={code} />
        </Stack>
      </PageSection>
    </PageShell>
  );
}
