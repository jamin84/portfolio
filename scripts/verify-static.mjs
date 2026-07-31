import { readFile } from 'node:fs/promises'
import sharp from 'sharp'

const html = await readFile('dist/index.html', 'utf8')
const robots = await readFile('dist/robots.txt', 'utf8')
const sitemap = await readFile('dist/sitemap.xml', 'utf8')

const requiredHtml = [
  '<html lang="en">',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml"',
  '<title>Ben Van Wagner — Engineering Manager &amp; Digital Maker</title>',
  '<link rel="canonical" href="https://benvanwagner.com/"',
  'property="og:title"',
  'property="og:description"',
  'property="og:url" content="https://benvanwagner.com/"',
  'property="og:type" content="website"',
  'property="og:image" content="https://benvanwagner.com/og/ben-van-wagner-og.png"',
  'name="twitter:card" content="summary_large_image"',
  'Ideas into',
  'PrepAI',
  'A smarter grocery planning experience that compares stores, prices, and coupons to turn one list into the best plan.',
  'Is Left Handed',
  'Forray',
  'https://www.linkedin.com/in/benvanwagner',
  'https://planprep.ai',
]

for (const value of requiredHtml) {
  if (!html.includes(value)) throw new Error(`Static homepage is missing: ${value}`)
}

if (html.includes('<div id="root"></div>')) {
  throw new Error('Static homepage still contains an empty React root')
}

const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/s)?.[1]
if (!description || description.length > 160) {
  throw new Error(`Meta description must be present and under 160 characters; got ${description?.length}`)
}

if (!robots.includes('User-agent: *') || !robots.includes('Allow: /')) {
  throw new Error('robots.txt does not allow all crawlers')
}

if (!sitemap.includes('<loc>https://benvanwagner.com/</loc>')) {
  throw new Error('sitemap.xml does not contain the canonical homepage')
}

const ogImage = await sharp('dist/og/ben-van-wagner-og.png').metadata()
if (ogImage.width !== 1200 || ogImage.height !== 630) {
  throw new Error(`OG image is ${ogImage.width}×${ogImage.height}; expected 1200×630`)
}

await readFile('dist/favicon.svg', 'utf8')

console.log(`Static /: ${html.length} bytes, full content present`)
console.log(`Meta description: ${description.length}/160 characters`)
console.log('robots.txt, sitemap.xml, favicon, canonical links, social metadata, and OG image verified')
