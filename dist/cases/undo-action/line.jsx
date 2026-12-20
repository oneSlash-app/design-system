'use client';
import { useEffect, useRef, useState } from 'react';
import { Archive, ArrowLeft } from 'lucide-react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
const reports = [
    { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026', summary: 'Revenue, new accounts and churn for July to September.' },
    { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026', summary: 'What each team spent against its plan this year.' },
    { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026', summary: 'Open roles for the first half of next year.' },
    { id: 'roadmap', name: 'Roadmap', updated: 'Updated Oct 16, 2026', summary: 'What ships in the next two quarters.' },
];
export default function UndoActionLine() {
    // Opens on the list, as if the person just chose Archive on the page of 'Q3 report'.
    const [archived, setArchived] = useState(['q3']);
    // The report the line is about. Only the newest action has a line.
    const [undoable, setUndoable] = useState('q3');
    // The report whose page is open. With none, the list shows.
    const [openId, setOpenId] = useState(null);
    const undoButton = useRef(null);
    const backButton = useRef(null);
    // Each row's Open button by row id, so focus can go to the row that came back.
    const openButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    const focusNext = useRef();
    useEffect(() => {
        const move = focusNext.current;
        focusNext.current = undefined;
        move?.();
    });
    const shown = reports.filter((r) => !archived.includes(r.id));
    const open = reports.find((r) => r.id === openId);
    const lastArchived = reports.find((r) => r.id === undoable);
    // Leaving the list ends the line: 'Undo' is for the action the person just took.
    function openReport(r) {
        setUndoable(null);
        setOpenId(r.id);
        focusNext.current = () => backButton.current?.focus();
    }
    function backToList(r) {
        setOpenId(null);
        focusNext.current = () => openButtons.current[r.id]?.focus();
    }
    // No confirm: the report is archived at once and its page closes. Focus goes to 'Undo' on the list.
    function archive(r) {
        setArchived((list) => [...list, r.id]);
        setUndoable(r.id);
        setOpenId(null);
        focusNext.current = () => undoButton.current?.focus();
    }
    // The row comes back in its old place. The line is gone, so focus goes to the row's 'Open'.
    function undo(r) {
        setArchived((list) => list.filter((id) => id !== r.id));
        setUndoable(null);
        focusNext.current = () => openButtons.current[r.id]?.focus();
    }
    if (open) {
        return (<Center width="page">
        <Stack gap="large">
          <Cluster justify="between">
            <Heading level={1} size="h5">{open.name}</Heading>
            <Cluster gap="small">
              <Button ref={backButton} size="small" type="tertiary" state="enabled" label="Back to Reports" decoIcon={ArrowLeft} onClickButton={() => backToList(open)}/>
              <Button size="small" type="secondary" state="enabled" label="Archive" decoIcon={Archive} onClickButton={() => archive(open)}/>
            </Cluster>
          </Cluster>
          <Stack gap="small">
            <Paragraph measure="none">{open.summary}</Paragraph>
            <Paragraph size="body2" tone="secondary" measure="none">{open.updated}</Paragraph>
          </Stack>
        </Stack>
      </Center>);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        {/* The line stays until the next action on the list or until the person leaves. It has no timer. */}
        {lastArchived && (<Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Paragraph size="body2" measure="none">{lastArchived.name} archived.</Paragraph>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={`Undo archiving ${lastArchived.name}`} onClickButton={() => undo(lastArchived)}/>
            </Cluster>
          </Surface>)}
        {shown.length > 0 ? (<TableContainer>
            {shown.map((r) => (<TableRow key={r.id}>
                <TableCell>
                  <Stack gap="small">
                    {r.name}
                    <Paragraph size="caption" tone="secondary" measure="none">{r.updated}</Paragraph>
                  </Stack>
                </TableCell>
                <TableCell width="96px" align="right">
                  <Cluster justify="end">
                    <Button ref={(el) => { openButtons.current[r.id] = el; }} size="small" type="tertiary" state="enabled" label="Open" aria-label={`Open ${r.name}`} onClickButton={() => openReport(r)}/>
                  </Cluster>
                </TableCell>
              </TableRow>))}
          </TableContainer>) : (<EmptyBox size="small" text="No reports" secondText="Reports you archive are kept in the archive."/>)}
      </Stack>
    </Center>);
}
