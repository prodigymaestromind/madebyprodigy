// =====================================================
// madebyprodigy.com
//   1. Code pop-ups   2. Menu highlight   3. Snow
// The site still works if this file doesn't load.
// =====================================================

// ---------- 1. CODE POP-UPS ----------
// Each "View code" button is a normal link to GitHub.
// This opens the pop-up named in data-dialog instead.

const KEYWORDS =
  'boolean|break|byte|catch|char|continue|double|else|false|final|for|if|int|long|new|null|private|public|return|static|throw|throws|true|try|var|void|while'

// Finds comments first, then text in quotes, then Java keywords
const TOKENS = new RegExp(
  `(?<comment>//[^\\n]*)|(?<string>"[^"\\n]*"|'[^'\\n]*')|(?<keyword>\\b(?:${KEYWORDS})\\b)`,
  'g',
)

// Adds color to one block of Java code
function colorCode(block) {
  const source = block.textContent
  const parts = []
  let end = 0

  for (const match of source.matchAll(TOKENS)) {
    const type = Object.keys(match.groups).find((name) => match.groups[name])
    const span = document.createElement('span')
    span.className = `code-${type}`
    span.textContent = match[0]
    parts.push(source.slice(end, match.index), span)
    end = match.index + match[0].length
  }

  block.replaceChildren(...parts, source.slice(end))
}

for (const link of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(link.dataset.dialog)

  colorCode(dialog.querySelector('pre code'))

  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return // let people open a new tab
    event.preventDefault()
    dialog.showModal()
  })

  // Close with the button, or by clicking outside the box. Esc works by itself.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close()
  })
}

// ---------- 2. MENU HIGHLIGHT ----------
// On the home page, marks the section you're looking at

const sectionLinks = [...document.querySelectorAll('.menu a[href^="#"]:not(.logo)')]
const sections = sectionLinks.map((link) => document.querySelector(link.hash))

const watcher = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const link = sectionLinks[sections.indexOf(entry.target)]
      if (entry.isIntersecting) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
  },
  { rootMargin: '-35% 0px -64% 0px' }, // a thin line about a third of the way down the screen
)
sections.forEach((section) => watcher.observe(section))

// ---------- 3. SNOW ----------
// Falls from December 1 to January 1. The button turns it off, and the browser remembers.

const SNOW_KEY = 'snow-off'
const FLAKES = 28
const today = new Date()
const isSnowSeason = today.getMonth() === 11 || (today.getMonth() === 0 && today.getDate() === 1)
const wantsLessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const random = (min, max) => min + Math.random() * (max - min)

// Saved settings can be blocked in private windows, so these never crash the page
function readSnowOff() {
  try { return localStorage.getItem(SNOW_KEY) === 'yes' } catch { return false }
}
function saveSnowOff(off) {
  try { localStorage.setItem(SNOW_KEY, off ? 'yes' : 'no') } catch { /* not saved, that's fine */ }
}

function makeSnow() {
  const snow = document.createElement('div')
  snow.className = 'snow'
  snow.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < FLAKES; i++) {
    const flake = document.createElement('span')
    const size = random(3, 9)
    flake.style.cssText = `left:${random(0, 100)}%; width:${size}px; height:${size}px; opacity:${random(0.15, 0.5)}; animation-duration:${random(12, 26)}s; animation-delay:-${random(0, 26)}s`
    snow.append(flake)
  }
  return snow
}

if (isSnowSeason && !wantsLessMotion) {
  const button = document.querySelector('[data-snow]')
  const snow = makeSnow()
  let off = readSnowOff()

  const label = document.createElement('span')
  label.className = 'snow-label'
  button.append('❄️ ', label)

  const show = () => {
    snow.hidden = off
    label.textContent = off ? 'Turn snow on' : 'Turn snow off'
    button.setAttribute('aria-label', label.textContent)
  }

  button.addEventListener('click', () => {
    off = !off
    saveSnowOff(off)
    show()
  })

  document.body.append(snow)
  button.hidden = false
  show()
}
