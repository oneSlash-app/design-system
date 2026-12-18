'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import LogoRow from '../../components/logoRow';
import Image from '../../components/image';
import { PageSection } from '../../components/layout';
// Made-up marks stand in for the logos of the tools. All in one color and one size, so no tool stands out.
var shapes = [
    "%3Ccircle cx='12' cy='12' r='9'/%3E",
    "%3Crect x='4' y='4' width='16' height='16' rx='3'/%3E",
    "%3Cpath d='M12 3 22 21H2Z'/%3E",
    "%3Cpath d='M12 2 22 12 12 22 2 12Z'/%3E",
    "%3Cpath d='M12 2 21 8V16L12 22 3 16V8Z'/%3E",
    "%3Cpath d='M3 4h18v6H3zM3 14h18v6H3z'/%3E",
];
var mark = function (i) {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7a8c'%3E".concat(shapes[i], "%3C/svg%3E");
};
var tools = ['Velloway', 'Paperline', 'Harbor Mail', 'Fernway', 'Quillbase', 'Tallow'];
export default function WorksWithRuled() {
    return (<PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="works-with" name="Works with" statement="Acme works where your words already are."/>
        {/* Six tools in one row with hairlines between, three across on a phone. A longer list goes in wrap or boxed. */}
        <LogoRow layout="ruled" items={tools.map(function (name, i) { return ({ name: name, logo: <Image src={mark(i)} alt="" width={28} height={28}/> }); })}/>
      </PageSection>
    </PageShell>);
}
