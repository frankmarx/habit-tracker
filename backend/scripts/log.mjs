// Terminal output helpers for scripts/: colors, a header, and check marks.

const wrap = (code) => (text) => (process.stdout.isTTY ? `\x1b[${code}m${text}\x1b[0m` : String(text))

export const c = { bold: wrap(1), dim: wrap(2), green: wrap(32), yellow: wrap(33) }

export const header = (title, detail) => console.log(`\n  ${c.bold(title)}\n  ${c.dim(detail)}\n`)
export const ok = (label, detail) => console.log(`  ${c.green('✓')} ${label}  ${c.dim(detail)}`)
export const skip = (label, detail) => console.log(`  ${c.dim('·')} ${label}  ${c.dim(detail)}`)
export const elapsed = (start) => `${((Date.now() - start) / 1000).toFixed(1)}s`
