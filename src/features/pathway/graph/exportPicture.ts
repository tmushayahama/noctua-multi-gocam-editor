import type { dia } from '@joint/core'
import { FONT_NAME } from './shapes'

const MAX_SIZE = 8000
const PADDING = 20

const getArea = (paper: dia.Paper) => paper.model.getBBox()!.inflate(PADDING)

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

/** The font of the page, to put in the picture. Without it the text is wider than its box. */
async function getFontFaces(): Promise<string> {
  const link = document.querySelector<HTMLLinkElement>(
    'link[rel="stylesheet"][href^="https://fonts.googleapis.com"]'
  )
  if (!link) return ''
  try {
    const css = await (await fetch(link.href)).text()
    // There is a font file for each alphabet, named in a comment.
    const faces = (css.match(/\/\* latin \*\/\s*@font-face \{[^}]*\}/g) ?? []).filter(face =>
      face.includes(FONT_NAME)
    )
    const urls = new Set(faces.flatMap(face => face.match(/https:[^)]+/) ?? []))
    const files = await Promise.all(
      [...urls].map(async url => ({ url, data: await toDataUrl(await (await fetch(url)).blob()) }))
    )
    return files.reduce((text, { url, data }) => text.replaceAll(url, data), faces.join('\n'))
  } catch {
    // Another font is better than no picture.
    return ''
  }
}

/** The whole graph, whatever part of it is in view. */
export async function exportSvg(paper: dia.Paper, scale = 1): Promise<Blob> {
  const area = getArea(paper)
  const svg = paper.svg.cloneNode(true) as SVGSVGElement
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  svg.setAttribute('viewBox', `${area.x} ${area.y} ${area.width} ${area.height}`)
  svg.setAttribute('width', String(Math.round(area.width * scale)))
  svg.setAttribute('height', String(Math.round(area.height * scale)))
  // The view is moved and zoomed with a transform on this group.
  svg.querySelector('.joint-layers')?.removeAttribute('transform')
  // The style sheet that hides these does not come along.
  svg
    .querySelectorAll('[joint-selector^="far"], [joint-selector="summary"]')
    .forEach(shape => shape.remove())
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  style.textContent = await getFontFaces()
  svg.prepend(style)
  return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
}

/** The same with a white background, and never too large for a browser. */
export async function exportPng(paper: dia.Paper): Promise<Blob> {
  const area = getArea(paper)
  const scale = Math.min(2, MAX_SIZE / Math.max(area.width, area.height))
  const url = URL.createObjectURL(await exportSvg(paper, scale))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.fillStyle = 'white'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve, reject) =>
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('The picture is too large'))))
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}
