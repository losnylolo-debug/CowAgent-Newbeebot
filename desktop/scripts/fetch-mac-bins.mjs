/**
 * Download the helper CLIs that the macOS app bundles in Contents/Resources/bin:
 *   node     - runtime for the video-generation skill
 *   rg       - fast file search
 *   opencode - engine for the OpenCode Agent
 *
 * Runs automatically before `npm run build` on macOS (including CI runners), so a
 * clean checkout produces a complete .app. No-op on other platforms.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const desktopDir = path.resolve(__dirname, '..')
const binDir = path.join(desktopDir, 'resources', 'bin')

if (process.platform !== 'darwin') {
  console.log('[fetch-mac-bins] skip: not macOS')
  process.exit(0)
}

const arch = process.arch === 'arm64' ? 'arm64' : 'x64'
const rgArch = arch === 'arm64' ? 'aarch64' : 'x86_64'
const NODE_VER = '24.24.0'
const RG_VER = '15.2.0'

fs.mkdirSync(binDir, { recursive: true })
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'newbee-bins-'))
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opts })
const download = (url, out) =>
  run('curl', ['-fL', '--retry', '3', '--retry-delay', '2', '-o', out, url])

try {
  // node
  const nodePkg = `node-v${NODE_VER}-darwin-${arch}`
  download(`https://nodejs.org/dist/v${NODE_VER}/${nodePkg}.tar.gz`, path.join(tmp, 'node.tar.gz'))
  run('tar', ['-xzf', path.join(tmp, 'node.tar.gz'), '-C', tmp])
  fs.copyFileSync(path.join(tmp, nodePkg, 'bin', 'node'), path.join(binDir, 'node'))

  // ripgrep
  const rgPkg = `ripgrep-${RG_VER}-${rgArch}-apple-darwin`
  download(
    `https://github.com/BurntSushi/ripgrep/releases/download/${RG_VER}/${rgPkg}.tar.gz`,
    path.join(tmp, 'rg.tar.gz')
  )
  run('tar', ['-xzf', path.join(tmp, 'rg.tar.gz'), '-C', tmp])
  fs.copyFileSync(path.join(tmp, rgPkg, 'rg'), path.join(binDir, 'rg'))

  // opencode: official install script
  const home = process.env.HOME || os.homedir()
  try {
    run('bash', ['-lc', 'curl -fsSL https://opencode.ai/install | bash'])
  } catch (err) {
    console.warn('[fetch-mac-bins] opencode install script failed:', err.message)
  }
  const ocCandidates = [
    path.join(home, '.opencode', 'bin', 'opencode'),
    path.join(home, '.local', 'bin', 'opencode'),
  ]
  const oc = ocCandidates.find((p) => fs.existsSync(p))
  if (oc) fs.copyFileSync(oc, path.join(binDir, 'opencode'))
  else console.warn('[fetch-mac-bins] WARN: opencode binary not found after install')

  for (const name of ['node', 'rg', 'opencode']) {
    const p = path.join(binDir, name)
    if (fs.existsSync(p)) {
      fs.chmodSync(p, 0o755)
      console.log(`[fetch-mac-bins] ${name}: ${fs.statSync(p).size} bytes`)
    } else {
      console.warn(`[fetch-mac-bins] WARN: ${name} is missing`)
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}
