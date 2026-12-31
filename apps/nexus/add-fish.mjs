/* Run once from the portfolio folder:  node add-fish.mjs
   Finds your model in public/models, points lib/fish.ts at it and connects the fish to lib/world.ts. */
import fs from 'node:fs'
import path from 'node:path'

const stop = (message) => {
  console.error('\n' + message + '\nNothing was changed.')
  process.exit(1)
}
for (const need of ['lib/world.ts', 'lib/fish.ts', 'public'])
  if (!fs.existsSync(need)) stop(`Cannot find ${need}. Run this inside the portfolio folder, the one with package.json.`)

// 1. Find the model.
const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
        const at = path.join(dir, f.name)
        return f.isDirectory() ? walk(at) : [at]
      })
    : []
const all = walk(path.join('public', 'models'))
const models = all.filter((f) => /\.(glb|gltf)$/i.test(f))
models.sort((a, b) => Number(/fish/i.test(b)) - Number(/fish/i.test(a)))
if (!models.length) {
  const other = all.filter((f) => /\.(fbx|obj|blend|usdz|dae|stl|3ds)$/i.test(f))
  stop(
    other.length
      ? `Found ${other.join(', ')}, but this needs a .glb. In Blender: File > Import, then File > Export > glTF 2.0 (.glb), saved in public/models/fish.`
      : 'No .glb or .gltf found in public/models.',
  )
}
const url = '/' + path.relative('public', models[0]).split(path.sep).map(encodeURIComponent).join('/').replace(/'/g, '%27')

// 2. Work out every edit before writing anything.
const original = fs.readFileSync('lib/world.ts', 'utf8')
const eol = original.includes('\r\n') ? '\r\n' : '\n'
let world = original.replace(/\r\n/g, '\n')
const edit = (what, find, put) => {
  const hits = world.match(new RegExp(find.source, 'gm')) ?? []
  if (hits.length !== 1) stop(`lib/world.ts differs from what I expected at: ${what}. Send me that file and I will fit the fish in.`)
  world = world.replace(find, put)
}
const connected = /from ['"]\.\/fish['"]/.test(world)
if (!connected) {
  edit('imports', /^import .* from ['"]\.\/shaders['"];?\n/m, (m) => m + "import { School } from './fish'\n")
  edit('class fields', /^ {2}private dead = false;?\n/m, (m) => m + '  private school: School\n')
  edit('constructor', /^ {4}this\.loadWordmark\(\);?\n/m, (m) => '    this.school = new School(gl)\n' + m)
  edit('destroy', /^ {4}this\.dead = true;?\n/m, (m) => m + '    this.school.destroy()\n')
  edit('light column', /^ {6}P\.beam\.use\(/m, (m) =>
    '      const fish = { shared, at: uAt, fade: smooth(5.35, 6.05, t) }\n' +
    '      if (!still) this.school.update(dt, fish)\n' +
    "      this.school.draw('behind', fish)\n" + m)
  edit('strands', /^ {6}this\.draw\(this\.strandMesh,.*\n/m, (m) => m + "      this.school.draw('front', fish)\n")
}
let fish = fs.readFileSync('lib/fish.ts', 'utf8')
const list = fish.match(/files: \[([^\]]*)\]/)
if (!list) stop('lib/fish.ts has no files list.')
if (!list[1].trim().startsWith(`'${url}'`)) fish = fish.replace('files: [', () => `files: [\n    '${url}',`)

// 3. Write.
if (!connected) {
  fs.writeFileSync('lib/world.before-fish.txt', original)
  fs.writeFileSync('lib/world.ts', world.replace(/\n/g, eol))
}
fs.writeFileSync('lib/fish.ts', fish)
const size = fs.statSync(models[0]).size / 1e6
console.log(`\nDone. Using ${models[0]} (${size.toFixed(1)} MB).`)
if (models.length > 1) console.log(`Other models found: ${models.slice(1).join(', ')}. To change, edit "files" in lib/fish.ts.`)
if (size > 15) console.log('That is a large file and will load slowly for visitors.')
if (!connected) console.log('Your old file is saved as lib/world.before-fish.txt.')
console.log('Run npm run dev and scroll to Contact.')
