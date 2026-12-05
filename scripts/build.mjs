import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { build } from 'vite'

await build({ configFile: 'weblex/vite.config.mjs' })
await cp('public/media', 'dist/media', { recursive: true })

const mediaDirectory = 'dist/media'
const parts = (await readdir(mediaDirectory)).filter(name => /^portfolio-pdf\.part\d+$/.test(name))
  .sort((first, second) => Number(first.split('part')[1]) - Number(second.split('part')[1]))
if (!parts.length) throw new Error('Missing portfolio PDF parts')
const buffers = await Promise.all(parts.map(name => readFile(mediaDirectory + '/' + name)))
await writeFile(mediaDirectory + '/刘帅作品集.pdf', Buffer.concat(buffers))
await Promise.all(parts.map(name => rm(mediaDirectory + '/' + name)))

const html = await readFile('dist/index.html', 'utf8')
for (const route of ['works', 'cases', 'about', 'contact']) {
  const directory = 'dist/' + route
  await mkdir(directory, { recursive: true })
  await writeFile(directory + '/index.html', html.replaceAll('"./assets/', '"../assets/'))
}
