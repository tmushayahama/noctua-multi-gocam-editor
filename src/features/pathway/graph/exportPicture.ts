import type { dia } from '@joint/core'

const MAX_SIZE = 8000
const PADDING = 20

const getArea = (paper: dia.Paper) => paper.model.getBBox()!.inflate(PADDING)

/** The whole graph, whatever part of it is in view. */
export function exportSvg(paper: dia.Paper, scale = 1): Blob {
  const area = getArea(paper)
  const svg = paper.svg.cloneNode(true) as SVGSVGElement
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  svg.setAttribute('viewBox', `${area.x} ${area.y} ${area.width} ${area.height}`)
  svg.setAttribute('width', String(Math.round(area.width * scale)))
  svg.setAttribute('height', String(Math.round(area.height * scale)))
  // The view is moved and zoomed with a transform on this group.
  svg.querySelector('.joint-layers')?.removeAttribute('transform')
  // The style sheet that hides these does not come along.
  svg.querySelectorAll('[joint-selector="farLabel"]').forEach(label => label.remove())
  return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
}

/** The same with a white background, and never too large for a browser. */
export async function exportPng(paper: dia.Paper): Promise<Blob> {
  const area = getArea(paper)
  const scale = Math.min(2, MAX_SIZE / Math.max(area.width, area.height))
  const url = URL.createObjectURL(exportSvg(paper, scale))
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
