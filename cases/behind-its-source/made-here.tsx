'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Skeleton from '../../components/skeleton';
import { Center, Cluster, Stack } from '../../components/layout';

type Version = { line: string; shownFrom: string; newer: number; goal: string; steps: string[] };

// A real app reads these from the server. The document was written on Nov 12, 2026, and five messages
// have come into the thread since. Nobody edited it by hand, so 'Update' needs no confirm.
const firstVersion: Version = {
  line: 'Written from this thread on Nov 12, 2026. 5 messages are newer.',
  shownFrom: 'Nov 12, 2026',
  newer: 5,
  goal: 'Ship the new billing page to ten customers by Nov 30, 2026.',
  steps: ['Finish the invoice list.', 'Test with ten customers.', 'Write the help page.'],
};

// What is written when the person asks again: it has read the five newer messages. Today is Nov 16, 2026.
const nextVersion: Version = {
  line: 'Written from this thread on Nov 16, 2026.',
  shownFrom: 'Nov 16, 2026',
  newer: 0,
  goal: 'Ship the new billing page to every customer by Dec 4, 2026.',
  steps: ['Finish the invoice list.', 'Test with five customers.', 'Write the help page.', 'Email every account owner.'],
};

export default function BehindItsSourceMadeHere() {
  const [version, setVersion] = useState(firstVersion);
  // Which Button is working. Only one of the two runs at a time.
  const [working, setWorking] = useState<'update' | 'try-again' | null>(null);
  const [failed, setFailed] = useState(false);
  const failedOnce = useRef(false);
  const request = useRef<ReturnType<typeof setTimeout>>();
  const heading = useRef<HTMLHeadingElement>(null);
  // A focus move that waits for the next render, when its target is on the page.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Stops the request if the example goes away.
  useEffect(() => () => clearTimeout(request.current), []);

  // 'Update' and 'Try Again' both write the document again. Nothing updates without a press.
  function update(from: 'update' | 'try-again') {
    if (working) return;
    setWorking(from);
    // Stands in for the request to the server.
    request.current = setTimeout(() => {
      setWorking(null);
      // Stands in for a failure, once: the first request fails. The old text comes back, and 'Update' keeps focus.
      if (!failedOnce.current) {
        failedOnce.current = true;
        setFailed(true);
        return;
      }
      setFailed(false);
      setVersion(nextVersion);
      // The Button that was pressed is gone, so focus goes to the document's heading.
      focusNext.current = () => heading.current?.focus();
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading ref={heading} level={1} size="h5" tabIndex={-1}>Launch plan</Heading>
          <Cluster justify="between">
            {/* Where the document came from, when, and how far behind it is. A polite status, so a screen reader hears each change. */}
            <Paragraph id="behind-its-source-made-here-line" role="status" size="body2" tone="secondary" measure="none">
              {working ? 'Updating the document.' : version.line}
            </Paragraph>
            {/* 'Update' shows only while messages are newer. With nothing newer there is no Button: the line is the status. */}
            {version.newer > 0 && (
              <Button
                size="small"
                type="secondary"
                state={working === 'try-again' ? 'disabled' : 'enabled'}
                label="Update"
                loading={working === 'update'}
                onClickButton={() => update('update')}
              />
            )}
          </Cluster>
        </Stack>
        {/* A failed update keeps the old text and says how old it is. The line stays until an update works. */}
        {failed && (
          <Alert
            id="behind-its-source-made-here-alert"
            type="warning"
            variant="inline"
            autoDismiss={false}
            message={`Could not update. Showing the document from ${version.shownFrom}.`}
            action={
              <Button
                size="small"
                type="secondary"
                state={working === 'update' ? 'disabled' : 'enabled'}
                label="Try Again"
                loading={working === 'try-again'}
                onClickButton={() => update('try-again')}
              />
            }
          />
        )}
        {working ? (
          // The line above says what is happening, so the Skeleton needs no label of its own.
          <Skeleton variant="text" lines={5} />
        ) : (
          <Stack gap="medium">
            <Paragraph measure="none">{version.goal}</Paragraph>
            <Heading level={2} size="subtitle1">Steps</Heading>
            <List marker="number" items={version.steps} />
          </Stack>
        )}
      </Stack>
    </Center>
  );
}
