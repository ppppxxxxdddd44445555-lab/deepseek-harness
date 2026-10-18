/** Check and emit this checkout-owned plugin while keeping Host peers in their own compiler projects. */
import { readdir, rm } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const packageDir = fileURLToPath(new URL('.', import.meta.url));
const sourceDir = resolve(packageDir, 'src');
const outputDir = resolve(packageDir, 'lib');
const configFile = ts.readConfigFile(join(packageDir, 'tsconfig.json'), ts.sys.readFile);
const diagnosticHost = {
  getCanonicalFileName: file => file,
  getCurrentDirectory: () => packageDir,
  getNewLine: () => '\n',
};
if (configFile.error) throw new Error(ts.formatDiagnosticsWithColorAndContext([configFile.error], diagnosticHost));
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, packageDir);
if (parsed.errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(parsed.errors, diagnosticHost));

/** Collect source modules deterministically; declaration files have no runtime output. */
async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await sourceFiles(path));
    else if (entry.isFile() && entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) files.push(path);
  }
  return files;
}

const files = await sourceFiles(sourceDir);
if (files.length === 0) throw new Error('data-access build: no source modules found');
const program = ts.createProgram({
  rootNames: files,
  projectReferences: parsed.projectReferences,
  options: {
    ...parsed.options,
    rootDir: sourceDir,
    outDir: outputDir,
    declarationDir: join(outputDir, 'types'),
    noEmit: false,
    noEmitOnError: true,
    composite: false,
    incremental: false,
    declaration: true,
    declarationMap: false,
    sourceMap: false,
    rewriteRelativeImportExtensions: true,
  },
});
const errors = ts.getPreEmitDiagnostics(program).filter(item => item.category === ts.DiagnosticCategory.Error);
if (errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors, diagnosticHost));
if (relative(packageDir, outputDir) !== 'lib') throw new Error('data-access build: output directory must be this package\'s lib directory');
await rm(outputDir, { recursive: true, force: true });
const emitted = program.emit();
if (emitted.emitSkipped || emitted.diagnostics.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(emitted.diagnostics, diagnosticHost));
console.log(`data-access build: emitted ${files.length} JavaScript modules and declarations to ${outputDir}`);
