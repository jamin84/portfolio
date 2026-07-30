import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import gifenc from 'gifenc'
import { chromium } from 'playwright-core'

const { GIFEncoder, quantize, applyPalette } = gifenc

const executablePath =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const allSites = [
  {
    name: 'planprep',
    url: 'https://planprep.ai',
    scrollY: 1120,
  },
  {
    name: 'islefthanded',
    url: 'https://www.islefthanded.com',
    scrollY: 1160,
    prepare: () => {
      document.querySelector('.sidebar-navigation')?.remove()
      document.querySelector('.sidebar-overlay')?.remove()
    },
  },
  {
    name: 'forray',
    url: 'https://forray.ai',
    scrollY: 980,
  },
]
const sites = process.env.SITE
  ? allSites.filter((site) => site.name === process.env.SITE)
  : allSites

const frameWidth = 720
const frameHeight = 405
const frameDelay = 130
const travelFrames = 12
const holdFrames = 2

const ease = (value) =>
  value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2

const positionsFor = (distance) => {
  const downward = Array.from({ length: travelFrames }, (_, index) => {
    const progress = index / (travelFrames - 1)
    return Math.round(distance * ease(progress))
  })
  const hold = Array.from({ length: holdFrames }, () => distance)
  const upward = [...downward].reverse()
  return [...downward, ...hold, ...upward]
}

const writePageFrame = async (page, gif) => {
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

const installDemoCursor = async (page, x, y) => {
  await page.evaluate(
    ({ cursorX, cursorY }) => {
      document.querySelector('#portfolio-demo-cursor')?.remove()
      const cursor = document.createElement('div')
      cursor.id = 'portfolio-demo-cursor'
      cursor.textContent = '↗'
      Object.assign(cursor.style, {
        position: 'fixed',
        zIndex: '2147483647',
        left: `${cursorX}px`,
        top: `${cursorY}px`,
        display: 'grid',
        width: '34px',
        height: '34px',
        placeItems: 'center',
        border: '2px solid white',
        borderRadius: '50%',
        color: 'white',
        background: '#ff5c35',
        boxShadow: '0 6px 20px rgba(0,0,0,.25)',
        font: '700 16px/1 Arial, sans-serif',
        pointerEvents: 'none',
        transform: 'translate(-50%, -50%)',
      })
      document.body.append(cursor)
    },
    { cursorX: x, cursorY: y },
  )
}

const moveDemoCursor = async (page, x, y, pressed = false) => {
  await page.mouse.move(x, y)
  await page.evaluate(
    ({ cursorX, cursorY, isPressed }) => {
      const cursor = document.querySelector('#portfolio-demo-cursor')
      if (!cursor) return
      cursor.style.left = `${cursorX}px`
      cursor.style.top = `${cursorY}px`
      cursor.style.width = isPressed ? '52px' : '34px'
      cursor.style.height = isPressed ? '52px' : '34px'
      cursor.style.background = isPressed ? '#11110f' : '#ff5c35'
    },
    { cursorX: x, cursorY: y, isPressed: pressed },
  )
}

const capturePlanPrepJourney = async (page, gif) => {
  const tryPrepAI = page.getByRole('link', { name: 'Try PrepAI' }).first()
  const destination = await tryPrepAI.boundingBox()
  if (!destination) throw new Error('Could not locate the Try PrepAI link')

  const start = { x: 720, y: 650 }
  const end = {
    x: destination.x + destination.width / 2,
    y: destination.y + destination.height / 2,
  }

  await installDemoCursor(page, start.x, start.y)
  for (let index = 0; index < 3; index += 1) await writePageFrame(page, gif)

  for (let index = 1; index <= 8; index += 1) {
    const progress = ease(index / 8)
    const x = start.x + (end.x - start.x) * progress
    const y = start.y + (end.y - start.y) * progress
    await moveDemoCursor(page, x, y)
    await writePageFrame(page, gif)
  }

  await moveDemoCursor(page, end.x, end.y, true)
  await writePageFrame(page, gif)
  await writePageFrame(page, gif)

  await Promise.all([
    page.waitForURL('**://app.planprep.ai/onboarding**', { timeout: 30_000 }),
    tryPrepAI.click(),
  ])
  await page.waitForTimeout(2_500)

  const appStart = { x: end.x, y: end.y }
  const appEnd = { x: 720, y: 405 }
  await installDemoCursor(page, appStart.x, appStart.y)
  await writePageFrame(page, gif)

  for (let index = 1; index <= 8; index += 1) {
    const progress = ease(index / 8)
    const x = appStart.x + (appEnd.x - appStart.x) * progress
    const y = appStart.y + (appEnd.y - appStart.y) * progress
    await moveDemoCursor(page, x, y)
    await writePageFrame(page, gif)
  }

  for (let index = 0; index < 4; index += 1) await writePageFrame(page, gif)
}

const browser = await chromium.launch({
  executablePath,
  headless: true,
  timeout: 15_000,
  args: ['--disable-background-networking', '--disable-gpu', '--no-first-run'],
})

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: 1,
    ignoreHTTPSErrors: true,
  })

  for (const site of sites) {
    const page = await context.newPage()
    await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 30_000 })
    await page.waitForTimeout(4_000)
    if (site.prepare) await page.evaluate(site.prepare)

    const gif = GIFEncoder()
    if (site.name === 'planprep') {
      await capturePlanPrepJourney(page, gif)
      process.stdout.write(`\r${site.name}: captured app navigation`)
    } else {
      const positions = positionsFor(site.scrollY)
      for (let index = 0; index < positions.length; index += 1) {
        await page.evaluate((scrollY) => window.scrollTo(0, scrollY), positions[index])
        await page.waitForTimeout(55)
        await writePageFrame(page, gif)
        process.stdout.write(`\r${site.name}: frame ${index + 1}/${positions.length}`)
      }
    }

    gif.finish()
    const destination = `public/previews/${site.name}.gif`
    await writeFile(destination, gif.bytes())
    console.log(`\nCreated ${destination}`)
    await page.close()
  }
} finally {
  await browser.close()
}
