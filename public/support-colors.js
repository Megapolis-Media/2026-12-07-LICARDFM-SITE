const fallback = [14, 116, 144]
const accentProperties = ['--support-accent', '--brand-primary', '--color-primary', '--primary-color', '--accent-color', '--accent']
const whiteTextLimit = 1.05 / 4.5 - 0.05

function luminance(color) {
  const [red, green, blue] = color.map(channel => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return red * 0.2126 + green * 0.7152 + blue * 0.0722
}

function hex(color) {
  return '#' + color.map(channel => channel.toString(16).padStart(2, '0')).join('')
}

function isChromatic(color) {
  return color && Math.max(...color) - Math.min(...color) >= 24
}

function selectAccent(widget) {
  const doc = widget.ownerDocument
  const view = doc.defaultView
  const pixel = doc.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!pixel) return fallback

  const parsed = new Map()
  function parse(value) {
    const color = value?.trim()
    if (!color || !view.CSS.supports('color', color)) return null
    if (!parsed.has(color)) {
      pixel.clearRect(0, 0, 1, 1)
      // Convert CSS colors to sRGB channels for contrast checks.
      pixel.fillStyle = 'transparent'
      pixel.fillStyle = color
      pixel.fillRect(0, 0, 1, 1)
      const [red, green, blue, alpha] = pixel.getImageData(0, 0, 1, 1).data
      parsed.set(color, alpha === 255 ? [red, green, blue] : null)
    }
    return parsed.get(color)
  }

  const explicit = parse(widget.getAttribute('header-color'))
  if (explicit) return explicit

  const widgetStyle = view.getComputedStyle(widget)
  for (const property of accentProperties) {
    const color = parse(widgetStyle.getPropertyValue(property))
    if (color) return color
  }

  const content = doc.querySelector('main, [role="main"]') || doc.body
  const buttonColors = new Map()
  const buttons = content.querySelectorAll('button:not(:disabled), [role="button"], input[type="submit"]:not(:disabled), a.button, a.btn')
  for (const button of Array.from(buttons).slice(0, 32)) {
    if (button.getAttribute('aria-disabled') === 'true' || !button.getClientRects().length) continue
    const color = parse(view.getComputedStyle(button).backgroundColor)
    if (isChromatic(color)) buttonColors.set(color, (buttonColors.get(color) || 0) + 1)
  }
  const primary = [...buttonColors].sort((first, second) => second[1] - first[1])[0]
  if (primary) return primary[0]

  for (const meta of doc.querySelectorAll('meta[name="theme-color"]')) {
    if (meta.media && !view.matchMedia(meta.media).matches) continue
    const color = parse(meta.content)
    if (isChromatic(color)) return color
  }

  for (const page of [doc.body, doc.documentElement]) {
    const color = parse(view.getComputedStyle(page).backgroundColor)
    if (isChromatic(color)) return color
  }
  return fallback
}

export function supportColors(widget) {
  const accent = selectAccent(widget)
  let ink = accent
  while (luminance(ink) > whiteTextLimit) {
    ink = ink.map(channel => Math.floor(channel * 0.8))
  }
  return { accent: hex(accent), text: luminance(accent) > whiteTextLimit ? '#000' : '#fff', ink: hex(ink) }
}
