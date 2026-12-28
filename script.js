// =====================================================
// madebyprodigy.com
//   1. Code pop-ups   2. Phone menu   3. Menu highlight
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

// ---------- 2. PHONE MENU ----------
// The "Menu" button opens and closes the list on small screens

const menu = document.querySelector('.menu')
const menuButton = document.querySelector('.menu-button')

function setMenuOpen(open) {
  menu.classList.toggle('open', open)
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.textContent = open ? 'Close' : 'Menu'
}

menuButton.addEventListener('click', () => setMenuOpen(!menu.classList.contains('open')))

// Close after picking a link, tapping outside the menu, or pressing Esc
document.addEventListener('click', (event) => {
  if (event.target.closest('.menu a') || !event.target.closest('.menu')) setMenuOpen(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenuOpen(false)
    menuButton.focus()
  }
})

// ---------- 3. MENU HIGHLIGHT ----------
// On the home page, lights up ONE link: the section you clicked or scrolled to.
// The links are in the same order as the sections on the page.

const sectionLinks = [...document.querySelectorAll('.menu-groups a[href^="#"]')]

function highlight(activeLink) {
  for (const link of sectionLinks) {
    if (link === activeLink) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
  }
}

// The current section is the last one whose top has passed a line 40% down the screen
function findCurrentLink() {
  if (window.scrollY === 0) return sectionLinks[0]

  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  if (atBottom) return sectionLinks.at(-1)

  const line = window.innerHeight * 0.4
  const passed = sectionLinks.filter(
    (link) => document.querySelector(link.hash).getBoundingClientRect().top <= line,
  )
  return passed.at(-1) ?? sectionLinks[0]
}

if (sectionLinks.length > 0) {
  // After a click, keep that link lit until the visitor scrolls by themselves.
  // Without this, short sections near the bottom could light up the wrong link.
  let clicked = sectionLinks.find((link) => link.hash === window.location.hash) ?? null
  const update = () => highlight(clicked ?? findCurrentLink())

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]')
    if (!link) return
    clicked = sectionLinks.find((item) => item.hash === link.hash) ?? null
    update()
  })

  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) {
    window.addEventListener(type, () => { clicked = null }, { passive: true })
  }
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  update()
}
