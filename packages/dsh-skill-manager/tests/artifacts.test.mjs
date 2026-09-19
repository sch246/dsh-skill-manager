/** Published entry and generated Remote consistency checks; run after the owning build. */
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const root = new URL('../', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))
test('every concrete export exists and the browser artifact registers once', () => {
  for (const value of Object.values(manifest.exports)) {
    for (const file of typeof value === 'string' ? [value] : Object.values(value)) {
      if (!file.includes('*')) assert.equal(statSync(new URL(file, root)).isFile(), true, file)
    }
  }
  const registrations = []
  runInNewContext(readFileSync(new URL('lib/client.js', root), 'utf8'), {
    window: { __ModuleLoader__: { load: entry => registrations.push(entry) } },
  })
  assert.equal(registrations.length, 1)
  assert.equal(registrations[0].id, manifest.name)
  const exports = registrations[0].factory(createRequire(new URL('package.json', root)))
  assert.equal(typeof exports.apply, 'function')
})

test('the generated Remote has one owner and exact Session lookup parameters', async () => {
  const { TYPERT_REMOTE } = await import('../lib/typert.remote-client.js')
  assert.equal(TYPERT_REMOTE.package, manifest.name)
  assert.deepEqual(TYPERT_REMOTE.descriptors.map(row => row.method).sort(), [
    'catalogAtStart', 'list', 'setCatalogAtStart', 'setDisabled',
  ])
  for (const row of TYPERT_REMOTE.descriptors) {
    assert.equal(row.namespace, 'skillManager')
    if (row.method.includes('CatalogAtStart') || row.method === 'catalogAtStart') {
      assert.equal(row.parameters[0].wire, 'sessionId')
      assert.equal(row.parameters[0].lookup, 'session')
    }
  }
})
