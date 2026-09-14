/** Rebuild this package's Host adaptations and the declarations its Client consumes. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isAbsolute, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { spawnSync } from 'node:child_process'

const checkout = process.env.DSH_CHECKOUT
if (!checkout || !isAbsolute(checkout)) throw new Error('Set an absolute DSH_CHECKOUT')
const tsc = join(checkout, 'node_modules/typescript/bin/tsc')
const tsdown = join(checkout, 'node_modules/tsdown/dist/run.mjs')
function run(args, cwd = checkout) {
  const result = spawnSync(process.execPath, args, { cwd, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

run([tsc, '-b', 'packages/skill/tool-skill', 'packages/session/session-projection', 'packages/typert/generator', 'packages/api/remotes/tsconfig.host.json'])
const { WorkspaceTypertGenerator } = await import(pathToFileURL(join(checkout, 'packages/typert/generator/lib/types/index.js')))
const generator = new WorkspaceTypertGenerator(checkout)
const assembly = readFileSync(join(checkout, 'packages/api/remotes/src/client/index.ts'), 'utf8')
const names = [...new Set([...assembly.matchAll(/from ['"](@deepseek-ai\/[^'"]+)\/remote['"]/g)].map(match => match[1]))]
for (const artifact of generator.generate(names, ['host'])) {
  const output = join(checkout, artifact.packageRoot, 'lib')
  mkdirSync(output, { recursive: true })
  writeFileSync(join(output, 'typert.host.js'), artifact.js)
  writeFileSync(join(output, 'typert.host.d.ts'), artifact.dts)
  if (artifact.remote) {
    writeFileSync(join(output, 'typert.remote-client.js'), artifact.remote.js)
    writeFileSync(join(output, 'typert.remote-client.d.ts'), artifact.remote.dts)
    writeFileSync(join(output, 'typert.remote-client.d.ts.map'), artifact.remote.dtsMap)
  }
}
run([tsc, '-b', 'packages/client/ui-conversation'])
for (const path of ['packages/core/scope', 'packages/core/session', 'packages/skill/skill', 'packages/skill/tool-skill']) {
  run([tsdown, '--config', fileURLToPath(new URL('./tsdown.host-adaptation.config.mjs', import.meta.url))], join(checkout, path))
}
run([tsdown], join(checkout, 'packages/client/ui-conversation'))
console.log('build-host: complete')
