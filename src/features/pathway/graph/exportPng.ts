import type { dia } from '@joint/core'

const MAX_SIZE = 8000
const PADDING = 20

/** A picture of the whole graph, whatever part of it is in view. */
export async function exportPng(paper: dia.Paper): Promise<Blob> {
  const area = paper.model.getBBox()!.inflate(PADDING)
  const scale = Math.min(2, MAX_SIZE / Math.max(area.width, area.height))
  const width = Math.round(area.width * scale)
  const height = Math.round(area.height * scale)

  const svg = paper.svg.cloneNode(true) as SVGSVGElement
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  svg.setAttribute('viewBox', `${area.x} ${area.y} ${area.width} ${area.height}`)
  svg.setAttribute('width', String(width))
  svg.setAttribute('height', String(height))
  // The view is moved and zoomed with a transform on this group.
  svg.querySelector('.joint-layers')?.removeAttribute('transform')
  // The style sheet that hides these does not come along.
  svg.querySelectorAll('[joint-selector="farLabel"]').forEach(label => label.remove())

  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
  )
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')!
    context.fillStyle = 'white'
    context.fillRect(0, 0, width, height)
    context.drawImage(image, 0, 0, width, height)
    return await new Promise((resolve, reject) =>
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('The picture is too large'))))
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}
