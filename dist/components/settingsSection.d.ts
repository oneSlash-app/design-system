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
export { SettingsSection };
