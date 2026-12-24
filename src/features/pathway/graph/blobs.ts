/** Numbers between 0 and 1 that look random, but are always the same for the same text. */
export const createRandom = (seed: string) => {
  let state = 2166136261
  for (const letter of seed) state = Math.imul(state ^ letter.codePointAt(0)!, 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export interface Blob {
  width: number
  height: number
  /** How far the bumps reach in from the sides. */
  depth: number
  radius: number
  /** Draws the same outline this much further in. */
  inset?: number
}

/** The point and the direction outwards after `distance` along a rectangle with round corners. */
const walk = (distance: number, width: number, height: number, radius: number) => {
  const corner = (Math.PI / 2) * radius
  const sides = [width - 2 * radius, height - 2 * radius, width - 2 * radius, height - 2 * radius]
  // Clockwise, from the left end of the top.
  let [x, y, angle, left] = [radius, 0, 0, distance]
  for (const side of sides) {
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)]
    const straight = Math.min(left, side)
    x += dx * straight
    y += dy * straight
    left -= side
    if (left <= 0) return { x, y, normalX: dy, normalY: -dx }
    const turned = Math.min(left, corner) / radius
    const [centerX, centerY] = [x - dy * radius, y + dx * radius]
    const [normalX, normalY] = [Math.sin(angle + turned), -Math.cos(angle + turned)]
    x = centerX + normalX * radius
    y = centerY + normalY * radius
    left -= corner
    if (left <= 0) return { x, y, normalX, normalY }
    angle += Math.PI / 2
  }
  return { x, y, normalX: 0, normalY: -1 }
}

/** An outline with soft bumps, like a folded protein. The same seed has them in the same places. */
export const getBlobPath = (seed: string, { width, height, depth, radius, inset = 0 }: Blob) => {
  const random = createRandom(seed)
  const waves = [2 + random(), 4 + random() * 1.99, 7 + random() * 2.99].map((count, index) => ({
    count: Math.floor(count),
    phase: random() * 2 * Math.PI,
    weight: [0.5, 0.32, 0.18][index],
  }))
  const round = Math.min(radius, width / 2, height / 2)
  const length = 2 * (width + height) - (8 - 2 * Math.PI) * round
  const count = Math.max(28, Math.round(length / 20))
  const points = Array.from({ length: count }, (_, index) => {
    const { x, y, normalX, normalY } = walk((index / count) * length, width, height, round)
    const angle = (index / count) * 2 * Math.PI
    const wave = waves.reduce(
      (sum, { count, phase, weight }) => sum + weight * Math.sin(count * angle + phase),
      0
    )
    const inwards = inset + (depth * (1 - wave)) / 2
    return [x - normalX * inwards, y - normalY * inwards]
  })
  const print = (...values: number[]) => values.map(value => value.toFixed(1)).join(' ')
  // Through the middle of every two points, so there is no corner anywhere.
  const middles = points.map(([x, y], index) => {
    const [nextX, nextY] = points[(index + 1) % count]
    return [(x + nextX) / 2, (y + nextY) / 2]
  })
  const curves = middles.map(([x, y], index) => `Q${print(...points[index])} ${print(x, y)}`)
  return `M${print(...middles[count - 1])}${curves.join('')}Z`
}

/** A small protein, for lists and headings. Draw it in a square of 100. */
export const getProteinPath = (name: string) =>
  getBlobPath(name, { width: 100, height: 100, depth: 26, radius: 44 })

/** What the inside of a cell looks like: full of proteins. A picture to repeat as a background. */
export const getCrowdImage = (colors: string[]) => {
  const size = 600
  const perRow = 10
  const random = createRandom('cytoplasm')
  const shapes = Array.from({ length: perRow ** 2 }, (_, index) => {
    const width = 26 + random() * 38
    const height = 22 + random() * 34
    const path = getBlobPath(`crowd ${index}`, { width, height, depth: 9, radius: 26 })
    const x = ((index % perRow) + 0.25 + random() * 0.6) * (size / perRow)
    const y = (Math.floor(index / perRow) + 0.25 + random() * 0.6) * (size / perRow)
    const turn = `rotate(${Math.round(random() * 360)} ${Math.round(width / 2)} ${Math.round(height / 2)})`
    const color = colors[Math.floor(random() * colors.length)]
    // Again on the other side when it goes over the edge, so the picture repeats without a seam.
    const getPlaces = (start: number) => (start + 70 > size ? [start, start - size] : [start])
    return getPlaces(x).flatMap(left =>
      getPlaces(y).map(
        top =>
          `<path fill="${color}" transform="translate(${Math.round(left)} ${Math.round(top)}) ${turn}" d="${path}"/>`
      )
    )
  })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${shapes.flat().join('')}</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
