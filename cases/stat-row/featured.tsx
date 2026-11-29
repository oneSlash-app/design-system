'use client';
import Heading from '../../components/heading';
import StatTile from '../../components/statTile';
import { Center, Grid, Stack } from '../../components/layout';

export default function StatRowFeatured() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={2} size="h6">This month</Heading>
        {/* The number that matters most is one step larger and has the row to itself. */}
        <StatTile label="Responses" value={48210} previous={41980} period="month" size="large" />
        <Grid compact columns={2}>
          <StatTile label="Estimated cost" value={96.4} format="money" previous={88.2} period="month" />
          <StatTile label="Data stored" value={1_288_490_188} format="bytes" previous={1_073_741_824} period="month" />
        </Grid>
      </Stack>
    </Center>
  );
}
