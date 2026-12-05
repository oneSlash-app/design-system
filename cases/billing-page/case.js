module.exports = {
  id: 'billing-page',
  title: 'Billing page',
  kind: 'design',
  level: 'page',
  area: 'dashboard',
  surface: ['app'],
  situation: 'A workspace pays for a plan. One page says what it pays for, what it has used, how it pays and what it has paid.',
  options: [
    {
      id: 'self-serve',
      title: 'An admin pays here',
      useWhen: 'The person who manages billing changes the plan, the card and the cancel on this page.',
      example: 'self-serve.tsx',
    },
    {
      id: 'billed-elsewhere',
      title: 'Billed elsewhere',
      useWhen: 'An app store bills the plan, or another person pays for it, so this page only says who pays and where to change it.',
      example: 'billed-elsewhere.tsx',
    },
    {
      id: 'trial',
      title: 'A free trial',
      useWhen: 'The workspace is in a free trial of a paid plan.',
      example: 'trial.tsx',
    },
  ],
  do: [
    "Follow the rule 'A number shows its unit and never shows 0 for unknown'.",
    "Put these `SettingsSection`s in this order under a `TitleBar` named 'Billing': Plan, Usage, Payment method, Invoices. The danger section, if any, comes last.",
    "Show in Plan the plan's name, its price, 'Renews on Dec 1, 2026.' and one 'Change Plan' Button. The price names its unit: '$8.00 per member per month'.",

    "Show the usage as the case 'Usage against limits' says, and the payment method as the case 'Payment method' says.",
    "Show the last three invoices in a short table with a Download link on each row, and a 'See All Invoices' link to the case 'Invoices'.",
    "Show a plan that ends as a `warning` dot `Tag` 'Canceling'. Add the line 'Pro ends on Dec 1, 2026.' and a primary 'Resume Plan' Button in place of 'Change Plan'.",

    "Show a payment that failed as an `error` inline `Alert` at the top, with the date to fix it by: 'Your last payment did not go through. Update the payment method by Nov 30, 2026 to keep Pro.'",
    "Add an error dot `Tag` 'Past due' by the plan name.",

    "Put 'End plan' in a `SettingsSection tone=\"danger\"` as the case 'Danger zone' says. Confirm 'End Plan' in a small `Modal` that says what stays on until when and what is kept. It is confirmed because paid features stop on a date the person must see.",

    "Show a person who cannot change billing every section as text, with no Buttons, and one line: 'Only admins can change billing.'",
    "Say who pays and where for a plan billed elsewhere: 'Ben Carter pays for this plan through an app store.' Say who can change it.",
    'Leave out every control, price, card and invoice on a plan billed elsewhere.',

    "Show a status as the case 'Status in a row' says: 'Past due' and 'Canceling' as dots, 'Paid' as text.",

    'Say the day a trial ends and the amount charged then, with how it is counted.',
    "Show a trial as a grey dot `Tag` 'Trial' by the plan name, as the case 'Status in a row' says. Then say 'Acme is on a free trial of Pro until Dec 1, 2026.' and 'Then Acme pays $24.00 each month: 3 members at $8.00 per member per month.'",
    "Offer a primary 'Add Payment Method' when a trial has no card. With a card, say 'Your card is charged $24.00 on Dec 1, 2026.' and offer a tertiary 'End Trial'.",
    "Confirm 'End Trial' in a small `Modal` titled 'End Trial': 'Acme moves to Free now. Nothing is charged.' 'Cancel' comes first, as the rule 'A confirm says exactly what will happen' says.",
  ],
  dont: [
    "Do not collect or show a card number. A card is only 'Visa ending in 4821', and it changes on the payment provider's own page.",
    'Do not show Change Plan, Update or End Plan to someone who cannot use them. Show the text and the line that says who can.',
    'Do not leave a failed payment without the date it must be fixed by.',
    'Do not end the plan on the first click. Ask in a Modal first.',
    "Do not name the action 'Cancel Plan' or 'Cancel Trial'. It would sit beside 'Cancel' in the confirm.",
    "Do not show a plan billed elsewhere with a 'Change Plan' Button that does nothing. Say where to change it.",
    "Do not write 'Canceled' for a plan that is still on. Say 'Canceling' and when it ends.",
    "Do not say 'Your trial ends soon' with no date or no amount.",
  ],
  native: 'On Apple a plan bought in the app is managed in the system subscription sheet. Show who pays and open that sheet from one Button, never a card form.',
  notBuiltYet: "Verified at origin/main. Scindo's web billing page (apps/web/src/components/billing/BillingSettings.tsx) has Payment Method and Payments sections and no Usage section or renewal date: usage sits inside the current plan's card. Its 'Past Due' and 'Canceling' dot Tags have no color and sit in a bare row, with no Alert and no date to fix by. It offers 'Resume Subscription' but has no cancel section: moving to Free is the cancel. A member's read-only view hides the controls and says nothing. For a plan billed through an app store it shows a plain heading and a paragraph that names whose Apple ID pays, with no controls, which the case keeps. The Apple plan sheet (apps/apple/Shared/Views/PlanSheet.swift) says 'Only workspace admins can manage billing.' and names who pays. Scindo counts a trial as an active plan (BillingSettings.tsx treats `trialing` like `active`), so the page never says a trial is on, the day it ends or what is charged then. Commentify's subscription page (src/app/(main)/settings/[[...user-profile]]/Subscription.tsx) has only Plan cards and Payment history: no usage, no payment method, no renewal date and no resume.",
  seenIn: [
    { product: 'Scindo', path: 'apps/web/src/components/billing/BillingSettings.tsx' },
    { product: 'Scindo', path: 'apps/apple/Shared/Views/PlanSheet.swift' },
    { product: 'Commentify', path: 'src/app/(main)/settings/[[...user-profile]]/Subscription.tsx' },
  ],
};
