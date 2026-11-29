'use client';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import UserImage from '../../components/userImage';
import { Cluster, Stack } from '../../components/layout';

// The person who started the task comes first, here and everywhere these people are listed.
const people = ['Dana Lee', 'Ben Carter', 'Omar Reyes'];

export default function PeopleRowNames() {
  return (
    <Stack gap="small">
      <Heading level={1} size="h5">Fix the sign-up email</Heading>
      <Cluster gap="small">
        {/* The names say who is there, so the faces are decorative */}
        <Cluster gap="small">
          {people.map((name) => (
            <UserImage key={name} userHandle={name} size={24} decorative />
          ))}
        </Cluster>
        {/* The same words as the people in the array, in the wording AvatarStack names a group with: 'A, B and C' */}
        <Paragraph tone="secondary" size="body2" measure="none">Dana Lee, Ben Carter and Omar Reyes</Paragraph>
      </Cluster>
    </Stack>
  );
}
