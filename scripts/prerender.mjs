import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const templatePath = resolve('dist/index.html')
const serverEntryPath = resolve('.ssr/entry-server.js')
const template = await readFile(templatePath, 'utf8')
const { render } = await import(pathToFileURL(serverEntryPath))
const renderedApp = render()

if (!renderedApp.includes('Ideas into') || !renderedApp.includes('planprep.ai')) {
  throw new Error('Prerendered homepage is missing required portfolio content')
}

const output = template.replace('<div id="root"></div>', `<div id="root">${renderedApp}</div>`)

if (output === template) {
  throw new Error('Could not find the root placeholder in the built HTML')
}

await writeFile(templatePath, output)
console.log('Prerendered / to dist/index.html')
