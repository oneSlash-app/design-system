// Mention: a name in running text that points at a person or the agent.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist } = require('./compile-dist');

const Mention = require(path.join(dist, 'components', 'mention.jsx')).default;
const h = React.createElement;
const html = (props) => renderToStaticMarkup(h(Mention, props));

test('Mention is a span with @ before the name, on a quiet fill', () => {
  const markup = html({ name: 'Ben Carter' });
  assert.match(markup, /^<span class="[^"]*bg-background-accent200 text-fg-primary font-medium[^"]*">@Ben Carter<\/span>$/);
  assert.match(markup, /box-decoration-clone/, 'the fill wraps with the line');
  assert.doesNotMatch(markup, /sr-only/);
});

test("a Mention of the reader has the accent fill, heavier text and hidden '(you)'", () => {
  const markup = html({ name: 'Dana Lee', self: true });
  assert.match(markup, /bg-accent-main text-accent-contrast font-semibold/);
  assert.doesNotMatch(markup, /bg-background-accent200/);
  assert.ok(markup.endsWith('@Dana Lee<span class="sr-only"> (you)</span></span>'));
});

test('a Mention with href is a link with a focus ring; without it there is no link', () => {
  const inApp = html({ name: 'Omar Reyes', href: '/people/omar-reyes' });
  assert.match(inApp, /^<a class="[^"]*hover:underline[^"]*focus-visible:outline[^"]*" href="\/people\/omar-reyes">@Omar Reyes<\/a>$/);
  const outside = html({ name: 'Omar Reyes', href: 'https://acme.example/omar' });
  assert.match(outside, /^<a href="https:\/\/acme\.example\/omar" class="[^"]*">@Omar Reyes<\/a>$/);
  assert.doesNotMatch(html({ name: 'Omar Reyes' }), /<a /);
});
