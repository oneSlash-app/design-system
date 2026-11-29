# Code sample

A page shows code that a person reads, or copies to run.

## Do

- For `block`, use `CodeBlock` with a `label` that names what the code is, such as 'ask.ts' or 'Install command'. The label names the block, its scroll region and its Copy Button.
- Pass `language` as words for the reader ('TypeScript'). It does not color the code.
- Write the `code` as it will be copied, with its line breaks. Keep a block to about twenty lines; split a longer one under headings.
- Let a long line scroll inside the block. The block is a region that a keyboard can focus and scroll with the arrow keys; the page never scrolls sideways.
- Use `wrap` only for a short block whose lines are prose-like, such as a prompt, because a wrapped block still takes a Tab stop.
- For `command`, use `CopyField` with `mono` and the `label` 'Install command'. A person sees the whole line and copies it with one Button.
- Say 'Copied' only after the clipboard took the text. `CodeBlock` and `CopyField` do this, and show a line to copy by hand when the browser refuses.
- When a task has steps that each have code, make each step a `NumberedRow` with its title and put a `CodeBlock` or a `CopyField` under it, so the order is clear and every command copies on its own.

## Don't

- Do not put code in a `Paragraph` or a bare `pre`. It has no name, no Copy Button and no scroll region.
- Do not put a prompt `$` before a command people copy. It is pasted too.
- Do not use `CodeBlock` for one line. Use `CopyField`.
- Do not set the label to a sentence. Name the thing, as a file name or a task does.
- Do not show a screenshot of code. It cannot be copied, searched or read aloud.

## Option: A block of code

Use when: Several lines that a person reads or copies.

Uses: `CodeBlock`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Paragraph from 'oneslash-design-system/components/paragraph';
import CodeBlock from 'oneslash-design-system/components/codeBlock';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: A command to paste

Use when: One line to paste in a terminal.

Uses: `CopyField`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Paragraph from 'oneslash-design-system/components/paragraph';
import CopyField from 'oneslash-design-system/components/copyField';
import { PageSection } from 'oneslash-design-system/components/layout';

export default function CodeSampleCommand() {
  return (
    <PageShell>
      <PageSection gap="xlarge">
        <SectionIntro id="code-sample-command-intro" name="Install" statement="Add the client to your project.">
          <Paragraph tone="secondary">Run this in the folder of your project.</Paragraph>
        </SectionIntro>
        {/* One line to paste. The field shows it whole, the Button copies it, and 'Copied' shows only once the clipboard took it. */}
        <CopyField id="code-sample-command" label="Install command" value="npm install acme-sdk" mono />
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple show code in a `Text` with a monospaced font in a horizontal `ScrollView`, and a `Button` that sets the pasteboard. On Android use a text block with a monospace font that scrolls sideways, and a button that copies.
