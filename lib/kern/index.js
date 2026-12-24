// Geschrieben von crystallography-common (tools/sync.mjs --kern): Einstieg in symcrys für Browser und Node.
await import(globalThis.process?.versions?.node ? './dist/node.js' : './dist/index.js');
export * from './dist/symcrys.js';
