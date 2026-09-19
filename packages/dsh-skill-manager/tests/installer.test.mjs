/** A successful CLI exit must not hide missing or stale profile records. */
import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'

function fixture(t, { exports = {}, staleBundle = false, residualLink = false } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), 'skill-manager-installer-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const checkout = path.join(root, 'host')
  const home = path.join(root, 'home')
  const pkg = path.join(root, 'packages/dsh-skill-manager')
  for (const directory of [path.join(root, 'scripts'), path.join(checkout, 'apps/cli/lib'), home, pkg]) mkdirSync(directory, { recursive: true })
  for (const name of ['plugin.mjs', 'profile-inspect.mjs']) copyFileSync(new URL(`../../../scripts/${name}`, import.meta.url), path.join(root, 'scripts', name))
  writeFileSync(path.join(root, 'package.json'), JSON.stringify({ type: 'module' }))
  writeFileSync(path.join(pkg, 'package.json'), JSON.stringify({ name: '@deepseek-ai/dsh-skill-manager', exports }))
  writeFileSync(path.join(checkout, 'apps/cli/lib/bin.js'), 'console.log("fixture-cli-completed")\n')
  if (residualLink) {
    const directory = path.join(home, 'profiles/web/node_modules/@deepseek-ai')
    mkdirSync(directory, { recursive: true })
    symlinkSync(pkg, path.join(directory, 'dsh-skill-manager'), process.platform === 'win32' ? 'junction' : 'dir')
  }
  if (staleBundle) {
    mkdirSync(path.join(home, 'profiles/web'), { recursive: true })
    writeFileSync(path.join(home, 'profiles/web/package.json'), JSON.stringify({ dsh: { profile: { bundles: ['@deepseek-ai/dsh-skill-manager'] } } }))
  }
  return (operation, flag) => {
    const result = spawnSync(process.execPath, [path.join(root, 'scripts/plugin.mjs'), operation, flag], {
      encoding: 'utf8', timeout: 30_000,
      env: { ...process.env, DSH_CHECKOUT: checkout, DSH_HOME: home, DSH_PROFILE: 'web' },
    })
    assert.ifError(result.error)
    assert.equal(result.signal, null)
    return result
  }
}

test('setup refuses a missing exported artifact before invoking the CLI', t => {
  const result = fixture(t, { exports: { '.': './lib/index.js' } })('setup', '--install')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Missing package artifact/)
  assert.doesNotMatch(result.stdout, /fixture-cli-completed/)
})

test('setup rejects a successful CLI that leaves installation records absent', t => {
  const result = fixture(t)('setup', '--install')
  assert.equal(result.status, 1)
  assert.match(result.stdout, /fixture-cli-completed/)
  assert.match(result.stderr, /installation records do not agree/)
})

test('removal rejects a stale Bundle even when the CLI succeeds', t => {
  const result = fixture(t, { staleBundle: true })('remove', '--remove')
  assert.equal(result.status, 1)
  assert.match(result.stdout, /fixture-cli-completed/)
  assert.match(result.stderr, /installation records do not agree/)
})

test('removal accepts independently absent installation records', t => {
  const result = fixture(t)('remove', '--remove')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /"status": "missing"/)
})

test('removal reports an orphan link without treating it as profile membership', t => {
  const result = fixture(t, { residualLink: true })('remove', '--remove')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /"status": "missing"/)
  assert.match(result.stdout, /"residualEntry": true/)
  assert.match(result.stdout, /unreferenced node_modules entry remains resolvable/)
  assert.doesNotMatch(result.stdout, /Profile dependency is missing/)
})
