import { inspectProfile } from './profile-inspect.mjs'
/** Install or remove the external Bundle without changing Harness source or artifacts. */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
const root = dirname(dirname(fileURLToPath(import.meta.url)))
const packageRoot = join(root, 'packages', 'dsh-skill-manager')
const [command = 'inspect', ...flags] = process.argv.slice(2)
const acceptedFlag = command === 'setup' ? '--install' : command === 'remove' ? '--remove' : undefined
if (!['setup', 'inspect', 'remove'].includes(command) || flags.length > 1 || (flags.length === 1 && flags[0] !== acceptedFlag)) throw new Error('Use setup [--install], inspect, or remove [--remove]')
const selected = Object.fromEntries(['DSH_CHECKOUT', 'DSH_HOME', 'DSH_PROFILE'].map(key => [key, process.env[key]]))
const cli = selected.DSH_CHECKOUT && join(selected.DSH_CHECKOUT, 'apps/cli/lib/bin.js')
const manifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
console.log(JSON.stringify({ package: manifest.name, packageRoot, ...selected, cliReady: Boolean(cli && existsSync(cli)) }, null, 2))
if (flags.length === 0) {
  console.log(JSON.stringify(inspectProfile(manifest.name, packageRoot, 'dsh-skill-manager.patch-state'), null, 2))
  process.exit(0)
}
for (const [key, value] of Object.entries(selected)) if (!value) throw new Error(`Set ${key} explicitly`)
for (const key of ['DSH_CHECKOUT', 'DSH_HOME']) if (!isAbsolute(selected[key]) || !existsSync(selected[key]) || !statSync(selected[key]).isDirectory()) throw new Error(`${key} must be an existing absolute directory`)
if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/u.test(selected.DSH_PROFILE)) throw new Error('DSH_PROFILE must be a profile name without path separators')
if (!existsSync(cli) || !statSync(cli).isFile()) throw new Error(`Build the selected checkout CLI first: ${cli}`)
function run(args) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit', env: process.env })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
const before = inspectProfile(manifest.name, packageRoot, 'dsh-skill-manager.patch-state')
console.log(JSON.stringify(before, null, 2))
if (command === 'setup') {
  const artifacts = new Set(Object.values(manifest.exports)
    .flatMap(entry => typeof entry === 'string' ? [entry] : Object.values(entry))
    .filter(entry => entry.startsWith('./lib/')))
  for (const artifact of artifacts) {
    const path = join(packageRoot, artifact)
    if (!existsSync(path) || !statSync(path).isFile()) {
      throw new Error(`Missing package artifact ${artifact}; run npm run build with the selected DSH_CHECKOUT and DSH_BUILD_TOOLS before setup`)
    }
  }
  run([cli, 'plugin', '--profile', selected.DSH_PROFILE, 'add', packageRoot])
} else {
  run([cli, 'plugin', '--profile', selected.DSH_PROFILE, 'remove', manifest.name])
}
const after = inspectProfile(manifest.name, packageRoot, 'dsh-skill-manager.patch-state')
console.log(JSON.stringify(after, null, 2))
if (command === 'setup' ? after.status !== 'installed' || !after.matchesCandidate : after.status !== 'missing') {
  throw new Error('Profile operation finished but installation records do not agree; inspect the selected profile before activation')
}
console.log(`${command}: profile updated; Harness source and historical receipts are unchanged; no service restart was performed`)
