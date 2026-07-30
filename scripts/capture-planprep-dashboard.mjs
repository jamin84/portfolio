import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import gifenc from 'gifenc'
import { chromium } from 'playwright-core'

const { GIFEncoder, quantize, applyPalette } = gifenc
const frameWidth = 720
const frameHeight = 405
const frameDelay = 130
const gif = GIFEncoder()

const ease = (value) =>
  value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2

const writeFrame = async (page) => {
  const png = await page.screenshot({ type: 'png', fullPage: false })
  const { data } = await sharp(png)
    .resize(frameWidth, frameHeight, { fit: 'cover', position: 'top' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const palette = quantize(data, 128, { format: 'rgb565' })
  const indexed = applyPalette(data, palette, 'rgb565')
  gif.writeFrame(indexed, frameWidth, frameHeight, {
    palette,
    delay: frameDelay,
    repeat: 0,
  })
}

const browser = await chromium.connectOverCDP('http://127.0.0.1:9223')

try {
  const context = browser.contexts()[0]
  const page =
    context.pages().find((candidate) => candidate.url().includes('app.planprep.ai')) ||
    context.pages()[0]

  await page.setViewportSize({ width: 1440, height: 810 })
  await page.goto('https://planprep.ai', {
    waitUntil: 'domcontentloaded',
    timeout: 30_000,
  })
  await page.waitForTimeout(2_500)
  for (let index = 0; index < 3; index += 1) await writeFrame(page)

  await page.goto('https://app.planprep.ai/dashboard', {
    waitUntil: 'domcontentloaded',
    timeout: 30_000,
  })
  await page.waitForTimeout(4_000)

  if (!page.url().includes('/dashboard')) {
    throw new Error(`Authenticated dashboard session was lost; landed on ${page.url()}`)
  }

  const scrollDistance = await page.evaluate(() => {
    document.querySelector('[data-gif-scroll-target]')?.removeAttribute('data-gif-scroll-target')
    const documentScroller = document.scrollingElement
    const candidates = [
      documentScroller,
      ...document.querySelectorAll('body *'),
    ].filter(Boolean)

    let target = documentScroller
    let distance = Math.max(0, documentScroller.scrollHeight - documentScroller.clientHeight)

    for (const element of candidates) {
      const candidateDistance = element.scrollHeight - element.clientHeight
      if (candidateDistance > distance) {
        target = element
        distance = candidateDistance
      }
    }

    if (target !== documentScroller) target.setAttribute('data-gif-scroll-target', 'true')
    return Math.min(Math.max(distance, 0), 1800)
  })

  if (scrollDistance < 80) {
    throw new Error('The authenticated dashboard did not expose enough content to scroll')
  }

  const scrollTo = async (top) => {
    await page.evaluate((scrollTop) => {
      const target = document.querySelector('[data-gif-scroll-target]')
      if (target) {
        target.scrollTop = scrollTop
        target.dispatchEvent(new Event('scroll'))
      } else {
        window.scrollTo(0, scrollTop)
      }
    }, top)
    await page.waitForTimeout(70)
  }

  for (let index = 0; index < 3; index += 1) await writeFrame(page)

  for (let index = 1; index <= 9; index += 1) {
    await scrollTo(Math.round(scrollDistance * ease(index / 9)))
    await writeFrame(page)
  }

  for (let index = 0; index < 2; index += 1) await writeFrame(page)

  for (let index = 1; index <= 9; index += 1) {
    await scrollTo(Math.round(scrollDistance * (1 - ease(index / 9))))
    await writeFrame(page)
  }

  gif.finish()
  await writeFile('public/previews/planprep.gif', gif.bytes())
  console.log(`Created authenticated PrepAI dashboard GIF with 26 frames; scroll ${scrollDistance}px`)
} finally {
  await browser.close()
}
