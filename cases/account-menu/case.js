module.exports = {
  id: 'account-menu',
  title: 'Account menu',
  kind: 'design',
  level: 'organism',
  area: 'menu',
  situation: 'A person opens a menu for their own account to change settings, get help or log out.',
  options: [
    {
      id: 'menu',
      title: 'Avatar and name with a menu',
      useWhen: 'The product has an account, and its header or sidebar has room for a name.',
      example: 'menu.tsx',
    },
  ],
  do: [
    "Use a small tertiary `Button` whose label is the person's name, with their `UserImage` as `decoIcon`: `decoIcon={<UserImage userHandle={name} size={20} decorative />}`.",
    "Make the avatar `decorative`. It sits beside the same name, so a screen reader reads the name once.",
    "Give the Button an `aria-label` that starts with the visible name: 'Dana Lee, account menu'.",
    'Set `aria-haspopup="menu"` and `aria-expanded` on the Button, and `state="selected"` while the menu is open.',
    "Open `<Popover returnFocus>` around `<Menu navigable aria-label=\"Account\">` with 'Settings' and 'Help', then a `Line`, then 'Log Out' last.",
    "Use `onClick` items. A navigable menu's arrow keys skip an item with `href`.",
    "Leave 'Log Out' a plain item. It destroys nothing.",
    "Confirm 'Log Out' as the case 'Log-out confirm' says, in a small Modal. 'Cancel' puts focus back on the Button.",
  ],
  dont: [
    'Do not show only the avatar as the trigger when the name fits. The name says whose account it is.',
    "Do not give the avatar its own name beside the same name.",
    "Do not use 'Sign Out'. The words are 'Log In' and 'Log Out'.",
    "Do not give 'Log Out' `color=\"danger\"`.",
    'Do not open the menu when the page loads.',
  ],
  native: "On Apple use a toolbar `Menu` with a `Label` of the person's name, or the sidebar's account row. Put 'Log Out' last, and leave out the `.destructive` role. On Android use an avatar `IconButton` with a `DropdownMenu`.",
  notBuiltYet: "Commentify opens a menu from the avatar and name, but it is not navigable and does not give focus back, and its last item says 'Sign Out'. Commentify admin shows two text Buttons in a Popover instead of a menu, with the same 'Sign Out'.",
  seenIn: [
    { product: 'Commentify', path: 'src/components/layout/Navbar.tsx' },
    { product: 'Commentify admin', path: 'src/components/NavBar.tsx' },
  ],
};
