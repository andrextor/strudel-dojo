import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRng } from '../../lib/random.ts'
import {
  chromaOf,
  fallMs,
  type GameSettings,
  HITS_PER_LEVEL,
  hardestNotes,
  isHit,
  levelOf,
  MAX_LIVES,
  newNoteAt,
  pickTarget,
  poolFor,
  RANGES,
  resolve,
  startGame,
} from './game.ts'

const hit = { hit: true, left: 1 } as const

test('the pool opens with the C triad and grows one note per level', () => {
  assert.deepEqual(poolFor('naturals', 1), [0, 4, 7])
  assert.equal(poolFor('naturals', 5).length, 7)
  assert.equal(poolFor('naturals', 40).length, 7)
  assert.equal(poolFor('all', 1).length, 8)
  assert.equal(new Set(poolFor('all', 5)).size, 12)
  assert.equal(newNoteAt('naturals', 2), 2)
  assert.equal(newNoteAt('naturals', 6), null)
})

test('targets stay on the board, in the pool, and never repeat in a row', () => {
  for (const octaves of [1, 2, 3] as const) {
    for (const notes of ['naturals', 'all'] as const) {
      const settings: GameSettings = { octaves, notes, guided: false }
      const [low, high] = RANGES[octaves]
      const rng = createRng(`${octaves}:${notes}`)
      let previous: number | null = null
      for (let i = 0; i < 200; i++) {
        const level = 1 + (i % 6)
        const midi = pickTarget(settings, level, previous, rng)
        assert.ok(midi >= low && midi <= high)
        assert.ok(poolFor(notes, level).includes(chromaOf(midi)))
        assert.notEqual(midi, previous)
        previous = midi
      }
    }
  }
})

test('the octave only counts when there is more than one', () => {
  assert.equal(isHit(1, 60, 72), true)
  assert.equal(isHit(2, 60, 72), false)
  assert.equal(isHit(2, 60, 60), true)
})

test('a hit scores by speed and combo; a miss costs a life and the combo', () => {
  let s = resolve(startGame(), hit)
  assert.equal(s.score, 100)
  assert.equal(resolve(startGame(), { hit: true, left: 0 }).score, 50)
  for (let i = 0; i < 4; i++) s = resolve(s, hit)
  assert.equal(s.score, 100 * 4 + 200)
  s = resolve(s, { hit: false, target: 65 })
  assert.deepEqual([s.combo, s.bestCombo, s.lives, s.misses], [0, 5, MAX_LIVES - 1, 1])
  assert.deepEqual(hardestNotes(s), ['F'])
})

test('a level up speeds the fall and gives a life back, never above the maximum', () => {
  let s = resolve(startGame(), { hit: false, target: 60 })
  for (let i = 0; i < HITS_PER_LEVEL; i++) s = resolve(s, hit)
  assert.equal(levelOf(s), 2)
  assert.equal(s.lives, MAX_LIVES)
  for (let i = 0; i < HITS_PER_LEVEL; i++) s = resolve(s, hit)
  assert.equal(s.lives, MAX_LIVES)
  assert.ok(fallMs(2) < fallMs(1))
  assert.equal(fallMs(100), 2500)
})
