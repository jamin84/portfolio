import { chromium } from 'playwright-core'

const url = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4175'
const executablePath =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const browser = await chromium.launch({
  executablePath,
  headless: true,
  timeout: 15_000,
  args: ['--disable-background-networking', '--disable-gpu', '--no-first-run'],
})

try {
  for (const viewport of [
    { name: 'desktop', width: 1440, height: 1100 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
    })
    page.setDefaultTimeout(10_000)
    const errors = []

    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('requestfailed', (request) => {
      errors.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`)
    })

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 10_000 })
    try {
      await page.locator('h1').waitFor()
    } catch (error) {
      throw new Error(`${viewport.name} did not render:\n${errors.join('\n')}\n${error.message}`)
    }
    await page.evaluate(async () => {
      const pause = (duration) => new Promise((resolve) => setTimeout(resolve, duration))
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.8) {
        window.scrollTo(0, y)
        await pause(80)
      }
      document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'))
      window.scrollTo(0, 0)
      await pause(120)
    })
    await page.screenshot({
      path: `/tmp/ben-portfolio-${viewport.name}.png`,
      fullPage: true,
    })

    const projectCount = await page.locator('.project').count()
    const title = await page.locator('h1').innerText()

    if (projectCount !== 3) {
      throw new Error(`Expected 3 projects at ${viewport.name}, received ${projectCount}`)
    }

    if (!title.includes('Ideas into')) {
      throw new Error(`Hero heading did not render at ${viewport.name}`)
    }

    if (errors.length) {
      throw new Error(`${viewport.name} browser errors:\n${errors.join('\n')}`)
    }

    if (viewport.name === 'desktop') {
      const projectBoxes = await page.locator('.project').evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect()
          return { x: box.x, y: box.y, width: box.width }
        }),
      )
      if (new Set(projectBoxes.map((box) => Math.round(box.y))).size !== 1) {
        throw new Error('Desktop projects are not aligned in a single row')
      }

      const firstProject = page.locator('.site-frame').first()
      const previewImage = firstProject.locator('.site-frame__image--primary')
      const beforeHover = await previewImage.evaluate(
        (element) => getComputedStyle(element).transform,
      )
      await firstProject.hover()
      await page.waitForTimeout(700)
      const afterHover = await previewImage.evaluate(
        (element) => getComputedStyle(element).transform,
      )
      const animatedPreview = firstProject.locator('.site-frame__image--secondary')
      const animatedSource = await animatedPreview.getAttribute('src')
      const animatedWidth = await animatedPreview.evaluate((element) => element.naturalWidth)

      if (beforeHover === afterHover) {
        throw new Error('Desktop project preview did not animate on hover')
      }
      if (!animatedSource?.endsWith('.gif') || animatedWidth !== 720) {
        throw new Error('Desktop project GIF did not load on hover')
      }
    } else {
      const mobileProjectBoxes = await page.locator('.project').evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect()
          return { x: box.x, y: box.y, width: box.width }
        }),
      )
      const alignedLeft = new Set(mobileProjectBoxes.map((box) => Math.round(box.x))).size === 1
      const stackedVertically = mobileProjectBoxes.every(
        (box, index) => index === 0 || box.y > mobileProjectBoxes[index - 1].y,
      )
      if (!alignedLeft || !stackedVertically) {
        throw new Error('Mobile projects are not arranged as a vertical stack')
      }
    }

    console.log(`${viewport.name}: ${viewport.width}×${viewport.height}, 3 projects, no browser errors`)
    await page.close()
  }

  const noScriptContext = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    javaScriptEnabled: false,
  })
  const noScriptPage = await noScriptContext.newPage()
  await noScriptPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 10_000 })

  const noScriptText = await noScriptPage.locator('body').innerText()
  const staticLinks = await noScriptPage.locator('a').evaluateAll((links) =>
    links.map((link) => link.href),
  )
  for (const text of [
    'Ideas into',
    'PrepAI',
    'A smarter grocery planning experience',
    'Is Left Handed',
    'Forray',
  ]) {
    if (!noScriptText.includes(text)) throw new Error(`No-JavaScript page is missing: ${text}`)
  }
  for (const href of [
    'https://planprep.ai/',
    'https://www.linkedin.com/in/benvanwagner',
  ]) {
    if (!staticLinks.includes(href)) throw new Error(`No-JavaScript page is missing link: ${href}`)
  }
  console.log('no-js: full homepage text and required links are readable')
  await noScriptContext.close()
} finally {
  await browser.close()
}
