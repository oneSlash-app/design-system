# A marketing page asks for one main action, in the same words everywhere

A marketing page asks the visitor to do something: sign up, open the app, buy a plan.

For: a marketing site

## Answer

A page has one main action. It is a primary `Button` with the same label in the header, the hero, the pricing section and the end of the page: 'Sign Up', or 'Sign Up for Pro' on a plan. A second action is a secondary `Button`, or a `Link` that teaches, such as 'See How It Works'. It is never a second primary. Write the label as the move, in Title Case, with short prepositions lowercase. Do not write 'Get Started Free' in one place and 'Try It' in another. The main action and the second action open in the same tab, unless one goes to a store or starts a download. A link to another site, in a list or a footer, uses `external`, as the case 'Site footer' says.

## Why

A visitor who sees three names for one move wonders if they are three moves. One label everywhere tells them where every button goes, and one primary Button tells them which one matters.

## Do

- Give the page one primary `Button`: 'Sign Up'. Use the same label in the header, the hero, the pricing section and the end of the page.
- Name the action for a plan with the plan: 'Sign Up for Pro'. Keep short prepositions lowercase.
- Make a second action a secondary `Button` or a `Link` that teaches: 'See How It Works'.
- Write each label as the move, in Title Case, and use the same words for the same move on every page.
- Name where an action goes when it leaves the site: 'Download the Desktop App'. Keep the main and second action in the same tab, unless one goes to a store or starts a download. Then use `openInNewTab`.
- Put the header's main action in `SiteHeader` as `phoneAction`, as the case 'Site header' says, so it stays in the bar on a phone.
- Use a `Button` with `href` for an action that goes to a page. Use `onClickButton` only for an action that stays on the page.

## Don't

- Do not call one move 'Get Started Free' in one place and 'Try It' in another.
- Do not give a second, different move a primary Button. The header and the hero may both show 'Sign Up'.
- Do not open the main action or the second action in a new tab, unless it goes to a store or starts a download.
- Do not build your own call-to-action button for one section. Use `Button`.
- Do not leave a Button with no action. If it has nowhere to go, it is not on the page yet.

## Native

On Apple an app has no marketing page. A product page in the App Store is the store. On Android the same holds for Google Play.
