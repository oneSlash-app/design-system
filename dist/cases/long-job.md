# Long job and its result

A person starts a job that works through many items and takes more than a few seconds, such as an import of files. It runs, then says what worked and what did not.

For: an app

## Do

- Show a `Modal` with `size="small"` when the person is likely to wait: the phase in words, a `Progress` and a count line, '3 of 12 files'. Give the phase line `role="status"`: 'Reading the folder.', then 'Importing files.' A screen reader hears each phase and the result, not each file.
- Let the person close the Modal at any time, with 'Close', Escape or a click outside. Closing does not stop the job. The line on the page takes over.
- Show an info `Alert` on the page while the job runs with no Modal: 'Importing 3 of 12 files. You can keep working.' Make it `variant="inline"` with `autoDismiss={false}` and no close button.
- Give 'Stop Import' its own Button, in the Modal and on the line. Confirm it as the rule 'A confirm says exactly what will happen' says, and say what is kept.
- Keep the job running while that confirm is open. If the job ends first, close the confirm and show the result. Focus goes to 'Done'.
- Keep the Button that started the job `loading` with its own label while the job runs. Focus goes back to it when the Modal closes, as `Modal` does.
- Show the result where the progress was, in the Modal or in the line: 'Imported 10 of 12 files.', then each file that failed, then 'Try Failed Again' and 'Done'.
- Give each failed file a reason the person can act on: 'Launch video.mov: The file is larger than 25 MB.'
- Show no success line when every file failed. Say 'None of the 3 files could be imported.' and list them.
- Run only the failed files on 'Try Failed Again', and count only those: '1 of 2 files'. The result still counts them all: 'Imported 11 of 12 files.'
- Say '1 file failed again:' over the files a second try did not fix. It tells a second try from the first result.
- Say after a stop what was and was not imported: 'Import stopped. Imported 5 of 12 files. 7 files were not started.'
- Move focus to 'Done' when the result takes the place of the Button that had focus. After 'Try Failed Again', focus goes to 'Close' in the Modal, or to 'Stop Import' on the line. After 'Done', it goes back to the Button that started the job. Leave focus alone when the job ends in the line while the person works elsewhere, and say the result in a hidden `role="status"` part.
- Follow the rule 'Motion stops for a reader who asks, and anything that starts by itself can be paused'. Under reduced motion the bar steps to its new value, and the spinner on a Button keeps turning.

## Don't

- Do not put the count of the job in a Button label, such as 'Importing… 3/12'. The case 'Import checklist' says the same.
- Do not lock the Modal while the job runs.
- Do not stop the job when the Modal closes.
- Do not show a result with failed files only in a toast. A toast closes before the person can read which files failed. The toast of the rule 'Success shows where the person is looking' is for a job whose Modal and line are both gone.
- Do not show a success line when nothing was imported.
- Do not say only that some files failed. Name each file and its reason.
- Do not run every file again on 'Try Failed Again'.
- Do not take focus from a person who is working elsewhere when the job ends.

## Option: Progress in a Modal

Use when: The person started it and is likely to wait.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `List`, `Modal`, `Paragraph`, `Progress`, `Stack`, `Surface`, `VisuallyHidden`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import Modal from 'oneslash-design-system/components/modal';
import Progress from 'oneslash-design-system/components/progress';
import Surface from 'oneslash-design-system/components/surface';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
// `failsFor` is how many tries of the file fail: 0 imports at once, 1 needs one 'Try Failed Again'.
type File = { name: string; failsFor: number; reason: string };
type Folder = { id: string; name: string; files: File[] };
type Job = {
  folder: Folder;
  phase: 'reading' | 'importing' | 'done';
  // 1 for the first run. Each 'Try Failed Again' adds one.
  attempt: number;
  // The files of this run: all of them, or only the ones that failed.
  run: File[];
  // How many files of this run are finished.
  at: number;
  // How many files are imported, over every run.
  imported: number;
  failed: File[];
  stopped: boolean;
  // How many files a stop left untouched.
  left: number;
};

const fine = (name: string): File => ({ name, failsFor: 0, reason: '' });

// A real app reads the folders from the other tool, and the server says which files failed and why.
const folders: Folder[] = [
  {
    id: 'launch',
    name: 'Launch plans',
    files: [
      fine('Launch plan.docx'),
      fine('Budget.xlsx'),
      { name: 'Q3 numbers.csv', failsFor: 1, reason: 'The connection dropped.' },
      fine('Pricing notes.docx'),
      fine('Roadmap.pdf'),
      { name: 'Launch video.mov', failsFor: 99, reason: 'The file is larger than 25 MB.' },
      fine('Press list.csv'),
      fine('Help article.docx'),
      fine('Logo.png'),
      fine('Hiring plan.docx'),
      fine('Team photo.jpg'),
      fine('Timeline.pdf'),
    ],
  },
  {
    id: 'scans',
    name: 'Old scans',
    files: [
      { name: 'Contract scan.tif', failsFor: 99, reason: 'This kind of file cannot be read.' },
      { name: 'Receipt scan.tif', failsFor: 99, reason: 'This kind of file cannot be read.' },
      { name: 'Old notes.doc', failsFor: 99, reason: 'The file is empty.' },
    ],
  },
];

const files = (n: number) => (n === 1 ? '1 file' : `${n} files`);

// One step of the job: the folder is read, then one file is imported or fails.
function step(job: Job): Job {
  if (job.phase === 'reading') return { ...job, phase: 'importing' };
  const file = job.run[job.at];
  const works = job.attempt > file.failsFor;
  const at = job.at + 1;
  return {
    ...job,
    at,
    imported: job.imported + (works ? 1 : 0),
    failed: works ? job.failed : [...job.failed, file],
    phase: at === job.run.length ? 'done' : 'importing',
  };
}

// A stop ends the job where it is. On a second try, the files it did not reach are still the failed ones.
function stopped(job: Job): Job {
  const rest = job.run.slice(job.at);
  return {
    ...job,
    phase: 'done',
    stopped: true,
    failed: job.attempt > 1 ? [...job.failed, ...rest] : job.failed,
    left: job.attempt > 1 ? 0 : rest.length,
  };
}

// The result in words. With nothing imported there is no line that says 'Imported'.
function resultOf(job: Job) {
  const total = job.folder.files.length;
  const lines: string[] = [];
  if (job.stopped) lines.push('Import stopped.');
  if (job.imported > 0) lines.push(`Imported ${job.imported} of ${total} files.`);
  else lines.push(job.stopped ? 'No files were imported.' : `None of the ${total} files could be imported.`);
  if (job.left > 0) lines.push(`${files(job.left)} ${job.left === 1 ? 'was' : 'were'} not started.`);
  const n = job.failed.length;
  // After a second try the heading over the failed files reads 'failed again', which tells a second try from the first result.
  // When every file failed at the first try, the line above has said so already.
  const allFailed = job.imported === 0 && !job.stopped && job.attempt === 1;
  const failedTitle = n === 0 || allFailed ? '' : job.attempt > 1 && !job.stopped ? `${files(n)} failed again:` : `${files(n)} could not be imported:`;
  const type: 'info' | 'success' | 'warning' | 'error' = job.stopped ? 'info' : n === 0 ? 'success' : job.imported > 0 ? 'warning' : 'error';
  return { lines, failedTitle, type };
}

export default function LongJobModal() {
  const [job, setJob] = useState<Job | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // What each folder's row says after 'Done'.
  const [last, setLast] = useState<Record<string, string>>({});
  // What a screen reader hears while the Modal is closed.
  const [said, setSaid] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const importButtons = useRef<Record<string, Focusable>>({});
  const closeButton = useRef<Focusable>(null);
  const doneInModal = useRef<Focusable>(null);
  const doneOnPage = useRef<Focusable>(null);
  const stopOnLine = useRef<Focusable>(null);
  // A focus move that waits for the next render, when its target is on the page.
  const focusNext = useRef<() => void>();
  // The job's timer was set a moment ago, so it reads these from refs: the person may have opened the
  // confirm or closed the Modal since.
  const confirmingNow = useRef(confirming);
  confirmingNow.current = confirming;
  const modalOpenNow = useRef(modalOpen);
  modalOpenNow.current = modalOpen;

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const running = job !== null && job.phase !== 'done';

  // The job runs by itself, one step at a time, whether or not the Modal is open. Stands in for the server.
  useEffect(() => {
    if (!job || job.phase === 'done') return;
    timer.current = setTimeout(() => {
      const next = step(job);
      if (next.phase === 'done') finish(next);
      setJob(next);
    }, job.phase === 'reading' ? 500 : 300);
    return () => clearTimeout(timer.current);
  }, [job?.phase, job?.at]); // eslint-disable-line react-hooks/exhaustive-deps

  const spoken = (next: Job) => {
    const { lines, failedTitle } = resultOf(next);
    return [...lines, failedTitle.replace(':', '.')].join(' ').trim();
  };

  // The result takes the place of the progress. Focus moves only if the Button that had it is gone.
  function finish(next: Job) {
    const open = modalOpenNow.current;
    if (confirmingNow.current) {
      // Nothing is left to stop. The confirm closes, and its `returnFocus` sends focus to 'Done'.
      setConfirming(false);
    } else if (open) {
      focusNext.current = () => doneInModal.current?.focus();
    } else if (stopOnLine.current?.matches(':focus')) {
      focusNext.current = () => doneOnPage.current?.focus();
    }
    // With the Modal closed the person may be working elsewhere: focus stays, and a hidden status says the result.
    if (!open) setSaid(spoken(next));
  }

  function start(folder: Folder) {
    if (job) return;
    setJob({ folder, phase: 'reading', attempt: 1, run: folder.files, at: 0, imported: 0, failed: [], stopped: false, left: 0 });
    setModalOpen(true);
    setSaid('');
  }

  // Close, Escape and a click outside all close the Modal. None of them stops the job: the line on the page takes over.
  // The Modal gives focus back to the Button that opened it.
  function closeModal() {
    if (!job) return;
    setModalOpen(false);
    setSaid(running ? `Importing ${job.folder.name}. You can keep working.` : spoken(job));
  }

  // Escape, a click outside and Cancel all close the confirm. The job runs on meanwhile.
  function closeConfirm() {
    setConfirming(false);
  }

  // A real app asks the server to stop and waits for it. The Button that opened the confirm is gone,
  // so `returnFocus` sends focus to 'Done'.
  function stop() {
    if (!job || !running) return;
    const next = stopped(job);
    setJob(next);
    setConfirming(false);
    if (!modalOpen) setSaid(spoken(next));
  }

  // Only the files that failed run again. The Buttons of the result are gone, so focus goes to the one in their place.
  function tryFailed() {
    if (!job || job.phase !== 'done' || job.failed.length === 0) return;
    setJob({ ...job, phase: 'importing', attempt: job.attempt + 1, run: job.failed, at: 0, failed: [], stopped: false, left: 0 });
    if (modalOpen) {
      focusNext.current = () => closeButton.current?.focus();
    } else {
      setSaid(`Trying ${files(job.failed.length)} again.`);
      focusNext.current = () => stopOnLine.current?.focus();
    }
  }

  // The result goes away. From the Modal, the Modal gives focus back to the Button that started the job.
  function done() {
    if (!job || job.phase !== 'done') return;
    const id = job.folder.id;
    setLast((rows) => ({ ...rows, [id]: `${job.imported} of ${job.folder.files.length} imported on Nov 16, 2026.` }));
    setJob(null);
    setSaid('');
    if (modalOpen) setModalOpen(false);
    else focusNext.current = () => importButtons.current[id]?.focus();
  }

  const result = job && job.phase === 'done' ? resultOf(job) : null;
  // The file the job is on, counted within this run: '3 of 12 files', or '1 of 2 files' on a second try.
  const count = job ? `${Math.min(job.at + 1, job.run.length)} of ${files(job.run.length)}` : '';
  const phase = !job ? '' : job.phase === 'reading' ? 'Reading the folder.' : job.attempt > 1 ? 'Trying the failed files again.' : 'Importing files.';
  const failedList = job && result && job.failed.length > 0 && (
    <Stack gap="small">
      {result.failedTitle && <Paragraph size="body2" measure="none">{result.failedTitle}</Paragraph>}
      {/* Each file by name, with a reason the person can act on. */}
      <List size="body2" items={job.failed.map((f) => `${f.name}: ${f.reason}`)} />
    </Stack>
  );

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Import</Heading>
        {/* With the Modal closed, the line on the page takes over: the progress while it runs, then the result. */}
        {job && !modalOpen && (
          <Stack gap="medium">
            {/* It is not announced by itself, or a screen reader would hear every file. The hidden status below says the start and the end. */}
            <Alert
              id="long-job-modal-line"
              type={result ? result.type : 'info'}
              variant="inline"
              autoDismiss={false}
              announce={false}
              message={result ? result.lines.join(' ') : job.phase === 'reading' ? 'Reading the folder. You can keep working.' : `Importing ${count}. You can keep working.`}
              action={
                running ? (
                  <Button key="stop" ref={stopOnLine} size="small" type="secondary" state="enabled" label="Stop Import" onClickButton={() => setConfirming(true)} />
                ) : undefined
              }
            />
            {failedList}
            {result && (
              <Cluster gap="small">
                {job.failed.length > 0 && <Button key="try" size="small" type="secondary" state="enabled" label="Try Failed Again" onClickButton={tryFailed} />}
                <Button key="done" ref={doneOnPage} size="small" type="primary" state="enabled" label="Done" onClickButton={done} />
              </Cluster>
            )}
          </Stack>
        )}
        <Stack gap="small">
          {folders.map((f) => (
            <Surface key={f.id} tone="panel" padding="small" align="start">
              <Cluster justify="between">
                <Stack gap="small">
                  <Paragraph measure="none">{f.name}</Paragraph>
                  <Paragraph size="caption" tone="secondary" measure="none">
                    {files(f.files.length)}.{last[f.id] ? ` ${last[f.id]}` : ''}
                  </Paragraph>
                </Stack>
                {/* The label never counts. While its job runs it is loading, and it keeps focus when the Modal closes.
                    This example runs one job at a time, so the other Button waits. */}
                <Button
                  ref={(el) => { importButtons.current[f.id] = el; }}
                  size="small"
                  type="secondary"
                  state={job ? 'disabled' : 'enabled'}
                  focusableWhenDisabled
                  label="Import"
                  aria-label={`Import ${f.name}`}
                  loading={running && job?.folder.id === f.id}
                  onClickButton={() => start(f)}
                />
              </Cluster>
            </Surface>
          ))}
        </Stack>
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="long-job-modal-status" role="status">{said}</VisuallyHidden>
      </Stack>
      {/* It can always be closed. 'Stop Import' is its own Button, apart from 'Close'. */}
      <Modal
        isOpen={job !== null && modalOpen}
        size="small"
        title="Import Files"
        secondTitle={job?.folder.name}
        onClose={closeModal}
        actions={
          running ? (
            <Button key="close" ref={closeButton} size="small" type="tertiary" state="enabled" label="Close" onClickButton={closeModal} />
          ) : (
            <>
              {job && job.failed.length > 0 && <Button key="try" size="small" type="secondary" state="enabled" label="Try Failed Again" onClickButton={tryFailed} />}
              <Button key="done" ref={doneInModal} size="small" type="primary" state="enabled" label="Done" onClickButton={done} />
            </>
          )
        }
      >
        <Stack gap="medium">
          {/* The phase in words, then the result. A polite status, so a screen reader hears each phase and not each file. */}
          <Paragraph id="long-job-modal-phase" role="status" measure="none">{result ? result.lines.join(' ') : phase}</Paragraph>
          {job && job.phase === 'importing' && (
            <Stack gap="small">
              {/* Under reduced motion the bar steps to its new value. */}
              <Progress label="Import progress" hideLabel kind="share" value={job.at} max={job.run.length} valueText={count} />
              <Paragraph id="long-job-modal-count" size="body2" tone="secondary" measure="none">{count}</Paragraph>
            </Stack>
          )}
          {running && (
            <>
              <Paragraph size="body2" tone="secondary" measure="none">You can close this and keep working. The import goes on.</Paragraph>
              <Cluster>
                <Button key="stop" size="small" type="secondary" state="enabled" label="Stop Import" onClickButton={() => setConfirming(true)} />
              </Cluster>
            </>
          )}
          {failedList}
        </Stack>
      </Modal>
      {/* The confirm, over the Modal or over the page. The job is not stopped until the person says so. */}
      <Modal
        isOpen={confirming}
        size="small"
        title="Stop Import"
        onClose={closeConfirm}
        returnFocus={() => (modalOpen ? doneInModal.current : doneOnPage.current)}
        actions={
          <>
            <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={closeConfirm} />
            <Button size="small" type="primary" state="enabled" label="Stop" onClickButton={stop} />
          </>
        }
      >
        <Paragraph measure="none">This stops the import of &apos;{job?.folder.name}&apos;.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Files that are already imported are kept. The files it has not reached are not imported.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Option: Progress in a line on the page

Use when: It runs while the person keeps working.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `List`, `Modal`, `Paragraph`, `Stack`, `Surface`, `VisuallyHidden`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import Modal from 'oneslash-design-system/components/modal';
import Surface from 'oneslash-design-system/components/surface';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
// `failsFor` is how many tries of the file fail: 0 imports at once, 1 needs one 'Try Failed Again'.
type File = { name: string; failsFor: number; reason: string };
type Folder = { id: string; name: string; files: File[] };
type Job = {
  folder: Folder;
  phase: 'reading' | 'importing' | 'done';
  // 1 for the first run. Each 'Try Failed Again' adds one.
  attempt: number;
  // The files of this run: all of them, or only the ones that failed.
  run: File[];
  // How many files of this run are finished.
  at: number;
  // How many files are imported, over every run.
  imported: number;
  failed: File[];
  stopped: boolean;
  // How many files a stop left untouched.
  left: number;
};

const fine = (name: string): File => ({ name, failsFor: 0, reason: '' });

// A real app reads the folders from the other tool, and the server says which files failed and why.
const folders: Folder[] = [
  {
    id: 'launch',
    name: 'Launch plans',
    files: [
      fine('Launch plan.docx'),
      fine('Budget.xlsx'),
      { name: 'Q3 numbers.csv', failsFor: 1, reason: 'The connection dropped.' },
      fine('Pricing notes.docx'),
      fine('Roadmap.pdf'),
      { name: 'Launch video.mov', failsFor: 99, reason: 'The file is larger than 25 MB.' },
      fine('Press list.csv'),
      fine('Help article.docx'),
      fine('Logo.png'),
      fine('Hiring plan.docx'),
      fine('Team photo.jpg'),
      fine('Timeline.pdf'),
    ],
  },
  {
    id: 'scans',
    name: 'Old scans',
    files: [
      { name: 'Contract scan.tif', failsFor: 99, reason: 'This kind of file cannot be read.' },
      { name: 'Receipt scan.tif', failsFor: 99, reason: 'This kind of file cannot be read.' },
      { name: 'Old notes.doc', failsFor: 99, reason: 'The file is empty.' },
    ],
  },
];

const files = (n: number) => (n === 1 ? '1 file' : `${n} files`);

// One step of the job: the folder is read, then one file is imported or fails.
function step(job: Job): Job {
  if (job.phase === 'reading') return { ...job, phase: 'importing' };
  const file = job.run[job.at];
  const works = job.attempt > file.failsFor;
  const at = job.at + 1;
  return {
    ...job,
    at,
    imported: job.imported + (works ? 1 : 0),
    failed: works ? job.failed : [...job.failed, file],
    phase: at === job.run.length ? 'done' : 'importing',
  };
}

// A stop ends the job where it is. On a second try, the files it did not reach are still the failed ones.
function stopped(job: Job): Job {
  const rest = job.run.slice(job.at);
  return {
    ...job,
    phase: 'done',
    stopped: true,
    failed: job.attempt > 1 ? [...job.failed, ...rest] : job.failed,
    left: job.attempt > 1 ? 0 : rest.length,
  };
}

// The result in words. With nothing imported there is no line that says 'Imported'.
function resultOf(job: Job) {
  const total = job.folder.files.length;
  const lines: string[] = [];
  if (job.stopped) lines.push('Import stopped.');
  if (job.imported > 0) lines.push(`Imported ${job.imported} of ${total} files.`);
  else lines.push(job.stopped ? 'No files were imported.' : `None of the ${total} files could be imported.`);
  if (job.left > 0) lines.push(`${files(job.left)} ${job.left === 1 ? 'was' : 'were'} not started.`);
  const n = job.failed.length;
  // After a second try the heading over the failed files reads 'failed again', which tells a second try from the first result.
  // When every file failed at the first try, the line above has said so already.
  const allFailed = job.imported === 0 && !job.stopped && job.attempt === 1;
  const failedTitle = n === 0 || allFailed ? '' : job.attempt > 1 && !job.stopped ? `${files(n)} failed again:` : `${files(n)} could not be imported:`;
  const type: 'info' | 'success' | 'warning' | 'error' = job.stopped ? 'info' : n === 0 ? 'success' : job.imported > 0 ? 'warning' : 'error';
  return { lines, failedTitle, type };
}

export default function LongJobLine() {
  const [job, setJob] = useState<Job | null>(null);
  const [confirming, setConfirming] = useState(false);
  // What each folder's row says after 'Done'.
  const [last, setLast] = useState<Record<string, string>>({});
  // What a screen reader hears: the start and the result, never each file.
  const [said, setSaid] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const importButtons = useRef<Record<string, Focusable>>({});
  const doneOnPage = useRef<Focusable>(null);
  const stopOnLine = useRef<Focusable>(null);
  // A focus move that waits for the next render, when its target is on the page.
  const focusNext = useRef<() => void>();
  // The job's timer was set a moment ago, so it reads this from a ref: the person may have opened the confirm since.
  const confirmingNow = useRef(confirming);
  confirmingNow.current = confirming;

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const running = job !== null && job.phase !== 'done';

  // The job runs by itself, one step at a time, while the person works on. Stands in for the server.
  useEffect(() => {
    if (!job || job.phase === 'done') return;
    timer.current = setTimeout(() => {
      const next = step(job);
      if (next.phase === 'done') finish(next);
      setJob(next);
    }, job.phase === 'reading' ? 500 : 300);
    return () => clearTimeout(timer.current);
  }, [job?.phase, job?.at]); // eslint-disable-line react-hooks/exhaustive-deps

  const spoken = (next: Job) => {
    const { lines, failedTitle } = resultOf(next);
    return [...lines, failedTitle.replace(':', '.')].join(' ').trim();
  };

  // The result takes the place of the progress. Focus moves only if the Button that had it is gone.
  function finish(next: Job) {
    if (confirmingNow.current) {
      // Nothing is left to stop. The confirm closes, and its `returnFocus` sends focus to 'Done'.
      setConfirming(false);
    } else if (stopOnLine.current?.matches(':focus')) {
      focusNext.current = () => doneOnPage.current?.focus();
    }
    // The person may be working elsewhere: focus stays, and a hidden status says the result. No toast.
    setSaid(spoken(next));
  }

  function start(folder: Folder) {
    if (job) return;
    setJob({ folder, phase: 'reading', attempt: 1, run: folder.files, at: 0, imported: 0, failed: [], stopped: false, left: 0 });
    // No Modal and no focus move: the Button that was pressed shows loading, and the line appears above the list.
    setSaid(`Importing ${folder.name}. You can keep working.`);
  }

  // Escape, a click outside and Cancel all close the confirm. The job runs on meanwhile.
  function closeConfirm() {
    setConfirming(false);
  }

  // A real app asks the server to stop and waits for it. The Button that opened the confirm is gone,
  // so `returnFocus` sends focus to 'Done'.
  function stop() {
    if (!job || !running) return;
    const next = stopped(job);
    setJob(next);
    setConfirming(false);
    setSaid(spoken(next));
  }

  // Only the files that failed run again. The Buttons of the result are gone, so focus goes to the one in their place.
  function tryFailed() {
    if (!job || job.phase !== 'done' || job.failed.length === 0) return;
    setJob({ ...job, phase: 'importing', attempt: job.attempt + 1, run: job.failed, at: 0, failed: [], stopped: false, left: 0 });
    setSaid(`Trying ${files(job.failed.length)} again.`);
    focusNext.current = () => stopOnLine.current?.focus();
  }

  // The result goes away, so focus goes back to the Button that started the job.
  function done() {
    if (!job || job.phase !== 'done') return;
    const id = job.folder.id;
    setLast((rows) => ({ ...rows, [id]: `${job.imported} of ${job.folder.files.length} imported on Nov 16, 2026.` }));
    setJob(null);
    setSaid('');
    focusNext.current = () => importButtons.current[id]?.focus();
  }

  const result = job && job.phase === 'done' ? resultOf(job) : null;
  // The file the job is on, counted within this run: '3 of 12 files', or '1 of 2 files' on a second try.
  const count = job ? `${Math.min(job.at + 1, job.run.length)} of ${files(job.run.length)}` : '';
  const failedList = job && result && job.failed.length > 0 && (
    <Stack gap="small">
      {result.failedTitle && <Paragraph size="body2" measure="none">{result.failedTitle}</Paragraph>}
      {/* Each file by name, with a reason the person can act on. */}
      <List size="body2" items={job.failed.map((f) => `${f.name}: ${f.reason}`)} />
    </Stack>
  );

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Import</Heading>
        {/* One line on the page: the progress while the job runs, then the result in its place. */}
        {job && (
          <Stack gap="medium">
            {/* It is not announced by itself, or a screen reader would hear every file. The hidden status below says the start and the end. */}
            <Alert
              id="long-job-line-line"
              type={result ? result.type : 'info'}
              variant="inline"
              autoDismiss={false}
              announce={false}
              message={result ? result.lines.join(' ') : job.phase === 'reading' ? 'Reading the folder. You can keep working.' : `Importing ${count}. You can keep working.`}
              action={
                running ? (
                  <Button key="stop" ref={stopOnLine} size="small" type="secondary" state="enabled" label="Stop Import" onClickButton={() => setConfirming(true)} />
                ) : undefined
              }
            />
            {failedList}
            {result && (
              <Cluster gap="small">
                {job.failed.length > 0 && <Button key="try" size="small" type="secondary" state="enabled" label="Try Failed Again" onClickButton={tryFailed} />}
                <Button key="done" ref={doneOnPage} size="small" type="primary" state="enabled" label="Done" onClickButton={done} />
              </Cluster>
            )}
          </Stack>
        )}
        <Stack gap="small">
          {folders.map((f) => (
            <Surface key={f.id} tone="panel" padding="small" align="start">
              <Cluster justify="between">
                <Stack gap="small">
                  <Paragraph measure="none">{f.name}</Paragraph>
                  <Paragraph size="caption" tone="secondary" measure="none">
                    {files(f.files.length)}.{last[f.id] ? ` ${last[f.id]}` : ''}
                  </Paragraph>
                </Stack>
                {/* The label never counts. While its job runs it is loading and keeps focus.
                    This example runs one job at a time, so the other Button waits. */}
                <Button
                  ref={(el) => { importButtons.current[f.id] = el; }}
                  size="small"
                  type="secondary"
                  state={job ? 'disabled' : 'enabled'}
                  focusableWhenDisabled
                  label="Import"
                  aria-label={`Import ${f.name}`}
                  loading={running && job?.folder.id === f.id}
                  onClickButton={() => start(f)}
                />
              </Cluster>
            </Surface>
          ))}
        </Stack>
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="long-job-line-status" role="status">{said}</VisuallyHidden>
      </Stack>
      {/* 'Stop Import' is confirmed. The job is not stopped until the person says so. */}
      <Modal
        isOpen={confirming}
        size="small"
        title="Stop Import"
        onClose={closeConfirm}
        returnFocus={() => doneOnPage.current}
        actions={
          <>
            <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={closeConfirm} />
            <Button size="small" type="primary" state="enabled" label="Stop" onClickButton={stop} />
          </>
        }
      >
        <Paragraph measure="none">This stops the import of &apos;{job?.folder.name}&apos;.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Files that are already imported are kept. The files it has not reached are not imported.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple show a `ProgressView` with the count under it in a sheet the person can dismiss, and keep the job running after it closes. On Android use a `LinearProgressIndicator` with the count, and a notification with the progress once the person leaves the screen.
