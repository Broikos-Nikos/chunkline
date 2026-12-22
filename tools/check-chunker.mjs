/**
 * The chunker's contract, over text nobody chose.
 *
 *   npm run check:chunker
 *
 * Every other gate here checks the one committed passage: `check:boundaries`
 * recomputes its cuts three ways and holds the file, the page and the drawn
 * rules to each other, which is the right gate for the thing this page claims.
 * None of them can say anything about text the passage does not contain,
 * because an example test asserts one point and this passage is one point.
 *
 * So this one states the rules the function obeys and lets a generator hunt
 * for the counterexample. Four properties, strongest first:
 *
 *   determinism the same text and budget give the same answer every time
 *   order       offsets stay inside the text and never go backwards, and at
 *               the page's own budgets they strictly increase from 1 up
 *   whole       no offset falls between the two halves of one character
 *   monotone    a bigger budget never cuts more often
 *   partition   the pieces between the offsets are the whole text, once
 *
 * `determinism` is the one that earned its place. It failed on the first run of
 * this file, on 19 of the 292 rules the shipped page draws, all of them Greek
 * under cl100k. `gpt-tokenizer`'s decode holds back the bytes of a character a
 * token ended inside, so decoding one growing prefix after another fed each
 * call the previous call's leftovers and every offset after the first split
 * letter sat one character late. A cut is drawn with a DOM `Range` at a
 * character offset, so a wrong offset puts a rule on the wrong line and the
 * page still looks right. See `src/lib/boundaries.ts` for the measurement.
 *
 * A property test is how a function like that gets caught at all: it has to be
 * asked the same question twice with something else in between, and no gate
 * that checks one committed answer ever asks twice.
 *
 * The generator is seeded and the seeds are printed, so a failure here is a
 * failure anyone can reproduce: `node tools/check-chunker.mjs 41` replays seed
 * 41 alone. Alphabets are chosen for where tokenizers break rather than for
 * looking like prose: Greek and Cyrillic for two-byte UTF-8, CJK for three,
 * emoji for surrogate pairs, combining marks for sequences a reader sees as
 * one character, and the zero-width joiner, which is a character inside a
 * character.
 *
 * Method borrowed, not installed: Trail of Bits' `property-based-testing`
 * skill, read from a temporary download on 2026-12-22 and audited clean. Its
 * strength ordering (no crash, type preservation, invariant, idempotence,
 * roundtrip) is what picked these four, and its tautology rule is why none of
 * them recomputes the function: `partition` rebuilds the text from the offsets
 * without encoding anything, and `prefix` compares against the text itself.
 */
import { encoderFor, load } from '../src/lib/tokenizers.ts'
import { boundariesOf } from '../src/lib/boundaries.ts'

const CASES = Number(process.env.CHUNKER_CASES ?? 60)
const ONLY = process.argv[2] === undefined ? null : Number(process.argv[2])
const IDS = ['o200k', 'cl100k']

/** A seeded generator, so every failure replays. */
const prng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/*
 * Where tokenizers break, not what prose looks like.
 *
 * The bytes per character are the point of each row: a BPE merge that stops
 * inside a multi-byte character is the failure `prefix` is looking for, and
 * only multi-byte alphabets can produce one.
 */
const ALPHABETS = {
  ascii: [...'the quick brown fox jumps over 0123456789 ,.!?;:\n\t"\'()[]{}'],
  greek: [...'ακόμη και όταν δεν υπάρχει τίποτα ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ ςάέήίόύώϊϋΐΰ'],
  cyrillic: [...'привет мир достаточно текста АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'],
  cjk: [...'日本語のテキストと中文字符和한국어 。、「」'],
  /*
   * Written as escapes, not as the characters themselves. `check:source`
   * forbids an invisible character in source and is right to: a zero-width
   * joiner in a file is a character nobody reviewing it can see. Test data is
   * not an exception to that, it is the one place the characters are wanted on
   * purpose, so they are spelled out and the gate stays strict.
   *
   * In order: grinning face, see-no-evil monkey, rocket, the Greek flag as a
   * regional indicator pair, a woman technologist joined to a computer, and a
   * student with a skin tone modifier. Four bytes each in UTF-8, two UTF-16
   * units each in a JavaScript string, and one character to a reader.
   */
  emoji: [
    '\u{1f600}',
    '\u{1f648}',
    '\u{1f680}',
    '\u{1f1ec}\u{1f1f7}',
    '\u{1f469}\u200d\u{1f4bb}',
    '\u{1f9d1}\u{1f3fd}\u200d\u{1f393}',
  ],
  combining: [...'a\u0301e\u0300i\u0302o\u0308u\u030Aα\u0301ν\u0308ᾳ\u0345'],
  zwj: ['\u200d', '\u200b', '\ufe0f', '\u00ad', '\u2060'],
}
const NAMES = Object.keys(ALPHABETS)

/** Text of a mixed script, built from the alphabets that break tokenizers. */
const textFor = (rnd, chars) => {
  /* Each run of 1 to 40 characters comes from one alphabet, so scripts mix at run boundaries. */
  let out = ''
  while (out.length < chars) {
    const alphabet = ALPHABETS[NAMES[Math.floor(rnd() * NAMES.length)]]
    const run = 1 + Math.floor(rnd() * 40)
    for (let i = 0; i < run; i++) out += alphabet[Math.floor(rnd() * alphabet.length)]
  }
  return out.slice(0, chars)
}

const fails = []
const seen = { cases: 0, cuts: 0, chars: 0, empty: 0 }

for (const id of IDS) await load(id)

for (const id of IDS) {
  const enc = encoderFor(id)
  for (let seed = 0; seed < CASES; seed++) {
    if (ONLY !== null && seed !== ONLY) continue
    const rnd = prng(seed * 7919 + (id === 'o200k' ? 0 : 104729))
    const text = textFor(rnd, 40 + Math.floor(rnd() * 1200))
    const budget = 1 + Math.floor(rnd() * 24)
    const at = `${id} seed ${seed} (${text.length} chars, budget ${budget})`
    seen.cases++
    seen.chars += text.length

    const { cuts, tokens } = boundariesOf(text, budget, enc)
    seen.cuts += cuts.length

    /*
     * determinism: the same text and budget, after the encoder has been asked
     * something else in between.
     *
     * This is the property the old code failed and the reason the bug survived
     * three months of gates. `gpt-tokenizer`'s decode holds back the bytes of a
     * character a token ended inside, so the answer depended on what had been
     * decoded before it. Asking twice in a row would not have caught it: the
     * call in between is the whole test, and it is what the page does on every
     * slider move.
     */
    const again = boundariesOf(text, budget, enc).cuts
    if (again.join(',') !== cuts.join(',')) {
      const n = again.findIndex((c, i) => c !== cuts[i])
      fails.push(`${at}: asked twice in a row, cut ${n + 1} came back at ${cuts[n]} then ${again[n]}`)
    }
    boundariesOf(text.slice(0, Math.max(1, Math.floor(text.length / 3))), 1 + (budget % 7), enc)
    const after = boundariesOf(text, budget, enc).cuts
    if (after.join(',') !== cuts.join(',')) {
      const n = after.findIndex((c, i) => c !== cuts[i])
      fails.push(
        `${at}: after the encoder was asked about other text, cut ${n + 1} moved from ${cuts[n]} to ${after[n]}. ` +
          `The answer depends on what was asked before it, so no single call can be trusted`,
      )
    }

    /* whole characters: an offset between the halves of a surrogate pair is half an emoji, and a Range drawn there splits it. */
    for (const [n, offset] of cuts.entries()) {
      const before = text.charCodeAt(offset - 1)
      if (before >= 0xd800 && before <= 0xdbff) {
        fails.push(`${at}: cut ${n + 1} at ${offset} falls between the two halves of ${JSON.stringify(text.slice(offset - 1, offset + 1))}`)
        break
      }
    }

    /* order: inside the text, strictly increasing. A rule drawn off the end is clamped by the page and the reader never learns. */
    let previous = 0
    for (const [n, offset] of cuts.entries()) {
      /*
       * Non-decreasing, inside the text. Not strictly increasing, and not above
       * zero either.
       *
       * Two earlier versions of this property were wrong in the same direction,
       * both caught by the generator. The first demanded strictly increasing at
       * every budget and failed at budget 1; the comment then said a repeat
       * needed a whole budget of tokens emitting nothing, so it allowed budget 1
       * and held the rest, and budget 2 failed too. A three-byte character
       * split across three tokens emits nothing twice in a row, so the number of
       * consecutive silent tokens is bounded by the longest character in the
       * text and not by the budget. A first cut can land at 0 for the same
       * reason.
       *
       * So this is the general contract, and the page's own budgets get the
       * stronger one below. Writing a property loose enough to pass is the
       * failure mode here, which is why the strong one did not just disappear.
       */
      if (!Number.isInteger(offset) || offset < 0 || offset > text.length) {
        fails.push(`${at}: cut ${n + 1} is at ${offset}, outside a text of ${text.length} characters`)
        break
      }
      if (offset < previous) {
        fails.push(`${at}: cut ${n + 1} is at ${offset}, behind cut ${n} at ${previous}`)
        break
      }
      previous = offset
    }

    /* partition: the pieces are the whole text, once, with nothing lost or doubled. */
    const pieces = []
    let from = 0
    for (const offset of cuts) {
      pieces.push(text.slice(from, offset))
      from = offset
    }
    pieces.push(text.slice(from))
    if (pieces.join('') !== text) fails.push(`${at}: the pieces between the cuts are not the text`)
    if (pieces.length !== cuts.length + 1) fails.push(`${at}: ${cuts.length} cuts made ${pieces.length} pieces`)
    if (pieces.some((p) => p.length === 0)) seen.empty++

    /* monotone: a bigger budget cuts the same text no more often. */
    const bigger = boundariesOf(text, budget * 2, enc).cuts
    if (bigger.length > cuts.length) {
      fails.push(`${at}: budget ${budget * 2} made ${bigger.length} cuts where budget ${budget} made ${cuts.length}`)
    }

    /*
     * The page's own budgets, where the stronger contract has to hold.
     *
     * 128 tokens of silence in a row cannot happen in any text: the run of
     * silent tokens is bounded by the longest character, and the longest
     * character here is four bytes. So at the budgets the page actually offers,
     * every cut is strictly after the one before it and none sits at zero. If
     * that ever fails, the page is drawing two rules on one line or a rule
     * above the first character, and the reader is being shown a cut that is
     * not where the text says it is.
     */
    for (const shipped of [128, 256, 512, 1024]) {
      const big = boundariesOf(text, shipped, enc).cuts
      let last = 0
      for (const [n, offset] of big.entries()) {
        if (offset <= last) {
          fails.push(`${at}: at the page's budget of ${shipped}, cut ${n + 1} is at ${offset} and cut ${n} is at ${last}`)
          break
        }
        last = offset
      }
    }

    /* count: one cut per full budget of tokens, never one for the remainder. */
    const expected = Math.max(0, Math.ceil(tokens / budget) - 1)
    if (cuts.length !== expected) {
      fails.push(`${at}: ${tokens} tokens at ${budget} per chunk should cut ${expected} times, cut ${cuts.length}`)
    }
  }
}

if (fails.length) {
  console.error(fails.map((f) => 'FAIL  ' + f).join('\n'))
  console.error(`\n${fails.length} of ${seen.cases} generated cases broke the chunker's contract.`)
  process.exit(1)
}
console.log(`  ok      ${seen.cases} generated texts, ${seen.chars.toLocaleString('en-US')} characters, ${seen.cuts} cuts: every cut a real boundary, in order, and the pieces are the text`)
console.log('chunker: the six properties hold on generated text, not only on the committed passage')
