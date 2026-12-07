export declare function peopleLabel(names: string[]): string;
export interface PersonLike {
    id: string;
    name: string;
    email?: string;
}
export declare function looksLikeEmail(text: string): boolean;
export declare function matchPeople<P extends PersonLike>(people: P[], query: string, picked?: string[], max?: number): P[];
export declare function pastedAddresses(text: string): string[] | null;
