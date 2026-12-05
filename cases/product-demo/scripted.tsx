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
import SegmentedControl from '../../components/segmentedControl';
import StepList from '../../components/stepList';
import SourceCard from '../../components/sourceCard';
import useReducedMotion from '../../components/useReducedMotion';
import { Cluster, Grid, PageSection, Stack } from '../../components/layout';

const agentName = 'Acme Agent';

// A made-up thread. Every label in it is one the app has: the agent's marks, its steps and its source cards.
const request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'When does the new pricing page go live?' };
const repliedAt = new Date('2026-11-16T14:31:00Z');
const reply = 'The new pricing page goes live on Nov 20, 2026. Ben moved it two days to finish the plan table.';

const scenes = [
  { value: 'ask', label: 'Ask' },
  { value: 'work', label: 'Work' },
  { value: 'answer', label: 'Answer' },
];

// Long enough to read each scene.
const sceneTime = 6000;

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

export default function ProductDemoScripted() {
  // The scenes start when the page opens, unless the visitor asks for reduced motion. Then the demo waits for
  // 'Play' and shows the answer. Once the visitor plays, pauses or picks a scene, their choice stands.
  const reducedMotion = useReducedMotion();
  const [chosenPaused, setChosenPaused] = useState<boolean | null>(null);
  const [chosenScene, setChosenScene] = useState<string | null>(null);
  const paused = chosenPaused ?? reducedMotion;
  const scene = chosenScene ?? (paused ? 'answer' : 'ask');
  const setPaused = setChosenPaused;
  const timer = useRef<ReturnType<typeof setInterval>>();

  // Moves to the next scene while the demo plays, and stops when it is paused or leaves the page.
  useEffect(() => {
    if (paused) return undefined;
    timer.current = setInterval(() => {
      setChosenScene(scenes[(scenes.findIndex((x) => x.value === scene) + 1) % scenes.length].value);
    }, sceneTime);
    return () => clearInterval(timer.current);
  }, [paused, scene]);

  const at = scenes.findIndex((x) => x.value === scene);

  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-demo-scripted" name="Ask the agent in the thread" statement="Acme Agent reads the thread and the docs, then answers with its sources." />
        {/* No live region: a screen reader is not read each scene as it changes. */}
        <Surface padding="medium">
          <Stack gap="large">
            {/* Play or Pause comes first, so a keyboard reaches it before anything moves. It is one Button whose label
                says what pressing it does, so focus stays on it when the label changes. Picking a scene pauses too. */}
            <Cluster justify="between">
              <Cluster gap="xlarge">
                <Button
                  size="small"
                  type="secondary"
                  state="enabled"
                  label={paused ? 'Play' : 'Pause'}
                  onClickButton={() => setPaused(!paused)}
                />
                <SegmentedControl
                  size="small"
                  width="fit"
                  aria-label="Scene"
                  options={scenes}
                  value={scene}
                  onChange={(value) => {
                    setPaused(true);
                    setChosenScene(value);
                  }}
                />
              </Cluster>
              <Tag variant="textOnly" size="small" label="Example" />
            </Cluster>
            <Stack gap="small">
              <Message
                aria-label={request.from}
                avatar={<UserImage userHandle={request.from} decorative />}
                name={request.from}
                meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
              >
                <Paragraph measure="none">{request.text}</Paragraph>
              </Message>
              {at >= 1 && (
                <Message
                  aria-label={`${agentName}, agent`}
                  avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
                  name={agentName}
                  meta={agentMeta(repliedAt)}
                  footer={
                    at === 2 ? (
                      // Plain cards: a demo on the site opens nothing.
                      <Grid columns={2} gap="medium">
                        <SourceCard icon={BookOpen} title="Launch plan" meta="Docs · Nov 14, 2026" />
                        <SourceCard icon={MessageSquare} title="Pricing page date" meta="#launch · Nov 15, 2026" />
                      </Grid>
                    ) : undefined
                  }
                >
                  {at === 2 ? (
                    <Paragraph measure="none">{reply}</Paragraph>
                  ) : (
                    <Stack gap="medium">
                      <Paragraph size="caption" tone="secondary" measure="none">Working for 4 seconds</Paragraph>
                      <StepList
                        aria-label="Acme Agent's steps"
                        steps={[
                          { label: 'Read the thread in #launch', status: 'done' },
                          { label: 'Read the launch plan', status: 'running' },
                        ]}
                      />
                    </Stack>
                  )}
                </Message>
              )}
            </Stack>
          </Stack>
        </Surface>
      </PageSection>
    </PageShell>
  );
}
