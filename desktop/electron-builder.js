/**
 * Dynamic electron-builder config.
 *
 * We keep the base config in package.json's "build" field and extend it here
 * only to populate `mac.binaries` — the list of extra Mach-O files that must
 * be signed with hardened runtime + entitlements.
 *
 * Why this is needed:
 * The Python backend is a PyInstaller onedir bundle shipped via extraResources
 * into Contents/Resources/backend/. electron-builder only hands the top-level
 * `.app` to codesign, which does NOT deep-sign the ~180 nested .so/.dylib
 * files under Resources/. Left unsigned (or without hardened runtime), Apple
 * notarization rejects the whole app.
 *
 * `mac.binaries` is the officially supported way to sign extra binaries: they
 * are signed inside electron-builder's own signing pass, AFTER it has created
 * the temporary keychain and imported the Developer ID cert (from CSC_LINK).
 * A previous afterPack approach failed because afterPack runs BEFORE that
 * keychain exists, so `codesign` couldn't find the identity.
 *
 * Paths are resolved relative to the `.app` at signing time. We enumerate the
 * pre-build backend source dir (build/dist/cowagent-backend, produced by
 * PyInstaller before packaging) — its layout mirrors the in-app copy — and map
 * each Mach-O to its in-app relative path.
 *
 * Never pin `arch` on mac.target in package.json: an arch listed there wins over
 * the --arm64/--x64 CLI flag, so every runner would build every arch and pair a
 * foreign shell with the backend PyInstaller just built for the host. The arch
 * has to come from the CLI, one per CI job.
 */
const { execFileSync, spawn } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const config = require('./package.json').build

// PyInstaller output that gets copied into the app at
// Contents/Resources/backend/cowagent-backend (see extraResources).
const backendSrc = path.join(__dirname, 'build', 'dist', 'cowagent-backend')
const inAppPrefix = path.join('Contents', 'Resources', 'backend', 'cowagent-backend')

function isMachO(file) {
  try {
    return execFileSync('file', ['-b', file], { encoding: 'utf8' }).includes('Mach-O')
  } catch {
    return false
  }
}

function collectBackendBinaries() {
  if (!fs.existsSync(backendSrc)) {
    console.warn(`[electron-builder.js] backend not found at ${backendSrc}; mac.binaries left empty`)
    return []
  }
  const rels = []
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name)
      const st = fs.lstatSync(full)
      if (st.isSymbolicLink()) continue
      if (st.isDirectory()) {
        walk(full)
        continue
      }
      if (isMachO(full)) {
        // Map source path -> in-app relative path (resolved against the .app).
        const rel = path.relative(backendSrc, full)
        rels.push(path.join(inAppPrefix, rel))
      }
    }
  }
  walk(backendSrc)
  return rels
}

// Bundle helper CLIs placed in resources/bin by the build script (node for the
// video skill, opencode for the OpenCode Agent, rg for fast file search) plus
// the upstream MIT license. macOS uses this config; Windows uses
// electron-builder.win.js which adds the same files with .exe names.
config.extraResources = [
  ...(config.extraResources || []),
  {
    from: 'resources/bin',
    to: 'bin',
    filter: process.platform === 'darwin' ? ['rg', 'node', 'opencode'] : ['rg.exe', 'node.exe', 'opencode.exe'],
  },
  { from: '../LICENSE', to: 'LICENSE' },
]

if (process.platform === 'darwin') {
  const binaries = collectBackendBinaries()
  console.log(`[electron-builder.js] injecting ${binaries.length} backend binaries into mac.binaries`)
  // Sign the backend binaries here, but do NOT notarize in CI: Apple's notary
  // service routinely keeps this large PyInstaller bundle "In Progress" for
  // hours, which no CI job can afford to block on. Notarization is decoupled
  // into a manual local step run after the CI produces
  // the signed dmg. The dmg is code-signed and hardened-runtime enabled here,
  // so it only needs the notarization ticket stapled afterwards.
  config.mac = { ...config.mac, binaries, notarize: false }

  // Build-time smoke test on the macOS runner: verify the packaged app really
  // carries every helper binary, then start the bundled Python backend from
  // inside the .app and wait until it answers /api/health. This runs on the
  // real target OS, so a wrong arch or missing dylib fails the build instead
  // of shipping a broken installer.
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const smokeTestApp = async (appOutDir) => {
    const appDir = path.join(appOutDir, `${config.productName}.app`)
    const res = path.join(appDir, 'Contents', 'Resources')
    const exe = path.join(res, 'backend', 'cowagent-backend', 'cowagent-backend')
    const required = [
      exe,
      path.join(res, 'bin', 'node'),
      path.join(res, 'bin', 'rg'),
      path.join(res, 'bin', 'opencode'),
      path.join(appDir, 'Contents', 'Info.plist'),
    ]
    for (const p of required) {
      if (!fs.existsSync(p)) throw new Error(`[smoke] packaged file missing: ${p}`)
    }
    const arch = execFileSync('lipo', ['-archs', exe], { encoding: 'utf8' }).trim()
    console.log(`[smoke] packaged backend arch: ${arch}`)
    console.log(`[smoke] app bundle: ${appDir}`)
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'newbee-smoke-'))
    const port = 21000 + Math.floor(Math.random() * 15000)
    const logs = []
    const child = spawn(exe, [], {
      cwd: tmp,
      env: {
        ...process.env,
        PYTHONUNBUFFERED: '1',
        COW_DESKTOP: '1',
        COW_DATA_DIR: tmp,
        COW_WEB_PORT: String(port),
        COW_DESKTOP_TOKEN: 'smoke-token',
        COW_CLIENT_VERSION: '2.5.0',
        COW_APP_NAME: 'Newbeebot',
        COW_CLIENT_SOURCE: 'inferway',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    child.stdout.on('data', (d) => logs.push(String(d)))
    child.stderr.on('data', (d) => logs.push(String(d)))
    let healthy = false
    let lastErr = ''
    for (let i = 0; i < 120; i++) {
      if (child.exitCode !== null) {
        lastErr = `backend exited early with code ${child.exitCode}`
        break
      }
      try {
        const r = await fetch(`http://127.0.0.1:${port}/api/health`)
        if (r.ok) {
          const body = await r.text()
          console.log(`[smoke] /api/health -> ${r.status} ${body.slice(0, 180)}`)
          healthy = true
          break
        }
        lastErr = `HTTP ${r.status}`
      } catch (err) {
        lastErr = err.message
      }
      await sleep(1000)
    }
    try {
      child.kill('SIGTERM')
    } catch {}
    await sleep(1000)
    try {
      child.kill('SIGKILL')
    } catch {}
    fs.rmSync(tmp, { recursive: true, force: true })
    if (!healthy) {
      console.error('[smoke] backend log tail:\n' + logs.join('').slice(-5000))
      throw new Error(`[smoke] packaged backend did not become healthy on macOS: ${lastErr}`)
    }
    console.log('[smoke] PASS: packaged Newbeebot backend started and answered /api/health on macOS')
  }
  config.afterPack = async (context) => {
    if (context.electronPlatformName !== 'darwin') return
    await smokeTestApp(context.appOutDir)
  }
}

module.exports = config
