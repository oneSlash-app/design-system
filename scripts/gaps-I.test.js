// Group I: TimeStamp timeZone. A time that names its zone reads the same on every computer.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { dist, htmlWhenReady } = require('./compile-dist');

const TimeStamp = require(path.join(dist, 'components', 'timeStamp.jsx')).default;
const h = React.createElement;
const stamp = (props) => renderToStaticMarkup(h(TimeStamp, { createdAt: '2026-11-16T22:40:00Z', dateFormat: 'written', ...props }));
// Runs `run` as a computer in each zone would, then puts the zone back
const inZones = async (zones, run) => {
  const before = process.env.TZ;
  try {
    for (const zone of zones) {
      process.env.TZ = zone;
      await run(zone);
    }
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
};

test('TimeStamp timeZone prints the time in that zone, whatever the computer is set to', async () => {
  await inZones(['UTC', 'America/Chicago', 'Asia/Tokyo'], () => {
    assert.match(stamp({ timeZone: 'America/Los_Angeles' }), />Nov 16, 2026, 2:40 PM</);
    assert.match(stamp({ timeZone: 'America/Los_Angeles', hourCycle: '24' }), />Nov 16, 2026, 14:40</);
    assert.match(stamp({ timeZone: 'Asia/Tokyo' }), />Nov 17, 2026, 7:40 AM</);
    assert.match(stamp({ timeZone: 'America/Los_Angeles', dateFormat: 'absolute' }), />11\/16\/2026 Mon 14:40</);
    assert.match(stamp({ timeZone: 'Asia/Tokyo', dateFormat: 'absolute', data: 'date' }), />11\/17\/2026 Tue</);
    // Midnight is 12:05 AM and 00:05, never 24:05
    assert.match(stamp({ createdAt: '2026-11-16T08:05:00Z', timeZone: 'America/Los_Angeles' }), />Nov 16, 2026, 12:05 AM</);
    assert.match(stamp({ createdAt: '2026-11-16T08:05:00Z', timeZone: 'America/Los_Angeles', hourCycle: '24' }), />Nov 16, 2026, 00:05</);
  });
});

test('TimeStamp without timeZone still prints the time of the computer it runs on', async () => {
  await inZones(['UTC', 'Asia/Tokyo'], (zone) => {
    assert.match(stamp({}), zone === 'UTC' ? />Nov 16, 2026, 10:40 PM</ : />Nov 17, 2026, 7:40 AM</);
  });
});

test('audit-log prints the same Pacific times on every computer', async () => {
  const Example = require(path.join(dist, 'cases', 'audit-log', 'table.jsx')).default;
  const seen = [];
  await inZones(['UTC', 'America/Chicago', 'Asia/Tokyo'], async () => {
    const out = await htmlWhenReady(h(Example));
    assert.match(out, />Nov 16, 2026, 12:40 PM</);
    seen.push(out.match(/>[A-Z][a-z]{2} \d+, 2026, [\d:]+ [AP]M</g).join());
  });
  assert.equal(new Set(seen).size, 1);
});
