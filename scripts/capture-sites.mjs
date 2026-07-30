import { chromium } from 'playwright-core'

const executablePath =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const sites = [
  {
    name: 'planprep',
    url: 'https://planprep.ai',
    scrollY: 760,
  },
  {
    name: 'islefthanded',
    url: 'https://www.islefthanded.com',
    prepare: () => {
      document.querySelector('.sidebar-navigation')?.remove()
      document.querySelector('.sidebar-overlay')?.remove()
    },
    scrollY: 720,
  },
  {
    name: 'forray',
    url: 'https://forray.ai',
    scrollY: 760,
  },
]

const browser = await chromium.launch({
  executablePath,
  headless: true,
  timeout: 15_000,
  args: ['--disable-background-networking', '--disable-gpu', '--no-first-run'],
})

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 1,
    ignoreHTTPSErrors: true,
  })

  for (const site of sites) {
    const page = await context.newPage()
    await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 30_000 })
    await page.waitForTimeout(4_000)

    if (site.prepare) await page.evaluate(site.prepare)

    await page.screenshot({
      path: `public/screenshots/${site.name}.png`,
      fullPage: false,
    })
    await page.evaluate((scrollY) => window.scrollTo({ top: scrollY, behavior: 'instant' }), site.scrollY)
    await page.waitForTimeout(700)
    await page.screenshot({
      path: `public/screenshots/${site.name}-scroll.png`,
      fullPage: false,
    })
    console.log(`Captured two states of ${site.url}`)
    await page.close()
  }
} finally {
  await browser.close()
}
