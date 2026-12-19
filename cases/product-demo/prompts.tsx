'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Bot, MessageSquare } from 'lucide-react';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Surface from '../../components/surface';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import StepList from '../../components/stepList';
import SourceCard from '../../components/sourceCard';
import useReducedMotion from '../../components/useReducedMotion';
import { Cluster, Grid, PageSection, Stack } from '../../components/layout';

const agentName = 'Acme Agent';
const askedAt = new Date('2026-11-16T14:30:00Z');
const repliedAt = new Date('2026-11-16T14:31:00Z');

// A made-up workspace. Each question is at most 28 characters, so its Button is not cut on a phone.
// Each reply is at most 220 characters, so it is typed out within 5 seconds and needs no 'Pause'.
export const prompts = [
  {
    question: 'When does pricing go live?',
    step: 'Read the launch plan',
    reply: 'The new pricing page goes live on Nov 20, 2026. Ben moved it two days to finish the plan table.',
    sources: [
      { icon: BookOpen, title: 'Launch plan', meta: 'Docs · Nov 14, 2026' },
      { icon: MessageSquare, title: 'Pricing page date', meta: '#launch · Nov 15, 2026' },
    ],
  },
  {
    question: 'Who owns the launch email?',
    step: 'Read the task list',
    reply: 'Mia Chen owns the launch email. She sends the draft to Dana on Nov 18, and it goes out with the pricing page.',
    sources: [
      { icon: BookOpen, title: 'Launch tasks', meta: 'Docs · Nov 12, 2026' },
      { icon: MessageSquare, title: 'Email draft', meta: '#launch · Nov 16, 2026' },
    ],
  },
  {
    question: 'What changed in the plans?',
    step: 'Compare the plan tables',
    reply: 'Pro goes from $12 to $15 a member each month. A new Team plan adds shared folders and a monthly report. Free stays the same.',
    sources: [
      { icon: BookOpen, title: 'Plans for 2027', meta: 'Docs · Nov 10, 2026' },
      { icon: MessageSquare, title: 'Plan table review', meta: '#pricing · Nov 13, 2026' },
    ],
  },
];

// oneSlash's timings: thinking, then a tool step, then the reply typed out.
const thinkingAt = 700;
const toolAt = 1700;
const replyAt = 2600;
const typeEvery = 18;
const typeChars = 2;

type Phase = 'asked' | 'thinking' | 'tool' | 'typing' | 'done';

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={at} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function ProductDemoPrompts() {
  // The first answer shows whole. Nothing plays until the visitor presses a question.
  // With reduced motion a pressed question's answer shows whole at once.
  const reducedMotion = useReducedMotion();
  const [at, setAt] = useState(0);
  const [phase, setPhase] = useState<Phase>('done');
  const [typed, setTyped] = useState(prompts[0].reply.length);
  const steps = useRef<ReturnType<typeof setTimeout>[]>([]);
  const typing = useRef<ReturnType<typeof setInterval>>();

  function stopTimers() {
    steps.current.forEach(clearTimeout);
    steps.current = [];
    clearInterval(typing.current);
  }

  // Stop the timers when the demo leaves the page.
  useEffect(() => stopTimers, []);

  // A press while an answer plays stops it and starts the new one.
  function ask(i: number) {
    stopTimers();
    const { reply } = prompts[i];
    setAt(i);
    if (reducedMotion) {
      setPhase('done');
      setTyped(reply.length);
      return;
    }
    setPhase('asked');
    setTyped(0);
    const later = (ms: number, run: () => void) => steps.current.push(setTimeout(run, ms));
    later(thinkingAt, () => setPhase('thinking'));
    later(toolAt, () => setPhase('tool'));
    later(replyAt, () => {
      setPhase('typing');
      let count = 0;
      typing.current = setInterval(() => {
        count = Math.min(count + typeChars, reply.length);
        setTyped(count);
        if (count === reply.length) {
          clearInterval(typing.current);
          setPhase('done');
        }
      }, typeEvery);
    });
  }

  const prompt = prompts[at];
  const replying = phase === 'typing' || phase === 'done';

  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-demo-prompts" name="Ask the agent in the thread" statement="Pick a question and see how Acme Agent answers it, with its sources." />
        <Stack gap="large">
          <Cluster justify="between">
            <Cluster>
              {prompts.map((p, i) => (
                <Button key={p.question} size="large" type="tertiary" state="enabled" decoIcon={MessageSquare} label={p.question} onClickButton={() => ask(i)} />
              ))}
            </Cluster>
            <Tag variant="textOnly" size="small" label="Example" />
          </Cluster>
          {/* No live region: a screen reader is not read each step as it changes. There is no field to type in. */}
          <Surface padding="medium">
            <Stack gap="small">
              <Message
                aria-label="Dana Lee"
                avatar={<UserImage userHandle="Dana Lee" decorative />}
                name="Dana Lee"
                meta={<TimeStamp createdAt={askedAt} dateFormat="absolute" data="time" />}
              >
                <Paragraph measure="none">{prompt.question}</Paragraph>
              </Message>
              {phase !== 'asked' && (
                <Message
                  aria-label={`${agentName}, agent`}
                  avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
                  name={agentName}
                  meta={agentMeta(repliedAt)}
                  footer={
                    phase === 'done' ? (
                      // Plain cards: a demo on the site opens nothing.
                      <Grid columns={2} gap="medium">
                        {prompt.sources.map((s) => (
                          <SourceCard key={s.title} icon={s.icon} title={s.title} meta={s.meta} />
                        ))}
                      </Grid>
                    ) : undefined
                  }
                >
                  {phase === 'thinking' ? (
                    <Paragraph size="caption" tone="secondary" measure="none">Thinking</Paragraph>
                  ) : (
                    <Stack gap="medium">
                      <StepList aria-label="Acme Agent's steps" steps={[{ label: prompt.step, status: replying ? 'done' : 'running' }]} />
                      {replying && <Paragraph measure="none">{prompt.reply.slice(0, typed)}</Paragraph>}
                    </Stack>
                  )}
                </Message>
              )}
            </Stack>
          </Surface>
        </Stack>
      </PageSection>
    </PageShell>
  );
}
