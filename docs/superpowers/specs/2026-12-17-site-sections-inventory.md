# Site sections inventory

Date: 2026-12-17. Status: a record of what the seven sites do today. Nothing is built from it yet.

Read from the source at `origin/main` of each site and checked against the live sites at 1280px wide. jinhwankim.com was added on 2026-12-17 and read from the live site at 1024px, with its classes read from the page. The six home pages were also checked at 390px. The oneSlash homepage has an unpublished 'For teams' section in a local draft. It is listed but not counted.

Counts: 46 home page sections (footers included) and 6 headers for the first six sites. jinhwankim.com adds 2 home page sections, 1 header and 1 project page.

## Page order, top to bottom

| Site | Order |
|---|---|
| oneslash.io (8) | Hero, About, Problem, Products, Approach, Who it's for, FAQ, Closing with footer. Draft only: For teams, before FAQ |
| scindo.one (10) | Hero with app, Works with, Problem, Knowledge strip, Prompts with demo, Scenarios, Setup, Pricing, FAQ, Closing with footer |
| designsystem.oneslash.io (4) | Hero, Four principles, Section links, Footer |
| commentify.one (6) | Hero with app, Features, Agents (picture, setup, tools), Pricing, Closing, Footer |
| aaside.space (7) | Hero with window, Problem, Live dashboard, Features, Pricing, Closing, Footer |
| qt-translator.xyz (11) | Hero with app, Strip of places, Translation, Proofreading, Mac, iPhone, Sync, Privacy, Pricing, Closing, Footer |
| jinhwankim.com (2) | Hero panel with four category tiles, filter tabs over a masonry grid of project cards. No footer |

How a page is framed also differs:

- **Inset panels**: rounded panels 8px from the window edge, taking turns with plain sections (oneSlash).
- **Open**: one flat page color with wide space between sections (Scindo, Commentify, Aaside, ODS docs).
- **Rails**: a centered column with a hairline on each side and between sections (Q/T).
- **Panel, then open**: the hero in a panel, the rest open on the page color (jinhwankim.com).

## Sections by type

"ODS today" names the case that is closest. "Gap" is what it does not cover.

### Header

| Site | Layout | Behavior | Phone |
|---|---|---|---|
| oneSlash | Mark left, two links and a Button right. No bar behind it | Drops in on load. Its colors invert over the dark part of the page. Link letters roll on hover | Links are hidden, with no menu |
| Scindo | Mark and name left, two Buttons right | Glass: 80% page color with blur, hairline below | The same two Buttons |
| ODS docs | Mark left, section tabs centered, icons right | Glass, no hairline | Menu opens a drawer |
| Commentify | Logo left, links centered, 'Sign in' and a Button right | Clear at the top, glass with a hairline after 8px | Links and 'Sign in' are hidden, with no menu |
| Aaside | Name left, links centered, store badge and theme Button right | Fades from clear to 80% color over the first 400px | Links are hidden, with no menu |
| Q/T | Logo left, links centered, language link and a Button right | Glass, hairline below | Links are hidden, with no menu |
| jinhwankim.com | Name left, two links right | Solid, fixed to the top, no hairline. The name scrolls back to the top | The same two links |

ODS today: `site-header`. Gap: glass, clear until scrolled, centered links, language link.

### Hero

| Site | Layout | Extras |
|---|---|---|
| oneSlash | Centered words in an inset panel as tall as the window | Pill above, soft drifting glow at the foot, a bottom row with an app count and 'Scroll down' |
| Scindo | Centered words, then a wide app preview | Dashed rings behind, three actions, a line that removes a doubt, a sidebar that switches scenes |
| ODS docs | A very large mark over centered words, window height | Two actions |
| Commentify | Announcement pill, centered words, then an app window on a gradient | The last words of the heading change on a timer, tabs under the window switch screens |
| Aaside | App icon, centered words, store badge, then a small floating window | Color wash behind, the icon tilts on hover, an arrow points down |
| Q/T | Pill, centered words with a gradient on the last line, two store badges, then the app | Glow behind, a line with the shortcut keys |
| Scindo inner pages | Left words: caption, heading, one line, optional Buttons | Dashed rings behind |
| jinhwankim.com | Left words in a panel: name as the heading, one paragraph, then four category tiles, four across (two on a phone) | Each tile is a picture, a name and a 'Password' tag, and leads to the category page |

ODS today: `landing-hero` (one column, left; split). Gap: centered words, panel, large mark, product below the words, glow, pill with news, store badges, tiles under the words.

### Statement

- oneSlash About: label in a left column that stays while you scroll, a large statement and two columns of text on the right, then three numbered links in full-width rows.
- Scindo Problem and Knowledge: caption, large statement, one paragraph, left aligned.
- Commentify: centered heading in two lines, the second one gray.

ODS today: `SectionIntro`. Gap: label beside the text, centered intro, pill label, numbered link rows.

### Cards that make a point

- oneSlash Problem: two across, icon on top, the fourth card in the accent color and a link.
- oneSlash Approach: four across, number on top, words at the foot.
- Scindo Problem: three across, number on top.
- Aaside Problem: three across, words only.
- Scindo compare 'When to use which': three across with check lists, the middle one in the accent color.

ODS today: `feature-grid` (cards). Gap: numbers, words at the foot, one card in the accent color.

### Features with pictures

- Commentify: nine cards, three across, a small live picture on top of each, 'Pro' tag on some.
- Aaside: six cards, three across, icon and words first, small picture at the foot, 'Pro' tag.
- Q/T bento: two across with large pictures, then four across with small ones, hairlines between, no card color.
- Q/T Privacy: four across, icon and words only, same hairlines.
- ODS docs principles: words beside a picture, sides switch each row, one check line as proof.
- Q/T iPhone: one phone beside a heading and a list of four icon rows.
- Q/T Sync: two devices with a link between them.

ODS today: `feature-grid` (cards; rows). Gap: cards with a picture, hairline grid, device beside a list, two devices.

### Product shown at work

- Scindo hero: an app whose sidebar can be clicked. On a phone, chips pick the scene.
- Scindo Prompts: example questions as Buttons that replay a scripted answer below.
- Scindo Scenarios: tabs and words on the left, a changing panel on the right.
- Scindo docs: five steps on the left, a changing panel on the right, moves on every 4.5 seconds.
- Commentify hero: four app screens that change every 6 seconds, with tabs.
- Commentify Agents: one picture card on a gradient.
- Aaside: a working copy of the dashboard with filters, dates and editing.

ODS today: `product-demo` (still; scripted), `tabbed-panels`. Gap: prompts that play an answer, steps beside a panel, a clickable app.

### Moving strip of cards

- Scindo Knowledge: six cards in a strip wider than the page that scrolls by itself and stops under the pointer or on focus.

ODS today: none.

### Works with

- Scindo: 13 logos with names, no boxes, in rows that wrap.
- Commentify: four logos with names in square boxes.
- Q/T: six icons with names in one ruled row, three across on a phone.

ODS today: none. `feature-grid` says not to fill its grid with logos.

### Product list

- oneSlash: two columns at different heights, tall and wide tiles take turns, tag and one line under each.

ODS today: `product-cards` (grid). Gap: staggered grid.

### Project grid

- jinhwankim.com: filter tabs (All and four categories), then 47 project cards in three columns, two on a phone. Each picture keeps its own shape, so cards end at different heights (masonry). A card goes to the shortest column, so the columns hold 15, 15 and 17. Columns are 16px apart and cards in a column 24px apart. The tabs filter in place.

ODS today: `category-filter` (many) covers the tabs. `blog-index` (cards) is a plain grid. Gap: masonry.

### Cards

The card kinds the seven sites use, apart from the point and feature cards above:

- **Project card** (jinhwankim.com grid and hero tiles): no card color. Picture with rounded corners in its own shape, then the title (body2), the client (caption, quiet color) and a 'Password' tag with a lock. 12px from the picture to the title, 8px between the lines. On hover the picture fades to half. Only the picture is a link, named by its alt text.
- **Demo card** (jinhwankim.com project page): a panel holding a small live mock of the product (a status tag, a line, a mono line with date and name). Under the panel: a small mono label, an h6 heading and body text. Two across.
- **Next card** (jinhwankim.com project page): a full-width panel with the next page's name and an arrow, that fills on hover.

ODS today: `LinkCard` is the next card, class for class. Point and feature cards are built by hand from `Surface`, `Heading` and `Paragraph`. Gap: a picture card with a client line and a lock tag, a demo card.

### Quotes

- oneSlash: three across, quote on top, who said it at the foot.

ODS today: `customer-quotes` covers it.

### Setup

- Scindo: two step cards side by side, tabs per tool and code to copy.
- Commentify: one centered card with an address to copy and a link to the guide.
- ODS docs Get Started: four numbered cards, then a flow of four boxes with arrows.

ODS today: `own-agent-setup`, `code-sample`. Gap: step cards, flow.

### Pricing

- Scindo: three open columns, very large price, features between hairlines, Button last.
- Commentify: two boxes, Pro with an accent border.
- Aaside: two boxes, Pro raised with 'Save 33%', no Buttons.
- Q/T: two boxes, Pro with a gradient border and a '1-week free trial' tag, no Buttons.

ODS today: `pricing-section` (cards). Gap: open columns.

### FAQ

- oneSlash: heading on the left, separate boxes on the right. One open at a time. The box grows over 500ms and the plus turns into a cross.
- Scindo: narrow column, hairlines between. The plus turns into a cross and the answer rises in.
- Q/T Support: separate boxes with the browser's own triangle.

ODS today: `faq` (accordion; open list). Gap: boxes, plus sign, a panel that grows, heading beside the list.

### Closing

- oneSlash: large statement and a Button, joined to the footer in one panel.
- Scindo: the same, joined to the footer. Compare pages and posts also have a closing box.
- Commentify: centered, two lines, two Buttons, a line under them.
- Aaside: centered, one line, store badge.
- Q/T: centered over a glow, mascot on top, two store badges.

ODS today: `page-end` (band; next link). Gap: centered, with glow, joined to the footer.

### Footer

- oneSlash: in a panel. Three columns of links whose letters roll on hover, then a very large logo and name with the legal line.
- Scindo: three columns, then logo, a short line and a badge.
- ODS docs: name and legal line left, one row of links right.
- Commentify: logo, one line and legal links left, three columns right.
- Aaside, Q/T: one row, name or legal line left, links right.

ODS today: `site-footer` (row; columns). Gap: closing words inside, very large logo, rolling links, brand column beside the links.

## Inner pages

| Page | Site | Layout | ODS today |
|---|---|---|---|
| Blog list | Scindo | Opener, count and search, one wide lead card, then three across with made covers | `blog-index`. Gap: lead card |
| Blog post | Scindo | Filterable list of posts beside the article, closing box, newer and older links, back to top | `long-form-page`. Gap: post list, newer and older, back to top |
| Changelog | Scindo | Month tabs that stick and follow the scroll, dated cards on a line | `changelog`. Gap: tabs that follow the scroll |
| Changelog | Commentify | One plain column, newest first | `changelog` covers it |
| Release notes | ODS docs | One plain column with a rule between versions | `changelog` covers it |
| Compare | Scindo | Opener, table with a switch that dims the other side, three cards, closing box | `comparison-page`. Gap: the switch |
| Getting started | Scindo | Opener, steps beside a panel, four link cards | Gap: steps beside a panel |
| Section overview | ODS docs | Side menu, title, picture cards, list of sections | `section-index`, `on-this-page`. Gap: picture cards |
| Legal | Scindo | Section list beside cards | `legal-page` covers it |
| Legal | Commentify, Aaside, Q/T | One plain column | Gap: a legal page with no list |
| Contact | Aaside | Back link, short text, form in a box | `contact-page` covers it |
| Support | Q/T | Note with an address, then questions in boxes | Gap: support page |
| Project page | jinhwankim.com | Category label, large title, lead. A five-across row of facts (company, product, role, period, key metric). One wide picture with a caption. Then sections that each open with a small label over a large statement and body text, followed by one wide picture, two pictures side by side, or two-across demo cards. Numbered decisions ('01', h4, body), not links. A closing with outside links and a next card | `long-form-page` (article), `FactsRow`, `Figure`, `LinkCard`. Gap: statement sections (batch 2), numbered rows that are not links, demo cards |
| Category page | jinhwankim.com | Reached from a hero tile | Not read |

## Motion

| # | What moves | Where |
|---|---|---|
| 1 | Page content blurs behind a glass bar | Scindo, ODS docs, Q/T |
| 2 | The bar goes from clear to glass on scroll | Commentify, Aaside |
| 3 | Words and cards blur and fade as they rise to the header | oneSlash |
| 4 | Headings rise in line by line from behind a mask | oneSlash |
| 5 | Two sections turn from light to dark as you scroll, and the header follows | oneSlash |
| 6 | Blocks fade and rise in, one after another | oneSlash, Scindo, Aaside, Q/T |
| 7 | Letters of a link roll up one by one, like an airport board | oneSlash |
| 8 | A row fills from the edge the pointer came in by | oneSlash |
| 9 | FAQ box grows and the plus turns into a cross | oneSlash. Scindo turns the plus only |
| 10 | Color glow or dashed rings drift slowly | oneSlash, Scindo, Q/T |
| 11 | A strip of cards scrolls by itself | Scindo |
| 12 | Words of the heading change on a timer | Commentify |
| 13 | Screens, steps or scenes change on a timer | Scindo, Commentify, Q/T |
| 14 | A card lifts, an arrow moves, an underline draws, a picture grows on hover | All but Q/T and Aaside |
| 15 | Smooth scroll that replaces the browser's own | oneSlash |
| 16 | Arrow keys jump from section to section | Scindo home |
| 17 | A window floats up and down, an icon tilts | Aaside |

## Found on the way

- Four sites hide the header links on a phone with no menu: oneSlash, Commentify, Aaside, Q/T.
- Q/T is 404px wide in a 390px window, so it can scroll sideways on a phone.
- Aaside and Q/T do not use ODS at all. Their colors, type and Buttons are their own.
- oneSlash gets its motion from GSAP and Lenis, and Aaside from Framer Motion. ODS has neither as a dependency.
- Scindo's arrow keys stop the keyboard from scrolling the home page in small steps.
- jinhwankim.com puts its masonry columns in the page one after another, so a screen reader and the Tab key go down the first column before the second card in the top row.
- jinhwankim.com's header links are Buttons that change the page, so they cannot be opened in a new tab.
- jinhwankim.com already uses ODS parts and tokens throughout.

## Where the sites and released ODS rules disagree

| Rule today | What the sites do |
|---|---|
| `landing-hero`: keep the words left aligned | All six home pages center them |
| `site-footer`: no heading or Button in the footer | oneSlash and Scindo close the page inside the footer |
| `landing-hero`, `motion-can-stop`: do not change heading words on a timer | Commentify does |
| `motion-can-stop`: a 'Pause' a keyboard can reach | Scindo's strip and steps and Commentify's screens have none |
| `feature-grid`: six cards or fewer | Commentify has nine |
| `faq`: no `<details>` | Scindo and Q/T use it |
