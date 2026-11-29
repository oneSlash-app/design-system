# On a phone, a sidebar opens as a drawer and a list opens its detail

A layout with a sidebar, a list beside its detail, or a side pane meets a phone screen.

## Answer

An app's sidebar opens in a `Drawer` from the start side, from a 'Menu' `IconButton` at the start of a top bar that also names the page. `AppShell` does this. The Drawer closes on a choice, on Close, on Escape, on the scrim and when the window widens. A list beside its detail becomes two screens: the list, then the detail with a Back Button named for the list, as `SettingsLayout` does. A side pane takes the whole content area and has Close. It is never squeezed beside the content. A site's links go into the same kind of menu, and one main action may stay in the bar. Nothing is hidden on a phone without a way to reach it. There is no bottom tab bar on the web.

## Why

A drawer keeps the page under it, so closing it puts the person back where they were. A sidebar that replaces the page loses their place, and a link that is hidden with no menu cannot be reached at all.

## Do

- Open the sidebar in a `Drawer` from the start side, from a 'Menu' `IconButton` at the start of a top bar that names the page. Use `AppShell`.
- Close the drawer on a choice, Close, Escape, the scrim and when the window widens past `md`.
- Turn a list beside its detail into two screens on a phone: the list first, then the detail with a Back Button named for the list, such as 'Back to Inbox'.
- Let a side pane take the whole content area on a phone, with a Close button.
- Put a site's links in the same kind of menu, and keep at most one main action in the bar.
- Give every place a way to be reached on a phone, even one that is only a link.

## Don't

- Do not hide a link on a phone without a menu that holds it.
- Do not show a sidebar beside the page on a phone, or squeeze a side pane beside the content.
- Do not replace the page with the sidebar. Open the drawer over it.
- Do not add a bottom tab bar on the web.
- Do not leave a drawer that Escape and a tap outside cannot close.

## Native

On iPhone use a `TabView` or a `NavigationStack` that pushes the detail with the system back button, and a `.sheet` for a short task. On Android use a navigation drawer or a bottom bar, and push the detail with the system back.
