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
    { name: 'mobile-375', width: 375, height: 812 },
    { name: 'tablet-768', width: 768, height: 1024 },
    { name: 'desktop-1280', width: 1280, height: 900 },
    { name: 'desktop-1440', width: 1440, height: 1000 },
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

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 10_000 })
    await page.locator('h1').waitFor()
    const primaryImages = page.locator('.site-frame__image--primary')
    for (let index = 0; index < (await primaryImages.count()); index += 1) {
      const image = primaryImages.nth(index)
      await image.scrollIntoViewIfNeeded()
      await image.evaluate((element) => {
        if (element.complete && element.naturalWidth > 0) return
        return new Promise((resolve, reject) => {
          element.addEventListener('load', resolve, { once: true })
          element.addEventListener('error', reject, { once: true })
        })
      })
    }
    await page.evaluate(() => {
      document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'))
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(80)
    await page.screenshot({
      path: `/tmp/ben-portfolio-${viewport.name}.png`,
      fullPage: true,
    })

    const [h1Count, proofCount, caseStudyCount, projectCount, title, hasOverflow] = await Promise.all([
      page.locator('h1').count(),
      page.locator('.proof__item').count(),
      page.locator('.case-study').count(),
      page.locator('.project').count(),
      page.locator('h1').innerText(),
      page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
    ])

    if (h1Count !== 1 || proofCount !== 4 || caseStudyCount !== 3 || projectCount !== 3) {
      throw new Error(
        `${viewport.name} content counts were h1=${h1Count}, proof=${proofCount}, cases=${caseStudyCount}, projects=${projectCount}`,
      )
    }
    if (!title.includes('I build strong teams') || !title.includes('and useful software.')) {
      throw new Error(`Hero heading did not render at ${viewport.name}`)
    }
    if (hasOverflow) throw new Error(`${viewport.name} has horizontal page overflow`)
    if (errors.length) throw new Error(`${viewport.name} browser errors:\n${errors.join('\n')}`)

    const unloadedImages = await page.locator('.site-frame__image--primary').evaluateAll((images) =>
      images.filter((image) => image.naturalWidth !== 1440).map((image) => image.currentSrc),
    )
    if (unloadedImages.length) {
      throw new Error(`${viewport.name} has unloaded product screenshots: ${unloadedImages.join(', ')}`)
    }

    const projectBoxes = await page.locator('.project').evaluateAll((elements) =>
      elements.map((element) => {
        const box = element.getBoundingClientRect()
        return { x: box.x, y: box.y }
      }),
    )
    if (viewport.width >= 1280) {
      if (new Set(projectBoxes.map((box) => Math.round(box.y))).size !== 1) {
        throw new Error(`${viewport.name} projects are not aligned in a single row`)
      }
    } else if (viewport.width <= 768) {
      const stacked = projectBoxes.every(
        (box, index) => index === 0 || box.y > projectBoxes[index - 1].y,
      )
      if (!stacked) throw new Error(`${viewport.name} projects are not vertically stacked`)
    }

    if (viewport.name === 'desktop-1440') {
      const firstProject = page.locator('.site-frame').first()
      await firstProject.hover()
      const animatedPreview = firstProject.locator('.site-frame__image--secondary')
      await animatedPreview.waitFor({ state: 'attached' })
      await page.waitForTimeout(350)
      const [animatedSource, animatedWidth] = await Promise.all([
        animatedPreview.getAttribute('src'),
        animatedPreview.evaluate((element) => element.naturalWidth),
      ])
      if (!animatedSource?.endsWith('.gif') || animatedWidth !== 720) {
        throw new Error('Desktop project GIF did not load on demand after hover')
      }

      await page.keyboard.press('Home')
      await page.locator('body').press('Tab')
      const focusIsInteractive = await page.evaluate(() =>
        ['A', 'BUTTON', 'SUMMARY'].includes(document.activeElement?.tagName),
      )
      if (!focusIsInteractive) throw new Error('Keyboard navigation did not reach an interactive element')
    }

    console.log(
      `${viewport.name}: ${viewport.width}×${viewport.height}, responsive content and layout verified`,
    )
    await page.close()
  }

  const reducedMotionContext = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
  })
  const reducedMotionPage = await reducedMotionContext.newPage()
  await reducedMotionPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 10_000 })
  await reducedMotionPage.locator('.site-frame').first().hover()
  await reducedMotionPage.waitForTimeout(100)
  if ((await reducedMotionPage.locator('.site-frame__image--secondary').count()) !== 0) {
    throw new Error('Animated project preview loaded despite reduced-motion preference')
  }
  const cursorDisplay = await reducedMotionPage.locator('.cursor').evaluate(
    (element) => getComputedStyle(element).display,
  )
  if (cursorDisplay !== 'none') throw new Error('Decorative cursor remains enabled in reduced motion')
  console.log('reduced-motion: decorative motion and animated previews disabled')
  await reducedMotionContext.close()

  const noScriptContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
    javaScriptEnabled: false,
  })
  const noScriptPage = await noScriptContext.newPage()
  await noScriptPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 10_000 })

  const noScriptText = await noScriptPage.locator('body').innerText()
  const staticLinks = await noScriptPage.locator('a').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')),
  )
  for (const text of [
    'I build strong teams',
    '5 days → 1 day',
    'Selected leadership work',
    'Modernizing a customer-facing healthcare platform on AWS',
    'Independent products',
    'PlanPrep ingests purchase history',
    'Is Left Handed',
    'Forray',
    'An engineering leader who still builds.',
    'Let’s build the next useful thing.',
  ]) {
    if (!noScriptText.includes(text)) throw new Error(`No-JavaScript page is missing: ${text}`)
  }
  for (const href of [
    'mailto:ben.vanwagner@gmail.com',
    '/assets/cv-benjamin-van-wagner.pdf',
    'https://planprep.ai',
    'https://linkedin.com/in/benvanwagner',
  ]) {
    if (!staticLinks.includes(href)) throw new Error(`No-JavaScript page is missing link: ${href}`)
  }

  await noScriptPage.locator('.navigation summary').click()
  const leadershipLink = noScriptPage.locator('.navigation a[href="#leadership"]')
  if (!(await leadershipLink.isVisible())) throw new Error('No-JavaScript mobile navigation does not open')
  await leadershipLink.click()
  if (!noScriptPage.url().endsWith('#leadership')) {
    throw new Error('No-JavaScript navigation did not reach the leadership section')
  }
  console.log('no-js: full content, resume/contact links, and native mobile navigation verified')
  await noScriptContext.close()
} finally {
  await browser.close()
}
