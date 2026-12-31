/* Lets the studio save figures into the project while you develop.
   On a deployed site every one of these answers 404. */

import { mkdir, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import chosen from '@/content/figure.json'
import { decodeDots, slug } from '@/lib/dots'

export const dynamic = 'force-dynamic'

const folder = path.join(process.cwd(), 'public', 'models')
const choice = path.join(process.cwd(), 'content', 'figure.json')
const LIMIT = 4_000_000

const home = /^(localhost|127\.0\.0\.1|\[::1\]|10\.[\d.]+|192\.168\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+)(:\d+)?$/

/** Only this project's own pages may write, so another open website cannot. */
function refused(request: Request, writes: boolean) {
  if (process.env.NODE_ENV !== 'development') return new Response(null, { status: 404 })
  const host = request.headers.get('host') ?? ''
  const origin = request.headers.get('origin')
  if (!home.test(host) || (writes && (!origin || new URL(origin).host !== host)))
    return Response.json({ error: 'Saving only works from this project.' }, { status: 403 })
}

const saved = async () =>
  (await readdir(folder).catch(() => [] as string[])).filter((f) => f.endsWith('.dots')).sort()

const choose = (src: string) => writeFile(choice, JSON.stringify({ src }, null, 2) + '\n')

export async function GET(request: Request) {
  return refused(request, false) ?? Response.json({ current: chosen.src, models: await saved() })
}

/** Saves a dots file and puts it in the About scene. */
export async function POST(request: Request) {
  const no = refused(request, true)
  if (no) return no
  if (Number(request.headers.get('content-length')) > LIMIT) return Response.json({ error: 'That file is too big.' }, { status: 413 })
  const body = await request.arrayBuffer()
  if (body.byteLength > LIMIT) return Response.json({ error: 'That file is too big.' }, { status: 413 })
  try {
    decodeDots(body)
  } catch {
    return Response.json({ error: 'That is not a dots file.' }, { status: 400 })
  }
  const name = `${slug(new URL(request.url).searchParams.get('name') ?? '')}.dots`
  await mkdir(folder, { recursive: true })
  await writeFile(path.join(folder, name), new Uint8Array(body))
  // The number makes browsers fetch a figure that was saved again under the same name.
  const current = `/models/${name}?v=${Date.now()}`
  await choose(current)
  return Response.json({ current, models: await saved() })
}

/** Switches to a figure saved earlier, or back to the sculpted head with ''. */
export async function PUT(request: Request) {
  const no = refused(request, true)
  if (no) return no
  const { model } = (await request.json().catch(() => ({}))) as { model?: string }
  const models = await saved()
  if (model !== '' && !models.includes(model ?? '')) return Response.json({ error: 'No such model.' }, { status: 404 })
  const current = model ? `/models/${model}?v=${Date.now()}` : ''
  await choose(current)
  return Response.json({ current, models })
}
