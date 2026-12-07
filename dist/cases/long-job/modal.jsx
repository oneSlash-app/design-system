'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Modal from '../../components/modal';
import Progress from '../../components/progress';
import Surface from '../../components/surface';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Cluster, Stack } from '../../components/layout';
var fine = function (name) { return ({ name: name, failsFor: 0, reason: '' }); };
// A real app reads the folders from the other tool, and the server says which files failed and why.
var folders = [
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
var files = function (n) { return (n === 1 ? '1 file' : "".concat(n, " files")); };
// One step of the job: the folder is read, then one file is imported or fails.
function step(job) {
    if (job.phase === 'reading')
        return __assign(__assign({}, job), { phase: 'importing' });
    var file = job.run[job.at];
    var works = job.attempt > file.failsFor;
    var at = job.at + 1;
    return __assign(__assign({}, job), { at: at, imported: job.imported + (works ? 1 : 0), failed: works ? job.failed : __spreadArray(__spreadArray([], job.failed, true), [file], false), phase: at === job.run.length ? 'done' : 'importing' });
}
// A stop ends the job where it is. On a second try, the files it did not reach are still the failed ones.
function stopped(job) {
    var rest = job.run.slice(job.at);
    return __assign(__assign({}, job), { phase: 'done', stopped: true, failed: job.attempt > 1 ? __spreadArray(__spreadArray([], job.failed, true), rest, true) : job.failed, left: job.attempt > 1 ? 0 : rest.length });
}
// The result in words. With nothing imported there is no line that says 'Imported'.
function resultOf(job) {
    var total = job.folder.files.length;
    var lines = [];
    if (job.stopped)
        lines.push('Import stopped.');
    if (job.imported > 0)
        lines.push("Imported ".concat(job.imported, " of ").concat(total, " files."));
    else
        lines.push(job.stopped ? 'No files were imported.' : "None of the ".concat(total, " files could be imported."));
    if (job.left > 0)
        lines.push("".concat(files(job.left), " ").concat(job.left === 1 ? 'was' : 'were', " not started."));
    var n = job.failed.length;
    // After a second try the heading over the failed files reads 'failed again', which tells a second try from the first result.
    // When every file failed at the first try, the line above has said so already.
    var allFailed = job.imported === 0 && !job.stopped && job.attempt === 1;
    var failedTitle = n === 0 || allFailed ? '' : job.attempt > 1 && !job.stopped ? "".concat(files(n), " failed again:") : "".concat(files(n), " could not be imported:");
    var type = job.stopped ? 'info' : n === 0 ? 'success' : job.imported > 0 ? 'warning' : 'error';
    return { lines: lines, failedTitle: failedTitle, type: type };
}
export default function LongJobModal() {
    var _a = useState(null), job = _a[0], setJob = _a[1];
    var _b = useState(false), modalOpen = _b[0], setModalOpen = _b[1];
    var _c = useState(false), confirming = _c[0], setConfirming = _c[1];
    // What each folder's row says after 'Done'.
    var _d = useState({}), last = _d[0], setLast = _d[1];
    // What a screen reader hears while the Modal is closed.
    var _e = useState(''), said = _e[0], setSaid = _e[1];
    var timer = useRef();
    var importButtons = useRef({});
    var closeButton = useRef(null);
    var doneInModal = useRef(null);
    var doneOnPage = useRef(null);
    var stopOnLine = useRef(null);
    // A focus move that waits for the next render, when its target is on the page.
    var focusNext = useRef();
    // The job's timer was set a moment ago, so it reads these from refs: the person may have opened the
    // confirm or closed the Modal since.
    var confirmingNow = useRef(confirming);
    confirmingNow.current = confirming;
    var modalOpenNow = useRef(modalOpen);
    modalOpenNow.current = modalOpen;
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var running = job !== null && job.phase !== 'done';
    // The job runs by itself, one step at a time, whether or not the Modal is open. Stands in for the server.
    useEffect(function () {
        if (!job || job.phase === 'done')
            return;
        timer.current = setTimeout(function () {
            var next = step(job);
            if (next.phase === 'done')
                finish(next);
            setJob(next);
        }, job.phase === 'reading' ? 500 : 300);
        return function () { return clearTimeout(timer.current); };
    }, [job === null || job === void 0 ? void 0 : job.phase, job === null || job === void 0 ? void 0 : job.at]); // eslint-disable-line react-hooks/exhaustive-deps
    var spoken = function (next) {
        var _a = resultOf(next), lines = _a.lines, failedTitle = _a.failedTitle;
        return __spreadArray(__spreadArray([], lines, true), [failedTitle.replace(':', '.')], false).join(' ').trim();
    };
    // The result takes the place of the progress. Focus moves only if the Button that had it is gone.
    function finish(next) {
        var _a;
        var open = modalOpenNow.current;
        if (confirmingNow.current) {
            // Nothing is left to stop. The confirm closes, and its `returnFocus` sends focus to 'Done'.
            setConfirming(false);
        }
        else if (open) {
            focusNext.current = function () { var _a; return (_a = doneInModal.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }
        else if ((_a = stopOnLine.current) === null || _a === void 0 ? void 0 : _a.matches(':focus')) {
            focusNext.current = function () { var _a; return (_a = doneOnPage.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }
        // With the Modal closed the person may be working elsewhere: focus stays, and a hidden status says the result.
        if (!open)
            setSaid(spoken(next));
    }
    function start(folder) {
        if (job)
            return;
        setJob({ folder: folder, phase: 'reading', attempt: 1, run: folder.files, at: 0, imported: 0, failed: [], stopped: false, left: 0 });
        setModalOpen(true);
        setSaid('');
    }
    // Close, Escape and a click outside all close the Modal. None of them stops the job: the line on the page takes over.
    // The Modal gives focus back to the Button that opened it.
    function closeModal() {
        if (!job)
            return;
        setModalOpen(false);
        setSaid(running ? "Importing ".concat(job.folder.name, ". You can keep working.") : spoken(job));
    }
    // Escape, a click outside and Cancel all close the confirm. The job runs on meanwhile.
    function closeConfirm() {
        setConfirming(false);
    }
    // A real app asks the server to stop and waits for it. The Button that opened the confirm is gone,
    // so `returnFocus` sends focus to 'Done'.
    function stop() {
        if (!job || !running)
            return;
        var next = stopped(job);
        setJob(next);
        setConfirming(false);
        if (!modalOpen)
            setSaid(spoken(next));
    }
    // Only the files that failed run again. The Buttons of the result are gone, so focus goes to the one in their place.
    function tryFailed() {
        if (!job || job.phase !== 'done' || job.failed.length === 0)
            return;
        setJob(__assign(__assign({}, job), { phase: 'importing', attempt: job.attempt + 1, run: job.failed, at: 0, failed: [], stopped: false, left: 0 }));
        if (modalOpen) {
            focusNext.current = function () { var _a; return (_a = closeButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }
        else {
            setSaid("Trying ".concat(files(job.failed.length), " again."));
            focusNext.current = function () { var _a; return (_a = stopOnLine.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }
    }
    // The result goes away. From the Modal, the Modal gives focus back to the Button that started the job.
    function done() {
        if (!job || job.phase !== 'done')
            return;
        var id = job.folder.id;
        setLast(function (rows) {
            var _a;
            return (__assign(__assign({}, rows), (_a = {}, _a[id] = "".concat(job.imported, " of ").concat(job.folder.files.length, " imported on Nov 16, 2026."), _a)));
        });
        setJob(null);
        setSaid('');
        if (modalOpen)
            setModalOpen(false);
        else
            focusNext.current = function () { var _a; return (_a = importButtons.current[id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    var result = job && job.phase === 'done' ? resultOf(job) : null;
    // The file the job is on, counted within this run: '3 of 12 files', or '1 of 2 files' on a second try.
    var count = job ? "".concat(Math.min(job.at + 1, job.run.length), " of ").concat(files(job.run.length)) : '';
    var phase = !job ? '' : job.phase === 'reading' ? 'Reading the folder.' : job.attempt > 1 ? 'Trying the failed files again.' : 'Importing files.';
    var failedList = job && result && job.failed.length > 0 && (<Stack gap="small">
      {result.failedTitle && <Paragraph size="body2" measure="none">{result.failedTitle}</Paragraph>}
      {/* Each file by name, with a reason the person can act on. */}
      <List size="body2" items={job.failed.map(function (f) { return "".concat(f.name, ": ").concat(f.reason); })}/>
    </Stack>);
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Import</Heading>
        {/* With the Modal closed, the line on the page takes over: the progress while it runs, then the result. */}
        {job && !modalOpen && (<Stack gap="medium">
            {/* It is not announced by itself, or a screen reader would hear every file. The hidden status below says the start and the end. */}
            <Alert id="long-job-modal-line" type={result ? result.type : 'info'} variant="inline" autoDismiss={false} announce={false} message={result ? result.lines.join(' ') : job.phase === 'reading' ? 'Reading the folder. You can keep working.' : "Importing ".concat(count, ". You can keep working.")} action={running ? (<Button key="stop" ref={stopOnLine} size="small" type="secondary" state="enabled" label="Stop Import" onClickButton={function () { return setConfirming(true); }}/>) : undefined}/>
            {failedList}
            {result && (<Cluster gap="small">
                {job.failed.length > 0 && <Button key="try" size="small" type="secondary" state="enabled" label="Try Failed Again" onClickButton={tryFailed}/>}
                <Button key="done" ref={doneOnPage} size="small" type="primary" state="enabled" label="Done" onClickButton={done}/>
              </Cluster>)}
          </Stack>)}
        <Stack gap="small">
          {folders.map(function (f) { return (<Surface key={f.id} tone="panel" padding="small" align="start">
              <Cluster justify="between">
                <Stack gap="small">
                  <Paragraph measure="none">{f.name}</Paragraph>
                  <Paragraph size="caption" tone="secondary" measure="none">
                    {files(f.files.length)}.{last[f.id] ? " ".concat(last[f.id]) : ''}
                  </Paragraph>
                </Stack>
                {/* The label never counts. While its job runs it is loading, and it keeps focus when the Modal closes.
                This example runs one job at a time, so the other Button waits. */}
                <Button ref={function (el) { importButtons.current[f.id] = el; }} size="small" type="secondary" state={job ? 'disabled' : 'enabled'} focusableWhenDisabled label="Import" aria-label={"Import ".concat(f.name)} loading={running && (job === null || job === void 0 ? void 0 : job.folder.id) === f.id} onClickButton={function () { return start(f); }}/>
              </Cluster>
            </Surface>); })}
        </Stack>
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="long-job-modal-status" role="status">{said}</VisuallyHidden>
      </Stack>
      {/* It can always be closed. 'Stop Import' is its own Button, apart from 'Close'. */}
      <Modal isOpen={job !== null && modalOpen} size="small" title="Import Files" secondTitle={job === null || job === void 0 ? void 0 : job.folder.name} onClose={closeModal} actions={running ? (<Button key="close" ref={closeButton} size="small" type="tertiary" state="enabled" label="Close" onClickButton={closeModal}/>) : (<>
              {job && job.failed.length > 0 && <Button key="try" size="small" type="secondary" state="enabled" label="Try Failed Again" onClickButton={tryFailed}/>}
              <Button key="done" ref={doneInModal} size="small" type="primary" state="enabled" label="Done" onClickButton={done}/>
            </>)}>
        <Stack gap="medium">
          {/* The phase in words, then the result. A polite status, so a screen reader hears each phase and not each file. */}
          <Paragraph id="long-job-modal-phase" role="status" measure="none">{result ? result.lines.join(' ') : phase}</Paragraph>
          {job && job.phase === 'importing' && (<Stack gap="small">
              {/* Under reduced motion the bar steps to its new value. */}
              <Progress label="Import progress" hideLabel kind="share" value={job.at} max={job.run.length} valueText={count}/>
              <Paragraph id="long-job-modal-count" size="body2" tone="secondary" measure="none">{count}</Paragraph>
            </Stack>)}
          {running && (<>
              <Paragraph size="body2" tone="secondary" measure="none">You can close this and keep working. The import goes on.</Paragraph>
              <Cluster>
                <Button key="stop" size="small" type="secondary" state="enabled" label="Stop Import" onClickButton={function () { return setConfirming(true); }}/>
              </Cluster>
            </>)}
          {failedList}
        </Stack>
      </Modal>
      {/* The confirm, over the Modal or over the page. The job is not stopped until the person says so. */}
      <Modal isOpen={confirming} size="small" title="Stop Import" onClose={closeConfirm} returnFocus={function () { return (modalOpen ? doneInModal.current : doneOnPage.current); }} actions={<>
            <Button size="small" type="tertiary" state="enabled" label="Cancel" onClickButton={closeConfirm}/>
            <Button size="small" type="primary" state="enabled" label="Stop" onClickButton={stop}/>
          </>}>
        <Paragraph measure="none">This stops the import of &apos;{job === null || job === void 0 ? void 0 : job.folder.name}&apos;.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Files that are already imported are kept. The files it has not reached are not imported.</Paragraph>
      </Modal>
    </Center>);
}
