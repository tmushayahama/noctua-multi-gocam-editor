/** One notch of a mouse wheel doubles the size to this power. */
const MAX_STEP = 0.2

/** How much one turn of the wheel zooms, or two fingers on a touchpad. */
export const getWheelFactor = ({ deltaY, deltaMode, ctrlKey }: WheelEvent) => {
  // Browsers count in pixels, lines or pages.
  const perUnit = [0.002, 0.05, 1][deltaMode]
  // Pinching comes as small turns with Ctrl.
  const step = -deltaY * perUnit * (ctrlKey ? 10 : 1)
  return 2 ** Math.min(MAX_STEP, Math.max(-MAX_STEP, step))
}
