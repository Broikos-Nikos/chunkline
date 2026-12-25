# The audits

Commit messages cite identifiers like `B6`. This is what they refer to.

Two audit passes and the workspace sweeps. The passes were run by a separate
agent against one assigned perspective, with no write access to the project.

**51 findings, 39 closed, 12 open**, across the 2 perspectives that produced them.

Held to the workspace queue this project is built from by
`tools/check-audit-status.mjs`, which fails if a row here says anything the
queue does not.

## `CME`, measurement

The measurement auditor: is every number reproducible, is the sample size stated,
is any comparison unfair.

4 findings, 4 closed.

| id | severity | status | finding |
|---|---|---|---|
| `CME-F1` | high | not reproduced, tick 150 | The mid word rate counts chunks that end in a letter, which is not the same thing |
| `CME-F2` | high | not reproduced, tick 150 | "2.07 times the tokens" bundles two different effects |
| `CME-F3` | high | not reproduced, tick 150 | The headline ratio is a property of one tokenizer and the spec does not say so |
| `CME-F4` | low | not reproduced, tick 149 | The 80 character line filter is even handed |

## `CME2`, measurement, second pass

The measurement auditor again, after the first pass had been answered, on the
corpus behind the headline.

8 findings, 5 closed.

| id | severity | status | finding |
|---|---|---|---|
| `CME2-F1` | high | not reproduced, tick 150 | The corpus behind every rate on the page cannot be reproduced, and re-running its script today changes a headline number |
| `CME2-F2` | medium | fixed, tick 186 | The headline covers tutorials whose chunk size is not a token budget |
| `CME2-F3` | medium | fixed, tick 187 | The mid word rate is a property of the page's chunker, not of RAG chunking |
| `CME2-F4` | medium | fixed, tick 188 | The comparison the page is built on is not on the screen, and the cut inside a line is never drawn |
| `CME2-F5` | medium | fixed, tick 185 | Every rate on the page describes a sample the page never names |
| `CME2-F6` | low | open | The gate this project exists to have is run by nothing, and three scripts point at files that do not exist |
| `CME2-F7` | low | open | Ratios taken of numbers already rounded |
| `CME2-F8` | low | open | Two download figures in comments that the build contradicts |

## `self`, swept from elsewhere (not an audit pass)

Not a perspective and not an agent. Findings raised against this project while
a class found somewhere else in the workspace was being swept across all eight,
kept here because commit messages cite them like any other.

24 findings, 16 closed.

| id | severity | status | finding |
|---|---|---|---|
| `CCAP-F1` | medium | fixed, tick 226 | capture.mjs hands the committed GIF to ffmpeg and closes its browser outside a finally |
| `CCON-F1` | medium | fixed, tick 176 | The tokenizer select is bounded at 1.27:1 |
| `CFIT-F1` | medium | fixed, tick 188 | Tick 186 lengthened an option label and took the page 55 pixels wider than a phone |
| `CGIF-F1` | medium | open | The picture at the top runs 8.76 seconds with a 1.62 second freeze in it |
| `CGRP-F1` | medium | fixed, tick 182 | serve.mjs kills a process group the spawn never creates, so cleanup off Windows leaves the server running |
| `CHEAD-F1` | medium | fixed, tick 229 | A forwarded link unfurls into a bare URL: no og tags anywhere in the head |
| `CLANG-F1` | medium | fixed, tick 177 | The Greek column is six hundred characters of Greek declared as English |
| `CNET-F1` | medium | fixed, tick 190 | index.html says the page tokenises text in your browser, and nothing holds it |
| `CNOT-F1` | medium | open | The bundle ships gpt-tokenizer and its licence travels with nothing |
| `CSIZE-F1` | medium | open | The README says the prose is 648 KB and the file is 646 KB, and nothing measures it |
| `CPRE-F2` | medium | fixed, tick 166 | Both controls shipped usable while the two megabyte vocabulary behind them was still arriving |
| `B6` | low | open | 1px of horizontal overflow at 390: scrollWidth 391 against clientWidth 390 |
| `BCAP-F1` | low | open | check:capture caps the gif at 3.5 MB and the gif is 2.40 MB, so the ceiling permits silent growth |
| `BPHONE-F1` | low | open | At 356 pixels, the width a phone gives a README image, the passage text in docs/cuts.gif is a smear. The orange rules carry the argument and survive; the words do not |
| `CCNT-F1` | low | open | The gate counts in the README and the workflow are written by hand and nothing holds them |
| `CENC-F1` | low | fixed, tick 186 | check:capture pinned every visible string on the page except the vocabulary picker |
| `CPRE-F1` | low | fixed, tick 165 | npm run verify started a server and handed the same missing browser to every gate in turn |
| `CRATE-F1` | low | fixed, tick 185 | The claims gate carried the counting sentence over the loop that only compares to zero |
| `CREC-F1` | low | fixed, tick 187 | The mid word test was applied to a chunker whose separator it had already consumed |
| `CSAM-F1` | low | open | The headline states a measured ratio and the corpus it was measured on is in the next paragraph rather than in the sentence |
| `CTAP-F1` | low | fixed, tick 256 | Controls shorter than 24 pixels at a phone width |
| `CSRC-F1` | medium | fixed, tick 269 | The live page has no link to the repository it is about. Measured on all sixteen live pages at tick 258, after the auditor corrected an eleven that was the number of published audit lists rather than of live pages: five have no link to the repository, and four of those five carry no anchor at all. agentscope, chunkline, evalkit and watch-it-think have none; tokenlab has one anchor and it is not to GitHub. A visitor who arrives from a card or a search result cannot reach the code the page is an argument about. Fixed tick 269: the link is written into index.html rather than by the script, because the script sets the footer's textContent and a reader without JavaScript needs it most. Measured at 1280, 390 and 360, the same at all three: the anchor is 274.22 by 14 inline and 274.22 by 25.19 with 0.35rem of vertical padding, which is what carries it over the 24 by 24 of WCAG 2.5.8 AA. Inline and not inline-block, which is semcache's BH3-A2: with the rule stripped inside the page every line of the footer sits exactly where it sits with it, 0 of 4, 10 and 10 moved, and the footer is the same height either way. The footer's text is now inside a `<p>` so the link can be its sibling, and that paragraph's default margin is zeroed: the auditor measured it moving every line of that text down by 12 pixels, 34 from the footer top to 46, and held the push until it was put back. Held by `tools/check-repo-link.mjs` from tick 269. It reads the page's markup with comments, `script`, `noscript` and `template` taken out, and and walks the tags from there, so it asks where an anchor sits rather than whether a string is present. It refuses one inside `script`, `noscript` or `template`, inside an element carrying `hidden`, or inside an element whose `data-` hook that project's own source overwrites with `textContent`, `innerHTML` or `replaceChildren`. Nine breaks fail it: the anchor deleted, commented out, emptied of text, reduced to `&nbsp;`, moved into the paragraph the script rewrites, moved into a different one the same script rewrites, left only in `noscript`, left only inside a `script` string, and nested two deep inside `hidden`. Five pages that are fine pass it: `aria-hidden="false"` on the paragraph, `data-footer-note` on the footer, a `title` with the word hidden in it, an icon link with no text before a good one, and the link inside a `data-` element no script writes to. The first version of the gate got the last five wrong, because matching text answers a question about structure badly. What it reads is markup and not a built page in a browser, so a link hidden by CSS, or removed by a script that does not use a `data-` hook, is outside what it can see. |
| `CENC-F2` | low | fixed, tick 186 | check-encodings read its own comment as the claim it was asserting about |
| `CFF-F1` | low | fixed, tick 226 | npm run capture resolves ffmpeg off PATH and asks for it only after the browser has launched |

## Borrowed method, 2026-12-22: the first property test on this repository

Every gate here checks the one committed passage. That is the right gate for what the page claims, and it is one point in an input domain, so nothing here could say anything about text the passage does not contain. Trail of Bits' `property-based-testing` skill was downloaded to a temporary folder, audited clean, read and applied without being installed; `npm run check:chunker` is what came out of it. It found a live bug on the first run.

6 findings, 5 closed.

| id | severity | status | what |
|---|---|---|---|
| `CBND-F1` | **high** | fixed, tick 246 | `boundariesOf` decoded a growing prefix of the token ids once per cut, and `gpt-tokenizer`'s `decode` keeps state between calls: a prefix that ends inside a two-byte letter leaves those bytes held back, and they arrive at the front of the next call. Every cut after the first split letter sat one character late. On the shipped passage with cl100k and Greek, 19 of the 292 rules the page can draw were not at any boundary of the text: 10 of 83 at budget 128, 6 of 41 at 256, 2 of 20 at 512, 1 of 10 at 1024. English never showed it and o200k never showed it, because both usually spend whole tokens on whole characters; cl100k spends about one token per Greek letter, which is the half of the page the argument rests on. Fixed by decoding one token at a time in a single pass, which is the stream the decoder is built for. `decode(256)` on that passage is 285 characters alone and 286 straight after `decode(128)`, so this was never a rounding question. |
| `CBND-F2` | **medium** | fixed, tick 246 | `check:boundaries` computed the answer it holds everything else to with its own copy of those four lines. The copy had the same bug, agreed with the page exactly, and agreeing is all that gate can check. It calls the page's function now and `check:chunker` holds the function to its contract. A reimplementation is independent of typing mistakes, not of the thing both copies believe. |
| `CBND-F3` | low | open | `check:boundaries` checks that a rule sits on the line of the character it cuts after. A cut one character out is almost always on the same line, so that section could not have failed on `CBND-F1` and cannot fail on anything smaller than a line. Left open: the useful version measures the rule against the character, and the drawn rule spans the column, so the x coordinate carries no information. |
| `CBND-F5` | **medium** | fixed, tick 246 | A third copy of the same four lines in `check:cuts`, found by a grep over the whole workspace after the commit fixing the other two had been pushed. Fixing two of three and pushing is the same mistake as not looking. All three now call one function. |
| `CBND-F6` | note | fixed, tick 246 | The mechanism was already written down in `tokenlab/src/lib/segment.ts`, on 2026-09-25, the day this project was published: `gpt-tokenizer` 4.0.0 shares one `TextDecoder` across every call and feeds it `{ stream: true }` without flushing. That project hit it, named it, and assembles bytes itself with a decoder it owns. This one wrote the same loop the same day. Two projects in one workspace with one author, and no shared tokenizer wrapper between them. |
| `CBND-F4` | low | fixed, tick 246 | The old offsets could land between the two halves of a surrogate pair, so a `Range` drawn there split an emoji. 186 failures across 120 generated cases once the properties were written. |

### Two properties of mine were wrong before the code was

Worth recording, because both were wrong in the same direction and the generator caught both.

The first demanded strictly increasing offsets at every budget and failed at a budget of 1: a token holding the first byte of a letter emits no text, so the cut after it and the cut after the letter's last token land on the same character. The second said a repeat needed a whole budget of silent tokens, allowed budget 1 and held the rest, and budget 2 failed: a three-byte character split across three tokens is silent twice running, so the run of silent tokens is bounded by the longest character and not by the budget.

A property written loose enough to pass asserts nothing, so the strong version did not disappear: the general contract is non-decreasing and inside the text, and at the four budgets the page actually offers, strictly increasing from 1 up. 128 silent tokens in a row cannot happen in any text.

One count of mine was wrong too. The fix first reported how many cuts fall inside a character, counted as tokens that decode to nothing, which gives 1, 1, 0 and 0 at the four budgets and agrees with nothing else measured here. It was a guess at a signal rather than a measurement, and it is gone rather than shipped next to figures that were measured.

## Auditor, 2026-12-24: what the first fix left behind

The auditor read `3cb6367` against its own byte oracle, reproduced `CBND-F1`
exactly, 19 of 292 at 10, 6, 2 and 1 across the four budgets, confirmed HEAD at
0 of 292 and 0 of 42,155 generated cuts, and then found that the fix had kept
the thing that caused it.

5 findings, 5 closed.

| id | severity | status | what |
|---|---|---|---|
| `CBND-F7` | **high** | fixed, tick 247 | The fix for `CBND-F1` still called `enc.decode([id])`, which is the library's shared decoder. Inside `boundariesOf` that is harmless: the loop starts at the first token and ends on the last, so the decoder is flushed by the time it returns and every run agrees with every other. That is exactly why the determinism property could not see it, because it compares the function with itself. One `decode` of a single id belonging to a split character, called before `boundariesOf`, moves **278 of 292 cuts**: measured by the auditor, reproduced here. Nothing on the page does that today, so this was latent rather than live. Fixed by `enc.tokenBytes(id)` and a `TextDecoder` the call owns, which is what `tokenlab` has done since 2026-09-25. Proven by putting `enc.decode([id])` back: the new contamination property fires on the first case. |
| `CBND-F8` | **medium** | fixed, tick 247 | `check:chunker` listed a `prefix` property, "every offset is the length of a real prefix of the text", and nothing held it. `partition` concatenates the pieces, which comes out as the text for any offsets at all, and `count` pins how many cuts there are rather than where they fall, so cutting one token early passed every property and only the committed o200k file could catch it. Held now over bytes, which is a different calculation and not a second copy of the one under test: the UTF-8 of the text up to a cut must be exactly the bytes of the tokens before it, and the leftover must be fewer bytes than its own lead byte announces. Proven by shifting the cut one token early: it fires on the first case. |
| `CBND-F9` | **medium** | fixed, tick 247 | The generator ended `out.slice(0, chars)`, which counts UTF-16 units and so cut emoji in half: 22 of 120 cases carried a lone surrogate. The same mistake `tokenlab`'s generator made two days earlier, found there by 50 of 200 cases failing, and still open here, which is the second time one project's lesson did not cross the workspace. Whole characters go in until a budget is reached now, with no slice at the end, and a property holds the generator itself: a lone surrogate in generated text fails the case rather than testing the chunker with text no tokenizer will be given. |
| `CBND-F11` | **medium** | fixed, tick 247 | A fourth place with the same dependence, found here rather than by the auditor: `tools/rates.mjs` sliced token ids and decoded each slice, so every published boundary rate rested on the library's decoder being flushed when it started. Its own comment said the chunks reconstitute the text exactly, which was true and true only because of that. Decoding each slice independently instead was measured first and is the wrong answer: 60 replacement characters on Greek under cl100k and the join no longer equals the text. One decoder, owned and streamed across the boundaries, is identical to what was published, 0 of 384, 109, 165 and 106 chunks differing across both vocabularies and both languages, so no figure moved and `check:corpus` recomputes every rate green. |
| `CBND-F10` | low | fixed, tick 247 | Two comments described code that had changed under them. `src/main.ts` kept the doc comment for `boundariesOf` after the function moved out on 22 December, attached to nothing and arguing for decoding whole prefixes, which is what the bug was. `tools/capture-state.mjs` said `ruleCount` was literally that loop, which it was when both were four lines and is not now. |

The three the auditor left open here are `C3`, closed above as `CBND-F9`, and
the two wordings, closed as `CBND-F8` and `CBND-F10`.

**What this one is worth writing down.** `CBND-F1` was found by a property test
and the property that found it was determinism. Determinism passed on the fix,
because the fix made the function self consistent while leaving it dependent on
state it does not own. A property that compares a function with itself cannot
see a dependence on the world: it needs the world moved on purpose, which is
what the contamination property now does.

## Auditor rounds 2 and 3, 2026-12-25: the gate read the box, one commit owned five rows, then the gate hit tested

3 findings, 3 closed.

| id | severity | status | finding |
|---|---|---|---|
| `CPRESS-F1` | **medium** | fixed, tick 257 | The tap target gate read `getBoundingClientRect().height` and called that the target, which is the mistake this workspace spent 24 December on in `tokenlab`. The auditor proved it on builds from my own tree: `pointer-events: none` leaves the box at 24 and a press at 0, and something drawn over the control leaves the box at 24 and a press at about 20. Both passed. The gate presses now, binary searching `elementFromPoint` for the y where the answer stops being the control, and the box still has to be 24 because hit testing snaps to device pixels and a 24 pixel box measures 24.98 of press. |
| `CLIST-F1` | **medium** | fixed, tick 257 | One commit across `README.md`, `docs`, `package.json`, `src` and `tools` gave five of the fourteen rows GitHub draws the same subject, 36 percent, past the third set at tick 214. New that night: the top subject owned three rows at `7f7b730`. `check-file-list` went from five reds to six, and I had read its output before committing, which is why I called it pre-existing. Three commits by path now: the fix, the gate, the record. Two of fourteen rows. |
| `CPRESS-F2` | low | fixed, tick 259 | The gate hit tested the control and called that a press. `elementFromPoint` answers with what a press would reach, which is not what a press does: with `preventDefault` on `pointerdown` and `mousedown` injected into the built page the hit test is unchanged at 24.98 and the control does not move, and the gate stayed green at all three widths. The range inputs now take a real click at each edge of the box and the value has to move both times; the same injection fails at all three widths. Links take no real press, because a press on a link navigates and a gate that leaves the page cannot go on measuring it. |

## Auditor round 6, 2026-12-25: every count disagreed with its own rows

1 finding, 1 closed.

| id | severity | status | finding |
|---|---|---|---|
| `CNUM-F1` | low | fixed, tick 262 | The header said 44 findings, 31 closed, 13 open and the rows under it were 50, 37 closed and 13 open, and the section counts were out as well. Every count here was prose nobody read: `check-audit-status` matched each row to the queue and never looked at the sentence above them. Found by the auditor across six published lists at once, none of which agreed with itself. The gate computes every count from the rows it stands over now, and fails on a header off by one, a section count off by one, and a row moved between sections. Filed as `CNUM-F1` because `CCNT-F1` here is the same class one level out, the gate counts in the README written by hand, and still open. |
