'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Image from '../../components/image';
import Tag from '../../components/tag';
import { PageSection } from '../../components/layout';
// Stand-ins for pictures of the product. A real page passes screenshots.
var picture = function (shapes, fill) {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270'%3E%3Crect width='480' height='270' fill='%23".concat(fill, "'/%3E").concat(shapes, "%3C/svg%3E");
};
var box = function (x, y, w, h, fill) {
    return "%3Crect x='".concat(x, "' y='").concat(y, "' width='").concat(w, "' height='").concat(h, "' rx='10' fill='%23").concat(fill, "'/%3E");
};
var features = [
    {
        title: 'Channels',
        body: 'A channel for each subject, open to the whole team.',
        src: picture(box(30, 30, 110, 210, 'dfe7ef') + box(160, 40, 200, 34, 'ffffff') + box(220, 92, 220, 34, '2f6b4f') + box(160, 144, 180, 34, 'ffffff'), 'eef2f6'),
        alt: 'A channel with three messages and a list of channels beside it',
    },
    {
        title: 'Task threads',
        body: 'Every task keeps its own replies.',
        src: picture(box(110, 40, 260, 44, 'ffffff') + box(110, 104, 260, 44, 'ffffff') + box(110, 168, 260, 44, 'ffffff') + box(126, 54, 16, 16, '2f6b4f'), 'e6efe9'),
        alt: 'A list of three tasks, the first one done',
    },
    {
        title: 'Notes',
        body: 'Notes and decisions the whole team can search.',
        src: picture(box(140, 30, 200, 210, 'ffffff') + box(164, 60, 110, 12, 'aab8c6') + box(164, 92, 150, 10, 'dfe7ef') + box(164, 116, 130, 10, 'dfe7ef'), 'efe9df'),
        alt: 'A note with a title and three lines',
    },
    {
        title: 'Agent answers',
        body: 'Ask a question and see where the answer came from.',
        pro: true,
        src: picture(box(40, 36, 240, 40, 'ffffff') + box(180, 96, 260, 56, '2f6b4f') + box(40, 172, 300, 56, 'ffffff'), 'e6efe9'),
        alt: 'A question, an answer and the note it came from',
    },
    {
        title: 'Files',
        body: 'Keep a file next to the talk about it.',
        src: picture(box(60, 50, 100, 130, 'ffffff') + box(190, 50, 100, 130, 'ffffff') + box(320, 50, 100, 130, 'dfe7ef'), 'eef2f6'),
        alt: 'Three files side by side',
    },
    {
        title: 'Reports',
        body: 'See each week what got done and what is late.',
        pro: true,
        src: picture(box(80, 150, 50, 80, '2f6b4f') + box(160, 110, 50, 120, '2f6b4f') + box(240, 70, 50, 160, '2f6b4f') + box(320, 130, 50, 100, 'aab8c6'), 'efe9df'),
        alt: 'A bar chart of four weeks',
    },
];
export default function FeatureGridPictures() {
    return (<PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="features" name="Features" statement="Everything your team needs to stay on the same page."/>
        {/* Three across from lg, two on a tablet, one on a phone, with hairlines between the cards. No card is a link, so no picture grows.
            Two features come with the paid plan and say so with a 'Pro' tag beside the title. */}
        <CardGrid columns={3} ruled>
          {features.map(function (f) { return (<Card key={f.title} look="open" picture={<Image src={f.src} alt={f.alt} width={480} height={270}/>} pictureRatio={16 / 9} title={f.title} tag={f.pro ? <Tag variant="contained" size="small" label="Pro"/> : undefined} body={f.body}/>); })}
        </CardGrid>
      </PageSection>
    </PageShell>);
}
