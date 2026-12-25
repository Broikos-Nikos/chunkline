/**
 * Everything a reader can press is big enough to press.
 *
 *   npm run check:targets     (inside npm run verify, which starts the server)
 *
 * `CTAP-F1`, open since tick 193 and measured again at tick 256. Two controls,
 * and at 390 by 844 one of them was under the bar:
 *
 *     input[data-budget]   234 x 22   how many tokens the budget allows
 *     select[data-tokenizer]  ...     which vocabulary does the cutting
 *
 * Twenty two pixels, not the sixteen `evalkit` and `semcache` had, because this
 * slider carries `list="budgets"` and the user agent makes room to draw the tick
 * marks. That accounted for two of the four pixels that were missing. The other
 * two now come from a height on the input rather than on the thumb, so the
 * control is drawn exactly as it was: measured either side of the change with
 * `scripts/range-ink.mjs` in the workspace, the ink is 19 rows tall and 1,943
 * pixels both times, and what grew is the empty room around it.
 *
 * ## It presses, it does not read the box
 *
 * BH3-A1. The first version of this gate read `getBoundingClientRect().height`
 * and called that the target, which is the mistake this workspace spent an
 * evening on in `tokenlab`: a number that stands next to the thing it claims to
 * measure is not a measurement of it. Proved on this page rather than argued.
 * With `pointer-events: none` on the control the box is still 24 and a press
 * reaches 0 of it, and with something drawn over it the box is still 24 and a
 * press reaches about 20. Both passed the first version.
 *
 * So the figure printed on a green run is a press: from a point the control
 * answers for, `elementFromPoint` is binary searched up and down for the exact
 * y where the answer stops being the control. The box has to be 24 as well,
 * because hit testing snaps to device pixels and a 24 pixel box measures 24.98
 * of press, which would leave about a pixel of slack if the press were the
 * only rule.
 *
 * ## Both controls start disabled, and this measures them enabled
 *
 * `index.html` ships the slider and the select disabled, because neither means
 * anything until the vocabulary has loaded, and `check:ready` is the gate that
 * holds them to that. A disabled control accepts no press, so measuring the
 * page at load would be measuring something that is not yet a target. This
 * waits for them to come alive and measures what a reader actually meets.
 *
 * ## What it asserts
 *
 * Every visible interactive element is at least 24 by 24, at three widths,
 * because a target shrinks with its container: the slider is 352 wide on a
 * laptop and 216 at 360. And both controls are among what it found, by name, so
 * a selector that matched nothing cannot pass this gate in silence.
 *
 * ## Breaking this gate on this page needs the source, not an injected script
 *
 * The house rule is that a gate is not written until it has been broken on
 * purpose and the break has been seen to land. On the other pages a break goes
 * in with `page.addScriptTag` or an inline `<script>` in the served HTML. Here
 * neither runs: this page ships a Content Security Policy whose `script-src`
 * is `'self'` alone, so the browser refuses an injected inline script and the
 * break never happens, while the gate goes green and looks like it missed it.
 * `style-src` does carry `'unsafe-inline'`, so a break made of CSS, which is
 * what most tap target breaks are, still lands through `page.addStyleTag`.
 *
 * So a break meant for this page is written into `src/main.ts` and built, or it
 * is not a break at all. `page.evaluate`, which the measuring above uses, is
 * not affected: it runs through the debugging protocol rather than as page
 * script, and the policy does not apply to it.
 */

import { chromium } from 'playwright'

const { serve, useShared } = await import('./serve.mjs')

const SIZES = [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
]

/* WCAG 2.5.8 AA. 44 is the AAA figure and nothing on this page was built for a
   finding the way agentscope's 648 marks were, so 24 is the rule here. */
const MIN = 24

const CONTROLS = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="radio"], [role="button"]'

const server = process.env.CHUNKLINE_URL ? await useShared(process.env.CHUNKLINE_URL) : await serve()
const browser = await chromium.launch()

let failed = 0
const fail = (what, detail) => {
  failed++
  console.error(`FAIL  ${what}`)
  if (detail) console.error(`      ${detail}`)
}

try {
  for (const viewport of SIZES) {
    const page = await browser.newPage({ viewport })
    await page.goto(server.url, { waitUntil: 'networkidle' })

    /* Enabled, not merely present: see the note above. */
    await page.waitForFunction(
      () => {
        const budget = document.querySelector('input[data-budget]')
        const tokenizer = document.querySelector('select[data-tokenizer]')
        return !!budget && !!tokenizer && !budget.disabled && !tokenizer.disabled
      },
      null,
      { timeout: 60_000 },
    )

    const seen = await page.evaluate(
      ([selector, min]) => {
        /*
         * BH3-A1. The box is not the target. A control can be 24 pixels tall
         * and take a press on none of them: `pointer-events: none` leaves the
         * box exactly where it was, and so does anything drawn over it with a
         * negative margin. A gate that reads `getBoundingClientRect().height`
         * passes both, which is this project's own argument against reading a
         * number that only stands next to the thing it claims to measure.
         *
         * So this presses. `elementFromPoint` answers with what a press would
         * reach, which is why it looks through `pointer-events: none` and
         * returns whatever is in front. From a point in the middle that the
         * control does answer for, it binary searches up and down for the
         * exact y where the answer stops being the control, and reports the
         * distance between those two edges. A span, not a count of rows:
         * WCAG asks for 24 CSS pixels and a control whose box starts at a half
         * pixel has 24 of them across 25 rows.
         *
         * Three columns, a quarter, a half and three quarters across, so a
         * link whose text does not reach the middle of its own box is not
         * reported as unpressable.
         *
         * Both measures have to hold: the box at least 24 and the press at
         * least 24. The press alone would be a shade too generous, because hit
         * testing snaps to device pixels and a 24 pixel box measures about
         * 24.98 of press. The box alone is what this note begins by refusing.
         *
         * The control is scrolled to the middle of the viewport first, because
         * these are viewport coordinates and a control below the fold is at a
         * point no press can reach. A control taller than the viewport returns
         * -1 and is reported as unmeasured rather than quietly passed.
         */
        /*
         * Function declarations rather than arrow constants, because one of
         * these three gates is TypeScript and tsx compiles a named arrow into
         * a call to an esbuild helper that does not exist in the browser the
         * body is serialised into. The failure is `__name is not defined` at
         * the first evaluate, which is a gate that cannot run rather than one
         * that passes wrongly, but the three files are kept the same shape.
         */
        function pressSpan(el) {
          el.scrollIntoView({ block: 'center', inline: 'center' })
          const r = el.getBoundingClientRect()
          if (r.top < 0 || r.bottom > innerHeight) return -1
          function takes(y) {
            return [0.25, 0.5, 0.75].some((f) => {
              const hit = document.elementFromPoint(r.left + r.width * f, y)
              return !!hit && (hit === el || el.contains(hit))
            })
          }
          const mid = (r.top + r.bottom) / 2
          if (!takes(mid)) return 0
          /* A point outside the target, found rather than assumed: the padded
             inline link's target is its padding box, and a thumb's may be
             larger than the box the layout gives it. */
          function outside(dir) {
            let d = 2
            while (d < 96 && takes(mid + dir * (r.height / 2 + d))) d *= 2
            return mid + dir * (r.height / 2 + d)
          }
          function edge(to) {
            let a = mid
            let b = to
            for (let i = 0; i < 24; i++) {
              const m = (a + b) / 2
              if (takes(m)) a = m
              else b = m
            }
            return a
          }
          return Math.round((edge(outside(1)) - edge(outside(-1))) * 100) / 100
        }
        return [...document.querySelectorAll(selector)]
          .map((e) => {
            const r = e.getBoundingClientRect()
            const data = e.getAttributeNames().find((a) => a.startsWith('data-'))
            return {
              what: e.tagName.toLowerCase() + (e.id ? '#' + e.id : data ? '[' + data + ']' : ''),
              text: (e.textContent || '').trim().slice(0, 40),
              w: Math.round(r.width * 10) / 10,
              h: Math.round(r.height * 10) / 10,
              span: r.width > 0 && r.height > 0 ? pressSpan(e) : 0,
              isRange: e.tagName === 'INPUT' && e.type === 'range',
              isSelect: e.tagName === 'SELECT',
            }
          })
          .filter((x) => x.w > 0 && x.h > 0)
          .map((x) => ({ ...x, small: x.w < min || x.h < min || x.span < min }))
      },
      [CONTROLS, MIN],
    )

    const missing = [!seen.some((x) => x.isRange) && 'the budget slider', !seen.some((x) => x.isSelect) && 'the tokenizer select'].filter(Boolean)
    if (missing.length > 0) {
      fail(
        `at ${viewport.width}x${viewport.height} this gate did not find ${missing.join(' or ')}`,
        `It found ${seen.length} controls. Both controls on this page have to be among them, or this gate is reading the wrong page and a gate that measures nothing passes.`,
      )
      await page.close()
      continue
    }

    const small = seen.filter((x) => x.small)
    if (small.length > 0) {
      fail(
        `at ${viewport.width}x${viewport.height}, ${small.length} of ${seen.length} controls are under ${MIN} by ${MIN}`,
        small
          .map((x) =>
            x.span === -1
              ? `${x.what} is taller than the viewport, so this gate cannot find the edges of its target`
              : `${x.what} ${x.w} wide and a press reaches it across ${x.span} of its ${x.h} pixels ${JSON.stringify(x.text)}`,
          )
          .join('; '),
      )
    } else {
      const smallest = seen.reduce((a, b) => (Math.min(b.w, b.span) < Math.min(a.w, a.span) ? b : a))
      console.log(
        `  ok      ${viewport.width}x${viewport.height}  ${seen.length} control${seen.length === 1 ? '' : 's'}, the smallest ${smallest.what} at ${smallest.w} wide and ${smallest.span} of press`,
      )
    }

    /*
     * BH3-B1. Everything above hit tests: it asks the document what is at a
     * point, which is what a press would reach. That is not the same as a
     * press. `preventDefault` on `pointerdown` and `mousedown` leaves every
     * hit test exactly as it was and stops the control moving, and the gate
     * above passes it at 24.98 while a real press moves nothing.
     *
     * So the range inputs, which are the controls this page is about, get a
     * real one: the value is set to its minimum, the mouse is clicked three
     * quarters of the way along at half a pixel inside the top edge and again
     * inside the bottom edge, and the value has to move both times. The two
     * edges rather than every row, because this is a real click and the rows
     * are already covered by the span above.
     *
     * Links do not get one. A real press on a link navigates, and a gate that
     * leaves the page cannot go on measuring it; their target is the hit test
     * and the size of the box, which is what WCAG 2.5.8 is about.
     */
    const ranges = page.locator("input[type='range']")
    const rangeCount = await ranges.count()
    for (let i = 0; i < rangeCount; i++) {
      const el = ranges.nth(i)
      await el.scrollIntoViewIfNeeded()
      const box = await el.boundingBox()
      const name = await el.evaluate((n) => n.id || n.getAttributeNames().find((a) => a.startsWith('data-')) || 'the range input')
      const moves = async (dy) => {
        await el.evaluate((n) => {
          n.value = n.min || '0'
          n.dispatchEvent(new Event('input', { bubbles: true }))
        })
        const before = await el.inputValue()
        await page.mouse.click(box.x + box.width * 0.75, box.y + dy)
        return (await el.inputValue()) !== before
      }
      const top = await moves(0.5)
      const bottom = await moves(box.height - 0.5)
      if (!top || !bottom) {
        fail(
          `at ${viewport.width}x${viewport.height}, a real press on ${name} does nothing at the ${top ? 'bottom' : 'top'} edge`,
          'The hit test says the control is there and the press says it is not, which is what preventDefault on pointerdown looks like.',
        )
      } else {
        console.log(`  ok      ${viewport.width}x${viewport.height}  a real press on ${name} moves it at both edges of the box`)
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
  server.stop()
}

if (failed > 0) {
  console.error('\nA control a thumb cannot hit is a control the page does not have on a phone.')
  process.exit(1)
}

console.log(`targets: every control is at least ${MIN} by ${MIN} at ${SIZES.length} widths`)
