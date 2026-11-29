'use client';
import Heading from '../../components/heading';
import Tag from '../../components/tag';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Stack } from '../../components/layout';

type Color = 'error' | 'warning' | undefined;

// A real app reads these from the server.
const workspaces: { id: string; name: string; plan: string; status: string; color: Color }[] = [
  { id: 'acme', name: 'Acme', plan: 'Pro', status: 'Past due', color: 'error' },
  { id: 'acme-labs', name: 'Acme Labs', plan: 'Pro', status: 'Canceling', color: 'warning' },
  { id: 'acme-studio', name: 'Acme Studio', plan: 'Pro', status: 'Active', color: undefined },
];

export default function StatusLabelDot() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={2} size="h5">Workspaces</Heading>
        <TableContainer aria-label="Workspaces" minWidth="480px">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Workspace</TableHeaderCell>
              <TableHeaderCell width="100px">Plan</TableHeaderCell>
              <TableHeaderCell width="160px">Status</TableHeaderCell>
            </TableRow>
          </TableHeader>
          {workspaces.map((w) => (
            <TableRow key={w.id}>
              <TableCell>{w.name}</TableCell>
              <TableCell width="100px">{w.plan}</TableCell>
              <TableCell width="160px">
                {/* The word is always there. Only a state that needs action gets a color: 'Active' keeps the grey dot. */}
                <Tag variant="dot" size="small" color={w.color} label={w.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableContainer>
      </Stack>
    </Center>
  );
}
