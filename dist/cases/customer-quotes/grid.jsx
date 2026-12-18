'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Quote from '../../components/quote';
import Line from '../../components/line';
import { Grid, PageSection, Stack } from '../../components/layout';
// Made-up customers. A real page shows the customer's own words, with their yes.
var quotes = [
    {
        name: 'Mia Park',
        role: 'Head of Support',
        company: 'Harbor Studio',
        words: 'We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands.',
    },
    {
        name: 'Leo Grant',
        role: 'Engineering Manager',
        company: 'Tindrel Labs',
        words: 'A new engineer searched our notes on day one and found why we chose the queue we use. Nobody had to explain it again.',
    },
    {
        name: 'Ana Silva',
        role: 'Founder',
        company: 'Cedar Works',
        words: 'I ask the agent a question and it links the message it used. I can check the answer in one click.',
    },
];
export default function CustomerQuotesGrid() {
    return (<PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="customers" name="What customers say" statement="Three teams that moved their work into Acme."/>
        {/* Three across from md, one under the other on a phone. All three show at once: nothing slides or rotates. */}
        <Grid columns={3} gap="xlarge" align="start">
          {quotes.map(function (q) { return (<Stack key={q.name} gap="large">
              <Line />
              {/* A medium Quote puts the person first, so the three names line up when the quotes differ in length. */}
              {/* The role and the company each take a line, so a long one wraps in no column. */}
              <Quote words={q.words} name={q.name} detail={[q.role, q.company]}/>
            </Stack>); })}
        </Grid>
      </PageSection>
    </PageShell>);
}
