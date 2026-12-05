module.exports = {
  id: 'people-row',
  title: 'People on an item',
  kind: 'design',
  level: 'organism',
  area: 'chat',
  surface: ['app'],
  situation: 'A thread or a task shows who is on it, and the person can find out who they all are.',
  options: [
    {
      id: 'stack',
      title: 'Overlapping faces that open a list',
      useWhen: 'Four or more people are on a thread or a task, shown in its header.',
      example: 'stack.tsx',
    },
    {
      id: 'names',
      title: 'Faces beside the names',
      useWhen: 'One to three people are on it, and their names fit.',
      example: 'names.tsx',
    },
  ],
  do: [
    "Use `AvatarStack` for four or more people. Past `max` its last circle counts the rest, such as '+3'.",
    "Make the stack one button with `onClick`, and name it for what it opens: 'Show the 6 people in this thread'.",
    "Open a `<Popover returnFocus aria-label=\"People in this thread\">` from the stack with a `List` of every name and role, such as 'Ben Carter, Admin'. Escape or a click outside closes it, and Escape puts focus back on the stack.",
    "Show one to three people as faces and their names: 'Dana Lee, Ben Carter and Omar Reyes'. Make each face `UserImage decorative`, because the names say who is there.",
    'Keep the same order everywhere, the person who started the item first.',
    "Use the person's name as `userHandle`, so a person with no picture shows their initial.",
  ],
  dont: [
    'Do not put a `Tooltip` on each face. A face is not focusable, so a keyboard or touch cannot reach it.',
    'Do not make a face the only way to know who is there. Name everyone in the list or in text.',
    "Do not list everyone as faces when the row would wrap. Use the stack and its count.",
    'Do not make each face its own button that does something else, such as removing the person.',
  ],
  native: 'On Apple show overlapping images in an `HStack` with negative spacing, as one accessibility element with the names, and a `Menu` or popover that lists everyone. On Android use the same in a `Row`, with a dropdown menu.',
  notBuiltYet: "Scindo's task header shows every member as its own face with a `Tooltip` for the name and role. Faces sit side by side with no overlap and no count. On an open task each face is a button that removes the member, named only by the person's name, not by what it does. The Commentify website overlaps two faces of initials by hand with `-space-x-1.5`.",
  seenIn: [
    { product: 'Scindo', path: 'apps/web/src/components/chat/TaskHeader.tsx' },
    { product: 'Commentify website', path: 'src/components/Landing/Features.tsx' },
  ],
};
