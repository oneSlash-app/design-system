'use client';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Line from '../../components/line';
import { Center, Stack } from '../../components/layout';

type Row = { id: string; from: string; at: Date; text: string };

// A real app builds each date line from the message times, in the reader's time zone, and labels the
// days 'Today', 'Yesterday', or the full date with the year. These lines are fixed, so the times sit
// near midday UTC, where the date is the same in most time zones.
const days: { label: string; rows: Row[] }[] = [
  {
    label: 'Monday, January 13, 2025',
    rows: [
      { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-13T12:10:00Z'), text: 'I sent the pricing page draft to legal.' },
      { id: 'm2', from: 'Ben Carter', at: new Date('2025-01-13T12:12:00Z'), text: 'They usually answer within a day.' },
    ],
  },
  {
    label: 'Today',
    rows: [
      { id: 'm3', from: 'Ben Carter', at: new Date('2025-01-15T11:30:00Z'), text: 'Legal approved the pricing page.' },
      { id: 'm4', from: 'Ben Carter', at: new Date('2025-01-15T11:31:00Z'), text: 'They asked for two small wording changes, both in the footer.' },
      { id: 'm5', from: 'Ben Carter', at: new Date('2025-01-15T11:33:00Z'), text: 'I made them already.' },
      { id: 'm6', from: 'Dana Lee', at: new Date('2025-01-15T11:45:00Z'), text: 'Thanks. I will publish it this afternoon.' },
    ],
  },
];

const FIVE_MINUTES = 5 * 60 * 1000;

// A follow-on row: the same sender as the row above, less than 5 minutes later and on the same day.
function followsOn(rows: Row[], i: number) {
  const prev = rows[i - 1];
  return (
    !!prev &&
    prev.from === rows[i].from &&
    rows[i].at.getTime() - prev.at.getTime() < FIVE_MINUTES &&
    rows[i].at.toDateString() === prev.at.toDateString()
  );
}

export default function MessageRowGrouped() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="medium">
          {days.map((day) => (
            <Stack key={day.label} gap="small">
              <Line label={day.label} />
              {day.rows.map((m, i) => (
                <Message
                  key={m.id}
                  // A compact row shows no name, so its aria-label carries it.
                  aria-label={m.from}
                  compact={followsOn(day.rows, i)}
                  avatar={<UserImage userHandle={m.from} decorative />}
                  name={m.from}
                  meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
                >
                  <Paragraph measure="none">{m.text}</Paragraph>
                </Message>
              ))}
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Center>
  );
}
