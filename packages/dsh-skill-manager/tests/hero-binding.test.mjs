/** Artifact-plane checks of the Host's session-maybe props and asynchronous ownership. */
import assert from 'node:assert/strict'
import { after, afterEach, test } from 'node:test'
import { createRequire } from 'node:module'
import path from 'node:path'

assert.ok(path.isAbsolute(process.env.DSH_CHECKOUT ?? ''), 'Set DSH_CHECKOUT to the prepared integration checkout')
const host = createRequire(path.join(process.env.DSH_CHECKOUT, 'package.json'))
const local = createRequire(new URL('../package.json', import.meta.url))
const { JSDOM } = host('jsdom')
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>')
const globals = { window: dom.window, document: dom.window.document, navigator: dom.window.navigator }
const originals = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, value })
after(() => {
  dom.window.close()
  for (const [key, descriptor] of originals) {
    if (descriptor === undefined) delete globalThis[key]
    else Object.defineProperty(globalThis, key, descriptor)
  }
})
const React = local('react')
const { act, cleanup, fireEvent, render, waitFor, within } = host('@testing-library/react/pure')
const { SkillCatalogStartSeat } = await import('../lib/types/client/SkillCatalogStartSeat.js')
afterEach(cleanup)

const props = (sessionId, read, set, blank = true) => ({
  sessionId,
  useSession: select => select(sessionId === undefined ? undefined : { blank }),
  read,
  set,
  t: key => key,
})
const seat = value => React.createElement(SkillCatalogStartSeat, value)

test('main and embedded occurrences write only their supplied Session identity', async () => {
  const reads = []
  const writes = []
  const read = async id => { reads.push(id); return id === 'main' }
  const set = async (...args) => { writes.push(args); return 'saved' }
  const view = render(React.createElement(React.Fragment, null,
    React.createElement('section', { 'data-testid': 'main' }, seat(props('main', read, set))),
    React.createElement('section', { 'data-testid': 'child' }, seat(props('child', read, set))),
  ))
  const main = within(view.getByTestId('main')).getByRole('checkbox')
  const child = within(view.getByTestId('child')).getByRole('checkbox')
  await waitFor(() => { assert.equal(main.disabled, false); assert.equal(child.disabled, false) })
  assert.deepEqual(reads, ['main', 'child'])
  assert.equal(main.checked, true)
  assert.equal(child.checked, false)
  fireEvent.click(child)
  await waitFor(() => assert.equal(child.disabled, false))
  assert.deepEqual(writes, [['child', true]])
  assert.equal(main.checked, true)
})

test('an absent or nonblank Session starts no preference request', () => {
  const unavailable = () => { throw new Error('No request belongs to this occurrence') }
  const view = render(seat(props(undefined, unavailable, unavailable)))
  assert.equal(view.queryByRole('checkbox'), null)
  view.rerender(seat(props('started', unavailable, unavailable, false)))
  assert.equal(view.queryByRole('checkbox'), null)
})

test('a late read cannot replace the newly bound Session choice', async () => {
  const old = Promise.withResolvers()
  const read = id => id === 'old' ? old.promise : Promise.resolve(false)
  const set = async () => 'saved'
  const view = render(seat(props('old', read, set)))
  assert.equal(view.getByRole('checkbox').disabled, true)
  view.rerender(seat(props('new', read, set)))
  await waitFor(() => assert.equal(view.getByRole('checkbox').disabled, false))
  await act(async () => { old.resolve(true); await old.promise })
  assert.equal(view.getByRole('checkbox').checked, false)
})

test('a failed preference request is visible and retry reads its committed value', async () => {
  let fail = true
  const read = async () => { if (fail) throw new Error('unavailable'); return true }
  const view = render(seat(props('main', read, async () => 'saved')))
  await waitFor(() => assert.equal(view.getByRole('alert').textContent, 'seatError'))
  fail = false
  fireEvent.click(view.getByRole('button', { name: 'retry' }))
  await waitFor(() => assert.equal(view.getByRole('checkbox').disabled, false))
  assert.equal(view.getByRole('checkbox').checked, true)
})
