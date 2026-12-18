'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import LogoRow from '../../components/logoRow';
import Image from '../../components/image';
import { PageSection } from '../../components/layout';
// Made-up marks stand in for the logos of the tools. All in one color and one size, so no tool stands out.
var mark = function (shape) {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7a8c'%3E".concat(shape, "%3C/svg%3E");
};
// Each tool has a page of its own on this site that says what Acme does with it
var tools = [
    { name: 'Velloway', shape: "%3Ccircle cx='12' cy='12' r='9'/%3E", href: '/works-with/velloway' },
    { name: 'Paperline', shape: "%3Crect x='4' y='4' width='16' height='16' rx='3'/%3E", href: '/works-with/paperline' },
    { name: 'Harbor Mail', shape: "%3Cpath d='M12 3 22 21H2Z'/%3E", href: '/works-with/harbor-mail' },
    { name: 'Fernway', shape: "%3Cpath d='M12 2 22 12 12 22 2 12Z'/%3E", href: '/works-with/fernway' },
];
export default function WorksWithBoxed() {
    return (<PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="works-with" name="Works with" statement="Acme connects to the four tools your team uses most."/>
        {/* Four across from sm, two on a phone. Each box is one link, named by the tool, to a page about it. */}
        <LogoRow layout="boxed" items={tools.map(function (t) { return ({ name: t.name, href: t.href, logo: <Image src={mark(t.shape)} alt="" width={32} height={32}/> }); })}/>
      </PageSection>
    </PageShell>);
}
