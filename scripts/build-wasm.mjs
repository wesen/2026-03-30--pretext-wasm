import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const root = process.cwd()
const outdir = path.join(root, 'src', 'generated')
const ascPath = path.join(root, 'node_modules', 'assemblyscript', 'bin', 'asc.js')

await mkdir(outdir, { recursive: true })

const result = spawnSync(
  process.execPath,
  [
    ascPath,
    path.join(root, 'assembly', 'pretext-layout.ts'),
    '-o', path.join(outdir, 'pretext-layout.wasm'),
    '-b', 'raw',
    '-t', path.join(outdir, 'pretext-layout.wat'),
    '-Ospeed',
    '--noAssert',
  ],
  {
    cwd: root,
    stdio: 'inherit',
  },
)

if (result.status !== 0) {
  process.exit(result.status ?? 1)
}
