// Tells a table's rows and cells that the table stacks on a phone (`TableContainer stackOnPhone`).
// Kept out of the public API (index.ts and the package exports do not reach internal/).
import { createContext } from 'react';

export const TableStackContext = createContext(false);
