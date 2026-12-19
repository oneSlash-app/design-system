import type { ToastInput } from '../components/toaster';
export type ToastItem = {
    id: string;
    type: NonNullable<ToastInput['type']>;
    message: string;
    secondMessage?: string;
    duration: number | null;
};
export declare function addToast(state: ToastItem[], input: string | ToastInput, id: string): ToastItem[];
export declare function removeToast(state: ToastItem[], id: string): ToastItem[];
export declare function visibleToasts(state: ToastItem[]): ToastItem[];
type PauseState = {
    hovered: boolean;
    focused: boolean;
    held?: boolean;
};
type PauseEvent = 'pointerEnter' | 'pointerLeave' | 'focus' | 'blur' | 'hold' | 'letGo';
export declare function pauseReducer(state: PauseState, event: PauseEvent): PauseState;
export declare const isPaused: ({ hovered, focused, held }: PauseState) => boolean;
export declare function announcementText(item: ToastItem): string;
export declare const liveRegionFor: (type: ToastItem["type"]) => "polite" | "assertive";
export {};
