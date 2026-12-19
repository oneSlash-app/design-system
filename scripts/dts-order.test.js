// The type files must not depend on the order TypeScript reads the source files in.
// An inferred union (`A | B`) is written in the order its members were first seen,
// so a part with no type on its constant can build differently on another machine.
// Fix a failure by naming the type on the constant, as `TextField` and `Button` do.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');

function emit(config, files) {
  const out = {};
  const options = {
    ...config.options,
    incremental: false,
    tsBuildInfoFile: undefined,
    emitDeclarationOnly: true,
    noEmitOnError: false,
  };
  ts.createProgram(files, options).emit(undefined, (name, text) => {
    if (name.endsWith('.d.ts')) out[path.relative(root, name)] = text;
  });
  return out;
}

test('type files are the same whatever order the source files are read in', () => {
  const config = ts.getParsedCommandLineOfConfigFile(path.join(root, 'tsconfig.json'), {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (d) => {
      throw new Error(ts.flattenDiagnosticMessageText(d.messageText, '\n'));
    },
  });
  const given = emit(config, config.fileNames);
  const reversed = emit(config, config.fileNames.slice().reverse());
  const differing = Object.keys(given).filter((name) => given[name] !== reversed[name]);
  assert.deepStrictEqual(differing, [], 'name the type on the exported constant in the source of these files');
});
