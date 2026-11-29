import React from 'react';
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
export default function SettingsSection({ title, description, children, tone, id, level }: SettingsSectionProps): React.JSX.Element;
interface SettingsColumnsProps {
    children: React.ReactNode;
}
export declare function SettingsColumns({ children }: SettingsColumnsProps): React.JSX.Element;
interface SettingsLayoutProps {
    /** The side navigation, a `Navigation`. */
    nav: React.ReactNode;
    /** The open area's content. */
    children: React.ReactNode;
    /** Below md, show the content (`true`) or the nav (`false`). From md up the nav and the content always sit side by side. */
    showContent: boolean;
    /** A Button that goes back to the nav. Shown only below md, above the content. */
    back?: React.ReactNode;
    /**
     * The nav column from md up: `narrow` (16rem, default) for a settings nav, `wide` (22rem) for a list of rows beside its detail.
     * Below md a `wide` list is the whole screen: it drops its divider, and its open row (the one with `aria-current`) does not look selected.
     */
    navWidth?: 'narrow' | 'wide';
}
export declare function SettingsLayout({ nav, children, showContent, back, navWidth }: SettingsLayoutProps): React.JSX.Element;
export { SettingsSection };
