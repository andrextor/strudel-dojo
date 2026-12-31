import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RANGES, startGame } from './game.ts'
import {
  BEATS_PER_BAR,
  buildChart,
  judgePress,
  LEAD_BEATS,
  parsePhrase,
  SONGS,
  starsFor,
} from './songs.ts'

test('every song parses, fits one octave and fills whole bars', () => {
  const [low, high] = RANGES[1]
  for (const song of SONGS) {
    for (const phrase of song.phrases) {
      const notes = parsePhrase(phrase)
      assert.ok(
        notes.every((n) => n.midi >= low && n.midi <= high),
        `${song.id}: ${phrase}`,
      )
      const beats = notes.reduce((sum, n) => sum + n.beats, 0)
      assert.equal(beats % BEATS_PER_BAR, 0, `${song.id}: ${phrase}`)
    }
  }
  assert.throws(() => parsePhrase('H9'))
})

test('by ear each phrase sounds before it is asked; guided goes straight through', () => {
  const song = { id: 'x', title: '', credit: '', bpm: 60, phrases: ['C4 D4 E4:2', 'G4:4'] }
  const guided = buildChart(song, true)
  assert.deepEqual(
    guided.notes.map((n) => n.at),
    [4, 5, 6, 8],
  )
  assert.equal(guided.heard.length, 0)
  const ear = buildChart(song, false)
  assert.deepEqual(
    ear.heard.map((n) => n.at),
    [LEAD_BEATS, 5, 6, 12],
  )
  assert.deepEqual(
    ear.notes.map((n) => n.at),
    [8, 9, 10, 16],
  )
  assert.equal(ear.end, 20)
})

test('a press answers the matching note in its window, else counts as a wrong key', () => {
  const notes = [
    { midi: 60, at: 1, seconds: 0.25 },
    { midi: 62, at: 1.25, seconds: 0.25 },
  ]
  const none = new Set<number>()
  assert.equal(judgePress(notes, none, 0.5, 60), null)
  assert.partialDeepStrictEqual(judgePress(notes, none, 1.05, 60), {
    index: 0,
    hit: true,
    perfect: true,
  })
  assert.partialDeepStrictEqual(judgePress(notes, none, 1.05, 62), {
    index: 1,
    hit: true,
    perfect: false,
  })
  assert.partialDeepStrictEqual(judgePress(notes, none, 1.05, 65), { index: 0, hit: false })
  assert.partialDeepStrictEqual(judgePress(notes, new Set([0]), 1.05, 60), { index: 1, hit: false })
})

test('stars need 50, 80 and 95 percent', () => {
  const at = (hits: number) => starsFor({ ...startGame(), hits }, 100)
  assert.deepEqual([49, 50, 80, 94, 95].map(at), [0, 1, 2, 2, 3])
})
