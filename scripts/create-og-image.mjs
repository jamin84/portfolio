import sharp from 'sharp'

const width = 1200
const height = 630
const overlay = Buffer.from(`
  <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <style>
      .label { font: 700 21px Arial, sans-serif; letter-spacing: 5px; fill: #161612; }
      .title { font: 400 77px Georgia, serif; letter-spacing: -3px; fill: #161612; }
      .meta { font: 600 18px Arial, sans-serif; letter-spacing: 2px; fill: #161612; }
    </style>
    <text x="82" y="112" class="label">BEN VAN WAGNER</text>
    <line x1="82" y1="139" x2="485" y2="139" stroke="#161612" stroke-width="2" opacity="0.35" />
    <text x="82" y="255" class="title">Engineering Manager</text>
    <text x="82" y="338" class="title">&amp; Digital Maker</text>
    <circle cx="99" cy="438" r="17" fill="#ff5c35" />
    <path d="M99 426v24M88 432l22 12M110 432l-22 12" fill="none" stroke="#f2f0e9" stroke-width="2" stroke-linecap="round" />
    <text x="134" y="445" class="meta">REACT · NODE.JS · AWS · DIGITAL PRODUCTS</text>
    <text x="82" y="173" class="label" style="font-size:14px;letter-spacing:3px">BENVANWAGNER.COM</text>
  </svg>
`)

await sharp('assets/og-background.png')
  .resize(width, height, { fit: 'cover', position: 'centre' })
  .composite([{ input: overlay, top: 0, left: 0 }])
  .png({ compressionLevel: 9, palette: true, quality: 92 })
  .toFile('public/og/ben-van-wagner-og.png')

console.log('Created public/og/ben-van-wagner-og.png (1200×630)')
