'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Paragraph from '../../components/paragraph';
import Lightbox, { LightboxThumbnail } from '../../components/lightbox';
import { Grid, PageSection } from '../../components/layout';
// One drawing stands in for the photo. A real page passes its own file.
var board = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23eef2f6'/%3E%3Crect x='120' y='120' width='460' height='480' rx='24' fill='%23ffffff'/%3E%3Crect x='680' y='120' width='480' height='220' rx='24' fill='%23dfe7ef'/%3E%3Crect x='680' y='380' width='480' height='220' rx='24' fill='%232f6b4f'/%3E%3Crect x='160' y='170' width='240' height='20' rx='10' fill='%23aab8c6'/%3E%3Crect x='160' y='220' width='360' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='160' y='260' width='320' height='16' rx='8' fill='%23c2cfdb'/%3E%3C/svg%3E";
var image = { src: board, alt: 'A thread on the left and a note on the right, with the decision marked in green', caption: 'A decision, with the notes that led to it.' };
export default function ImageViewerSingle() {
    var _a = useState(false), open = _a[0], setOpen = _a[1];
    return (<PageShell>
      <PageSection gap="xlarge">
        <SectionIntro id="image-viewer-single-intro" name="A decision" statement="The thread and the note, side by side.">
          <Paragraph tone="secondary">Open the picture to read it at full size.</Paragraph>
        </SectionIntro>
        {/* One image: the viewer shows no arrows and no count. */}
        <Grid columns={2}>
          <LightboxThumbnail image={image} onOpen={function () { return setOpen(true); }}/>
        </Grid>
      </PageSection>
      <Lightbox images={[image]} index={0} onIndexChange={function () { }} isOpen={open} onClose={function () { return setOpen(false); }} aria-label="Decision picture"/>
    </PageShell>);
}
