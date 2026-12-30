import test from 'node:test'
import assert from 'node:assert/strict'
import { printSheet } from '../src/utils/printSheet.js'

test('opens the browser print dialog once', () => {
  let calls = 0
  assert.equal(printSheet(() => { calls++ }), true)
  assert.equal(calls, 1)
})

test('reports unavailable and failing print APIs without throwing', () => {
  assert.equal(printSheet(null), false)
  assert.equal(printSheet(() => { throw new Error('blocked') }), false)
})
