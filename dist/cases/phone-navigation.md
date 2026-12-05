# On a phone, a sidebar opens as a drawer and a list opens its detail

A layout with a sidebar, a list beside its detail, or a side pane meets a phone screen.

For: a marketing site, an app

## Answer

An app's sidebar opens in a `Drawer` from the start side, from a 'Menu' `IconButton` at the start of a top bar that names the place. `AppShell` does this. The Drawer closes on a choice, on Close, on Escape, on the scrim and when the window widens. A list beside its detail becomes two screens: the list, then the detail with a Back Button named for the list, as `SettingsLayout` does. A settings nav is such a list. A side pane takes the whole content area and has Close. It is never squeezed beside the content. A site's links go into the same kind of menu, and one main action may stay in the bar. Nothing is hidden on a phone without a way to reach it. There is no bottom tab bar on the web.

## Why

A drawer opens over the page, so the person still sees where they are, and closing it puts them back on the same page. One drawer, built into `AppShell`, works the same way in every app.

## Do

- Open the sidebar in a `Drawer` from the start side, from a 'Menu' `IconButton` at the start of a top bar that names the place. Use `AppShell`.
- Close the drawer on a choice, Close, Escape, the scrim and when the window widens past `md`.
- Turn a list beside its detail into two screens on a phone: the list first, then the detail with a Back Button named for the list.
- Let a side pane take the whole content area on a phone, with a Close button.
- Put a site's links in the same kind of menu, and keep at most one main action in the bar.
- Give every place a way to be reached on a phone, even one that is only a link.

## Don't

- Do not hide a link on a phone without a menu that holds it.
- Do not show a sidebar beside the page on a phone, or squeeze a side pane beside the content.
- Do not replace the page with the app's sidebar. Open the drawer over it. A settings nav is a list beside its detail, so it is the first screen on a phone.
- Do not add a bottom tab bar on the web.
- Do not leave a drawer that Escape and a tap outside cannot close.

## Native

On iPhone use a `TabView` or a `NavigationStack` that pushes the detail with the system back button, and a `.sheet` for a short task. On Android use a navigation drawer or a bottom bar, and push the detail with the system back.
