'use client';
import { useRef, useState } from 'react';
import Button from '../../components/button';
import PageShell from '../../components/pageShell';
import Pager from '../../components/pager';
import Paragraph from '../../components/paragraph';
import Heading from '../../components/heading';
import Surface from '../../components/surface';
import { Cluster, Stack } from '../../components/layout';
var projects = [
    { name: 'Atlas', kind: 'Maps for a delivery team', body: 'Drivers see the next three stops and nothing else. The map turns as they do, so left on the screen is left on the road.' },
    { name: 'Front Desk', kind: 'Check-in for a small hotel', body: 'Two people run forty rooms. Late arrivals come to the top by themselves, with the one thing each guest asked for.' },
    { name: 'Field Notes', kind: 'A notebook that works offline', body: 'Notes save to the phone first. When the signal comes back they join the rest of the team, and nobody has to press anything.' },
    { name: 'Night Shift', kind: 'Handover for nurses', body: 'One screen for each bed, in the order of the round. What changed since the last shift is the first line.' },
];
export default function StepBetweenRecordsPager() {
    var _a = useState(0), index = _a[0], setIndex = _a[1];
    var prev = useRef(null);
    var next = useRef(null);
    var last = projects.length - 1;
    // A Button at an end turns disabled, so focus goes to the other one first.
    function step(to) {
        var _a, _b;
        if (to === 0)
            (_a = next.current) === null || _a === void 0 ? void 0 : _a.focus();
        if (to === last)
            (_b = prev.current) === null || _b === void 0 ? void 0 : _b.focus();
        setIndex(to);
    }
    return (<PageShell>
      <Stack gap="large">
        {/* These stay still and keep focus. Only the project slides. */}
        <Cluster justify="between">
          <Paragraph size="body2" tone="secondary" measure="none">{index + 1} of {projects.length}</Paragraph>
          <Cluster>
            <Button ref={prev} size="medium" type="secondary" state={index === 0 ? 'disabled' : 'enabled'} label="Previous" onClickButton={function () { return step(index - 1); }}/>
            <Button ref={next} size="medium" type="secondary" state={index === last ? 'disabled' : 'enabled'} label="Next" onClickButton={function () { return step(index + 1); }}/>
          </Cluster>
        </Cluster>
        <Pager index={index} onIndexChange={setIndex} count={projects.length} getLabel={function (i) { return projects[i].name; }} renderPage={function (i) { return (<Surface>
              <Stack gap="small">
                <Heading level={2}>{projects[i].name}</Heading>
                <Paragraph tone="secondary">{projects[i].kind}</Paragraph>
                <Paragraph>{projects[i].body}</Paragraph>
              </Stack>
            </Surface>); }}/>
      </Stack>
    </PageShell>);
}
