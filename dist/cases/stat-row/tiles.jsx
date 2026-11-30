'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import StatTile from '../../components/statTile';
import Button from '../../components/button';
import { Center, Cluster, Grid, Stack } from '../../components/layout';
export default function StatRowTiles() {
    var _a = useState(false), loading = _a[0], setLoading = _a[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    function reload() {
        if (loading)
            return;
        setLoading(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () { return setLoading(false); }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={2} size="h6">This week</Heading>
          <Button size="small" type="tertiary" state="enabled" label="Reload" decoIcon="RefreshCw" onClickButton={reload}/>
        </Cluster>
        {/* Four tiles at most. Two across on a phone, four from md up. Each counts one thing over the same range. */}
        <Grid compact columns={4}>
          <StatTile label="New comments" value={1240} previous={1106} loading={loading}/>
          {/* A percent is a fraction, and so is its previous value. The change reads in points: 'Up 3 pts'. */}
          <StatTile label="Share marked done" value={0.25} format="percent" previous={0.22} loading={loading}/>
          <StatTile label="People engaged" value={18} previous={18} loading={loading}/>
          <StatTile label="Average reply time" value={8640000} format="duration" previous={9200000} loading={loading}/>
        </Grid>
      </Stack>
    </Center>);
}
