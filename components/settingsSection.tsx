'use client';
import React, { useId } from 'react';
import Heading from './heading';

interface SettingsSectionProps {
  title: string;
  /** One line under the title, in secondary text. */
  description?: string;
  /** The section's controls, in one column. */
  children: React.ReactNode;
  /** `danger` colors the title and the line above with the error colors, for a danger zone. */
  tone?: 'default' | 'danger';
  /** The section's id; the title gets `<id>-title`. Lets a nav link to the section. */
  id?: string;
  /** The title's element. Default 2. */
  level?: 2 | 3 | 4;
}

// A hairline, a title, a description and then the controls. Reads as one block, so it never splits.
export default function SettingsSection({ title, description, children, tone = 'default', id, level = 2 }: SettingsSectionProps) {
  const generated = useId();
  const titleId = id ? `${id}-title` : generated;
  const danger = tone === 'danger';
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={`flex flex-col gap-large border-t pt-large ${danger ? 'border-error-main' : 'border-misc-divider'}`}
    >
      <div className="flex flex-col gap-small">
        <Heading level={level} id={titleId} color={danger ? 'danger' : 'default'}>
          {title}
        </Heading>
        {description && <p className="text-body2 text-fg-secondary">{description}</p>}
      </div>
      <div className="flex flex-col gap-medium">{children}</div>
    </section>
  );
}

interface SettingsColumnsProps {
  children: React.ReactNode;
}

// Sections in one column, two from md up. A grid, so a section is never cut across columns.
export function SettingsColumns({ children }: SettingsColumnsProps) {
  return <div className="grid grid-cols-1 items-start gap-xlarge md:grid-cols-2">{children}</div>;
}

interface SettingsLayoutProps {
  /** The side navigation, a `Navigation`. */
  nav: React.ReactNode;
  /** The open area's content. */
  children: React.ReactNode;
  /** Below md, show the content (`true`) or the nav (`false`). From md up the nav and the content always sit side by side. */
  showContent: boolean;
  /** A Button that goes back to the nav. Shown only below md, above the content. */
  back?: React.ReactNode;
}

// A side nav beside its content from md up. On a phone the nav is the page and an item opens its content, so only one shows at a time.
export function SettingsLayout({ nav, children, showContent, back }: SettingsLayoutProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-xlarge md:grid-cols-[16rem_minmax(0,1fr)]">
      <div className={showContent ? 'hidden md:block' : 'block'}>{nav}</div>
      <div className={`flex-col gap-large ${showContent ? 'flex' : 'hidden md:flex'}`}>
        {back && <div className="md:hidden">{back}</div>}
        {children}
      </div>
    </div>
  );
}

export { SettingsSection };
