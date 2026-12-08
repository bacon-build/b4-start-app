#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const sourceRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
)

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'app-dir': { type: 'string' },
    title: { type: 'string' },
    'short-name': { type: 'string' },
    port: { type: 'string' },
    'skip-install': { type: 'boolean', default: false },
    'skip-format': { type: 'boolean', default: false },
    'keep-demos': { type: 'boolean', default: false },
    verify: { type: 'boolean', default: false },
  },
})

const appDir = path.resolve(
  values['app-dir'] ?? positionals[0] ?? process.cwd()
)
if (appDir === sourceRoot) {
  console.error(
    '\nError: refusing to bootstrap the baseline repo itself. Pass --app-dir /path/to/new-app.'
  )
  process.exit(1)
}
const appName = path.basename(appDir)
const title = values.title ?? appName
const shortName = values['short-name'] ?? title

const T9_DIGITS = {
  a: '2',
  b: '2',
  c: '2',
  d: '3',
  e: '3',
  f: '3',
  g: '4',
  h: '4',
  i: '4',
  j: '5',
  k: '5',
  l: '5',
  m: '6',
  n: '6',
  o: '6',
  p: '7',
  q: '7',
  r: '7',
  s: '7',
  t: '8',
  u: '8',
  v: '8',
  w: '9',
  x: '9',
  y: '9',
  z: '9',
}

function derivePort(name) {
  return [...name.toLowerCase()]
    .map(char => (/[0-9]/.test(char) ? char : (T9_DIGITS[char] ?? '')))
    .join('')
}

const port = values.port ?? derivePort(appName)

function fail(message) {
  console.error(`\nError: ${message}`)
  process.exit(1)
}

function info(message) {
  console.log(`- ${message}`)
}

function sourcePath(relativePath) {
  const absolutePath = path.join(sourceRoot, relativePath)
  if (!fs.existsSync(absolutePath)) {
    fail(`Missing baseline file: ${absolutePath}`)
  }
  return absolutePath
}

function copyFile(relativePath) {
  const to = path.join(appDir, relativePath)
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.copyFileSync(sourcePath(relativePath), to)
  info(`Copied ${relativePath}`)
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`)
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function detectPackageManager(directory) {
  if (
    fs.existsSync(path.join(directory, 'pnpm-lock.yaml')) ||
    fs.existsSync(path.join(directory, 'pnpm-workspace.yaml'))
  ) {
    return 'pnpm'
  }
  if (fs.existsSync(path.join(directory, 'yarn.lock'))) return 'yarn'
  if (
    fs.existsSync(path.join(directory, 'bun.lockb')) ||
    fs.existsSync(path.join(directory, 'bun.lock'))
  ) {
    return 'bun'
  }
  return 'npm'
}

function runScript(packageManager, scriptName) {
  execFileSync(packageManager, ['run', scriptName], {
    cwd: appDir,
    stdio: 'inherit',
  })
}

function main() {
  if (!fs.existsSync(path.join(appDir, 'package.json'))) {
    fail(`No package.json found in ${appDir}`)
  }
  if (!fs.existsSync(path.join(appDir, 'src', 'routes', '__root.tsx'))) {
    fail(
      `No src/routes/__root.tsx found in ${appDir}. Run this after creating the TanStack Start app.`
    )
  }

  const portNumber = Number(port)
  const derived = values.port === undefined
  if (
    !/^\d+$/.test(port) ||
    (port.length > 1 && port.startsWith('0')) ||
    portNumber < 1 ||
    portNumber > 65535
  ) {
    fail(
      derived
        ? `Could not derive a valid dev port from app name "${appName}" (got "${port}"). Pass --port explicitly.`
        : `Invalid --port "${port}". Use a TCP port between 1 and 65535.`
    )
  }
  if (derived && portNumber < 1024) {
    console.warn(
      `\nWarning: derived port ${portNumber} is privileged (<1024); binding it may require elevated permissions. Pass --port to override.`
    )
  }

  info(`Bootstrapping ${appDir}`)

  copyFile('prettier.config.js')
  copyFile('src/styles.css')

  fs.cpSync(
    path.join(sourceRoot, 'src', 'components'),
    path.join(appDir, 'src', 'components'),
    { recursive: true, force: true }
  )
  info('Copied src/components')

  const publicDestination = path.join(appDir, 'public')
  fs.rmSync(publicDestination, { recursive: true, force: true })
  fs.cpSync(path.join(sourceRoot, 'public'), publicDestination, {
    recursive: true,
  })
  info('Replaced public assets')

  copyFile('.vscode/settings.json')

  let rootContent = fs.readFileSync(sourcePath('src/routes/__root.tsx'), 'utf8')
  if (!/const DEFAULT_TITLE = '[^']*'/.test(rootContent)) {
    fail('Could not find DEFAULT_TITLE in the baseline __root.tsx')
  }
  rootContent = rootContent.replace(
    /const DEFAULT_TITLE = '[^']*'/,
    `const DEFAULT_TITLE = ${JSON.stringify(title)}`
  )
  fs.writeFileSync(
    path.join(appDir, 'src', 'routes', '__root.tsx'),
    rootContent
  )
  info('Replaced src/routes/__root.tsx')

  let indexContent = fs.readFileSync(sourcePath('src/routes/index.tsx'), 'utf8')
  if (!/<h1[^>]*>[^<]*<\/h1>/.test(indexContent)) {
    fail('Could not find an <h1> in the baseline index.tsx')
  }
  indexContent = indexContent.replace(
    /(<h1[^>]*>)[^<]*(<\/h1>)/,
    (_, open, close) => `${open}${escapeHtml(title)}${close}`
  )
  fs.writeFileSync(
    path.join(appDir, 'src', 'routes', 'index.tsx'),
    indexContent
  )
  info('Replaced src/routes/index.tsx')

  const manifestPath = path.join(publicDestination, 'manifest.json')
  const manifest = readJson(manifestPath)
  manifest.name = title
  manifest.short_name = shortName
  writeJson(manifestPath, manifest)
  info(`Updated public/manifest.json (${title}, ${shortName})`)

  const packageJsonPath = path.join(appDir, 'package.json')
  const packageJson = readJson(packageJsonPath)
  if (!packageJson.scripts?.dev) {
    fail('package.json has no dev script')
  }
  packageJson.scripts.dev = /--port\s+\d+/.test(packageJson.scripts.dev)
    ? packageJson.scripts.dev.replace(/--port\s+\d+/, `--port ${port}`)
    : `${packageJson.scripts.dev} --port ${port}`
  writeJson(packageJsonPath, packageJson)
  info(`Updated dev port to ${port}`)

  const eslintPath = path.join(appDir, 'eslint.config.js')
  if (fs.existsSync(eslintPath)) {
    let eslintContent = fs.readFileSync(eslintPath, 'utf8')
    const ignoresMatch = eslintContent.match(/ignores:\s*\[([^\]]*)\]/)
    if (ignoresMatch) {
      const needed = ['.output', '.tanstack', 'dist', 'dist-ssr']
      const entries = ignoresMatch[1]
        .split(',')
        .map(entry => entry.trim())
        .filter(Boolean)
      const bareEntries = new Set(
        entries.map(entry => entry.replace(/^['"]|['"]$/g, ''))
      )
      for (const entry of needed) {
        if (!bareEntries.has(entry)) entries.push(`'${entry}'`)
      }
      eslintContent = eslintContent.replace(
        ignoresMatch[0],
        `ignores: [${entries.join(', ')}]`
      )
      fs.writeFileSync(eslintPath, eslintContent)
      info('Added build folders to ESLint ignores')
    } else {
      console.warn(
        'Warning: could not find an ignores array in eslint.config.js'
      )
    }
  }

  fs.rmSync(path.join(appDir, '.output'), { recursive: true, force: true })
  info('Removed create-time .output artifacts')

  const ctaPath = path.join(appDir, '.cta.json')
  let cta = null
  if (fs.existsSync(ctaPath)) {
    try {
      cta = readJson(ctaPath)
    } catch {
      cta = null
    }
  }
  if (!values['keep-demos'] && cta?.includeExamples) {
    const demoFiles = [
      'src/components/Header.tsx',
      'src/components/Footer.tsx',
      'src/components/ThemeToggle.tsx',
      'src/routes/about.tsx',
    ]
    for (const file of demoFiles) {
      const absolutePath = path.join(appDir, file)
      if (fs.existsSync(absolutePath)) {
        fs.rmSync(absolutePath)
        info(`Removed demo file ${file}`)
      }
    }
    fs.rmSync(path.join(appDir, 'src', 'routes', 'demo'), {
      recursive: true,
      force: true,
    })
  }

  const packageManager = detectPackageManager(appDir)
  if (!values['skip-install']) {
    const addArgs = {
      pnpm: ['add', '-D', 'prettier-plugin-tailwindcss'],
      npm: ['install', '-D', 'prettier-plugin-tailwindcss'],
      yarn: ['add', '-D', 'prettier-plugin-tailwindcss'],
      bun: ['add', '-d', 'prettier-plugin-tailwindcss'],
    }
    info(`Installing prettier-plugin-tailwindcss with ${packageManager}`)
    execFileSync(packageManager, addArgs[packageManager], {
      cwd: appDir,
      stdio: 'inherit',
    })
  }

  const prettierIgnorePath = path.join(appDir, '.prettierignore')
  if (fs.existsSync(prettierIgnorePath)) {
    const needed = ['.output', '.tanstack', 'dist', 'dist-ssr']
    const lines = fs
      .readFileSync(prettierIgnorePath, 'utf8')
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
    for (const entry of needed) {
      if (!lines.includes(entry)) lines.push(entry)
    }
    fs.writeFileSync(prettierIgnorePath, `${lines.join('\n')}\n`)
    info('Added build folders to .prettierignore')
  }

  const pluginInstalled = fs.existsSync(
    path.join(appDir, 'node_modules', 'prettier-plugin-tailwindcss')
  )
  const prettierBinary = path.join(
    appDir,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'prettier.cmd' : 'prettier'
  )

  if (!values['skip-format']) {
    if (!pluginInstalled) {
      console.warn(
        'Warning: prettier-plugin-tailwindcss is not installed; skipped formatting'
      )
    } else if (fs.existsSync(prettierBinary)) {
      info('Formatting the project')
      execFileSync(prettierBinary, ['--write', '.'], {
        cwd: appDir,
        stdio: 'inherit',
      })
    } else {
      console.warn('Warning: prettier not found; skipped formatting')
    }
  }

  if (values.verify) {
    for (const scriptName of ['lint', 'check', 'build']) {
      info(`Running ${packageManager} run ${scriptName}`)
      runScript(packageManager, scriptName)
    }
  }

  console.log(`\nBootstrap complete: ${appDir}`)
  console.log(`  Title: ${title}`)
  console.log(`  Short name: ${shortName}`)
  console.log(`  Dev port: ${port}`)
  if (values['skip-install']) {
    console.log(
      '  Skipped install: add prettier-plugin-tailwindcss before running check/format.'
    )
  }
  if (!values.verify) {
    console.log('  Next: run format, lint, check, and build.')
  }
}

main()
