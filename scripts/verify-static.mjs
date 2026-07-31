import { readFile } from 'node:fs/promises'
import sharp from 'sharp'

const html = await readFile('dist/index.html', 'utf8')
const robots = await readFile('dist/robots.txt', 'utf8')
const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const resume = await readFile('dist/assets/cv-benjamin-van-wagner.pdf')

const requiredHtml = [
  '<html lang="en">',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml"',
  '<title>Ben Van Wagner | Senior Engineering Manager | React, TypeScript &amp; AWS</title>',
  '<link rel="canonical" href="https://benvanwagner.com/"',
  'content="Ben Van Wagner | Senior Engineering Manager"',
  'Engineering leadership across customer-facing web products, React, TypeScript, AWS modernization, healthcare technology, and distributed teams.',
  'property="og:url" content="https://benvanwagner.com/"',
  'property="og:type" content="website"',
  'property="og:image" content="https://benvanwagner.com/og/ben-van-wagner-og.png"',
  'name="twitter:card" content="summary_large_image"',
  '"jobTitle": "Senior Engineering Manager"',
  'I build strong teams',
  'and useful software.',
  'Open to remote Senior Engineering Manager and select Director opportunities',
  '5 days → 1 day',
  'Prior-authorization processing workflow',
  '30% faster',
  '4 of 5 promoted',
  'Selected leadership work',
  'Modernizing a customer-facing healthcare platform on AWS',
  'Improving performance in critical React workflows',
  'Building a team where engineers could grow',
  'Independent products',
  'PlanPrep ingests purchase history, learns recurring shopping patterns, and generates personalized, store-optimized shopping plans.',
  'Is Left Handed',
  'Forray',
  'An engineering leader who still builds.',
  'Let’s build the next useful thing.',
  'href="mailto:ben.vanwagner@gmail.com"',
  'href="/assets/cv-benjamin-van-wagner.pdf"',
  'href="https://linkedin.com/in/benvanwagner"',
  'href="https://planprep.ai"',
]

for (const value of requiredHtml) {
  if (!html.includes(value)) throw new Error(`Static homepage is missing: ${value}`)
}

if (html.includes('<div id="root"></div>')) {
  throw new Error('Static homepage still contains an empty React root')
}

if (/digital maker/i.test(html)) {
  throw new Error('Static homepage still contains the former Digital Maker positioning')
}

const h1Count = (html.match(/<h1(?:\s|>)/g) || []).length
if (h1Count !== 1) throw new Error(`Static homepage must contain exactly one h1; got ${h1Count}`)

const expectedDescription =
  'Senior engineering leader with 15+ years in software and 9+ years leading distributed teams across healthcare technology, customer-facing web products, and consumer streaming.'
const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/s)?.[1]
if (description !== expectedDescription) {
  throw new Error('Meta description does not match the approved professional positioning')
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

if (resume.subarray(0, 4).toString() !== '%PDF') {
  throw new Error('Built resume asset is not a readable PDF')
}

await readFile('dist/favicon.svg', 'utf8')

console.log(`Static /: ${html.length} bytes, full leadership and product content present`)
console.log(`Meta description: approved ${description.length}-character copy present`)
console.log('One h1; no Digital Maker copy; resume, crawler, canonical, social, and structured metadata verified')
