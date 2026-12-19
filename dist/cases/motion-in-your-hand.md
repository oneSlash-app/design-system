# Motion answers the hand: what you hold follows you, and what you open is quick

Something moves because a person pressed, dragged, swiped, dropped or opened it, or went to the next page.

For: a marketing site, an app

## Answer

A thing a person holds moves with the finger, can be caught while it moves, and keeps its speed when they let go. A thing they open is in place in about 0.15 seconds and does not bounce. A drawer or a sheet may take 0.2, because it is also held. What both pages share, such as a header or a row of buttons, stays still while the content moves. Things come from where the person pressed. Every swipe or drag also has a button and a key. Under the reduced-motion setting things land at once. ODS parts already press, spring and open this way, so use the part and add no motion of your own to it.

## Why

Motion that follows the hand tells a person that the app heard them. Motion that plays after the act makes them wait for it, and a person opens a menu many times a day. A control that slides with its page looks like a second copy of the control.

## Do

- Use `Button`, `IconButton`, `MenuItem`, `Tag`, `Card` with a link and `LinkCard`. They give way under the point pressed and spring back.
- Open a menu with `Popover` and pass the button as `anchorEl`. It grows out of the point pressed.
- Use the spring made for the job in your own CSS: `--os-spring-press` for a thing that comes back, `--os-spring-open` for a menu. Each has a time, such as `--os-spring-open-duration`.
- Keep a header, a row of buttons, a tab bar and a title still in a page change. Move only the content between them.
- Give every swipe and drag a button that does the same thing, and a key that reaches it.
- Use `Pager` for pages side by side and `OpenFrom` for a page that opens from its card. Both keep focus and the place in words for you.
- Use `Drawer`, `Toaster`, `ItemList` with `onReorder` or `rowAction`, and `Lightbox` as they are. They follow the finger and close, leave or land by themselves.
- Do the change once, when the person lets go. If the change is not allowed, put the thing back where it was.
- Animate only `transform`, `translate`, `scale`, `opacity` and `clip-path`, so it stays smooth on an ordinary phone.

## Don't

- Do not add a bounce to a menu, a dialog or a page that opens.
- Do not make a person wait for a motion to end before they can press the next thing.
- Do not slide a row of buttons along with the page it belongs to.
- Do not start a swipe at the side edge of a phone. That is where its own back swipe starts.
- Do not put a press or hover motion on something that does nothing.
- Do not use a swipe as the only way to do something.

## Native

Keep the system controls. Their sheets, lists, menus and page changes already follow the finger and keep its speed, so add no gesture of your own to them. For your own content use the same springs: `ODSSpring` on Apple and `OdsSpring` on Android. On Apple, check the reduced-motion setting yourself first. Compose follows it by itself for its own animations. See the case 'Motion stops for a reader who asks'.
