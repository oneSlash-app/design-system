// Usage: node dts-order.js <repo>   Emits the .d.ts files with the source files in several orders and reports files that differ.
const path = require('node:path'); const root = path.resolve(process.argv[2]);
const ts = require(path.join(root, 'node_modules/typescript'));
const cfg = ts.getParsedCommandLineOfConfigFile(path.join(root, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => { throw new Error(ts.flattenDiagnosticMessageText(d.messageText, '\n')); } });
const emit = (files) => { const out = {}; const options = { ...cfg.options, incremental: false, tsBuildInfoFile: undefined, emitDeclarationOnly: true, noEmitOnError: false }; const p = ts.createProgram(files, options); p.emit(undefined, (name, text) => { if (name.endsWith('.d.ts')) out[path.relative(root, name)] = text; }); return out; };
const names = cfg.fileNames; const cs = names.slice().sort(); const ci = names.slice().sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const orders = { 'as tsconfig gives': names, 'sorted, case matters (Linux)': cs, 'sorted, case ignored (macOS)': ci, reversed: names.slice().reverse(), 'shuffle 1': shuffle(names), 'shuffle 2': shuffle(names), 'shuffle 3': shuffle(names), 'shuffle 4': shuffle(names) };
console.log('files', names.length, 'first as given:', names.slice(0, 3).map((n) => path.relative(root, n)).join(', '));
const base = emit(names); const differing = {};
for (const [label, files] of Object.entries(orders)) { if (label === 'as tsconfig gives') continue; const out = emit(files); const d = Object.keys(base).filter((k) => out[k] !== base[k]); console.log(label, '->', d.length, 'files differ', d.join(', ')); for (const k of d) { differing[k] ||= []; const a = base[k].split('\n'), b = out[k].split('\n'); a.forEach((line, i) => { if (line !== b[i] && differing[k].length < 2) differing[k].push(`  - ${line.trim().slice(0, 200)}\n  + ${(b[i] || '').trim().slice(0, 200)}`); }); } }
for (const [k, v] of Object.entries(differing)) console.log(k + '\n' + v.join('\n'));
