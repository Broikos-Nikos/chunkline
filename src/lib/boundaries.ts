import type { Encoder } from './tokenizers'

/**
 * Where a chunker cuts, as character offsets into the text it cut.
 *
 * This was four lines inside `main.ts` until 2026-12-22, which is why it had no
 * test of its own: the only seam into it was the page, and the page can only be
 * asked about the one passage it ships. A property test needs to call it with
 * text nobody chose, so the calculation moved out here and `main.ts` imports
 * it. The move is also what found the bug below.
 *
 * ## What it used to do, and why that was wrong
 *
 * The old version decoded a growing prefix of the ids once per cut:
 *
 *     for (let i = budget; i < ids.length; i += budget)
 *       cuts.push(enc.decode(ids.slice(0, i)).length)
 *
 * `gpt-tokenizer` 4.0.0 shares a single `TextDecoder` across every call and
 * feeds it `{ stream: true }` without ever flushing it. A BPE token is a run of
 * bytes, not a character, so a prefix of the ids can end in the middle of a
 * two-byte Greek letter; those bytes stay inside the decoder and arrive at the
 * front of whatever is decoded next, anywhere on the page. Everything after
 * them sits one character late.
 *
 * `tokenlab/src/lib/segment.ts` has that paragraph in its header, written on
 * 2026-09-25, the day this project was published. It assembles bytes itself
 * with a decoder it owns, because an earlier version of it grew a run of ids
 * and decoded after every token, and the first line of the Odyssey came back
 * with characters in it that nobody had typed. The same four lines were written
 * here on the same day and nothing carried the lesson across: the two projects
 * share a workspace, a house shape and an author, and neither shares a
 * tokenizer wrapper. Measured on the committed Greek passage with cl100k at tick 246, counting the
 * offsets that were not the length of any prefix of the text:
 *
 *     budget 128   10 of 83 cuts
 *     budget 256    6 of 41
 *     budget 512    2 of 20
 *     budget 1024   1 of 10
 *
 * English never showed it and o200k never showed it, which is why it lived here
 * for three months: both spend whole tokens on whole characters most of the
 * time, and cl100k spends about one token per Greek letter, so cl100k on Greek
 * is where a token ends mid-letter often enough to see. That is the half of the
 * page the argument rests on.
 *
 * The same call made twice returns different answers depending on what was
 * decoded before it, so this was never a rounding question. `decode(256)` on
 * that passage is 285 characters on its own and 286 straight after `decode(128)`.
 *
 * ## What it does now
 *
 * One pass, one token at a time, accumulating the text as it goes, over bytes
 * and through a decoder this function makes for itself. That is the stream a
 * decoder is built for: the bytes it holds back are completed by the next
 * token, the accumulated string is always the text decoded so far, and the
 * length of it at a budget multiple is a real character offset. Token by token
 * the whole passage decodes back to itself exactly.
 *
 * ## The second half of the same bug, found by the auditor on 2026-12-24
 *
 * The first fix kept `enc.decode([id])`, which is still the library's shared
 * decoder. Inside this function that is harmless, because the loop starts at
 * the first token and ends on the last, so the decoder is flushed by the time
 * it returns and every run of it agrees with every other. That is exactly why
 * the determinism property could not see what was left: it compares this
 * function with itself.
 *
 * What it could not see is a partial decode from anywhere else on the page
 * landing before the first token of this one. Measured by the auditor: one
 * `decode` of a single id belonging to a split letter, called before
 * `boundariesOf`, moves **278 of 292 cuts**. Nothing on the page does that
 * today, so this was latent rather than live, and a latent dependence on what
 * the rest of the page happened to decode first is not a thing to leave in a
 * function that draws rules on text.
 *
 * `enc.tokenBytes(id)` is the fix: the bytes of one token, assembled by a
 * `TextDecoder` created in this call and dropped when it returns. Nothing
 * outside can leave bytes in it and it leaves none anywhere else, so the class
 * of bug is gone rather than quiet. `tokenlab` has worked this way since
 * 2026-09-25.
 *
 * A cut can still land between the bytes of one character, and then the offset
 * is after that character's last whole one, because a rule is drawn at a
 * character and there is nowhere else to put it. This file does not count those:
 * the first attempt counted tokens that decoded to nothing, which gives 1, 1, 0
 * and 0 at the four budgets and does not agree with anything else measured here,
 * so it was a guess at a signal rather than a measurement of one. The figures
 * above are the old offsets that were wrong, which is a different thing and the
 * one that was verified.
 *
 * The contract `tools/check-chunker.mjs` holds this to, over generated text
 * rather than over the committed passage:
 *
 *   prefix      every offset is the length of a real prefix of the text
 *   order       the offsets strictly increase and stay inside the text
 *   monotone    a bigger budget never cuts more often
 *   partition   the pieces between the offsets are the whole text, once
 *   determinism the same text and budget give the same answer every time
 *
 * Determinism is in that list because of this bug and not as a formality. The
 * old code failed it, and a function whose answer depends on what was asked
 * before it cannot be tested by asking it once.
 */
export function boundariesOf(
  text: string,
  budget: number,
  enc: Encoder,
): { cuts: number[]; tokens: number } {
  const ids = enc.encode(text)
  const cuts: number[] = []

  /* A decoder this call owns, made here and dropped at the end of it. The
     library's holds bytes back between calls and belongs to the library. */
  const decoder = new TextDecoder('utf-8')
  let decoded = ''

  for (const [n, id] of ids.entries()) {
    decoded += decoder.decode(enc.tokenBytes(id), { stream: true })
    if ((n + 1) % budget === 0 && n + 1 < ids.length) cuts.push(decoded.length)
  }
  decoder.decode()

  return { cuts, tokens: ids.length }
}
