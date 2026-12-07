'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Modal from '../../components/modal';
import Surface from '../../components/surface';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Cluster, Stack } from '../../components/layout';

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
