// Keynote-inspired cinematic transition choreography for the Spinal Reflex presentation

export const KEYNOTE_EASE = [0.22, 1, 0.36, 1]
export const DEPTH_EASE = [0.16, 1, 0.3, 1]
export const GENTLE_SPRING = { type: 'spring', stiffness: 170, damping: 26, mass: 0.9 }

export const SLIDE_ARCHETYPE = {
  hero: 'cover',
  anatomy: 'anatomy',
  mechanism: 'mechanism',
  fidelity: 'architecture',
  'interactive-lab': 'lab',
  'visual-renders': 'renders',
  behaviorspace: 'results',
  architecture: 'architecture',
  'pedagogy-roadmap': 'pedagogy',
  'defense-closing': 'closing',
}

const DURATIONS = {
  cover: { enter: 1.05, exit: 0.85 },
  anatomy: { enter: 0.95, exit: 0.8 },
  mechanism: { enter: 0.95, exit: 0.8 },
  architecture: { enter: 0.9, exit: 0.78 },
  lab: { enter: 0.85, exit: 0.72 },
  renders: { enter: 0.95, exit: 0.8 },
  results: { enter: 0.95, exit: 0.8 },
  pedagogy: { enter: 0.95, exit: 0.8 },
  closing: { enter: 1.12, exit: 0.88 },
}

/**
 * Generates direction-aware spatial slide variants tailored per slide archetype.
 * NEXT (dir >= 0): current exits left & recedes; next enters from right & scales into focus.
 * PREV (dir < 0): reverses cleanly.
 */
export function getSlideStageVariants(archetype, reducedMotion = false) {
  if (reducedMotion) {
    return {
      enter: { opacity: 0 },
      center: { opacity: 1, transition: { duration: 0.25 } },
      exit: { opacity: 0, transition: { duration: 0.2 } },
    }
  }

  const timing = DURATIONS[archetype] || DURATIONS.anatomy
  const ease = archetype === 'cover' || archetype === 'closing' ? DEPTH_EASE : KEYNOTE_EASE
  const isLab = archetype === 'lab'
  const enterScale = archetype === 'cover' ? 0.92 : archetype === 'closing' ? 0.93 : isLab ? 0.97 : 0.95
  const exitScale = isLab ? 0.95 : 0.91
  const travel = isLab ? '10%' : '14%'
  const negTravel = isLab ? '-10%' : '-14%'
  const tilt = isLab ? 1.5 : 3.5

  return {
    enter: (dir) => ({
      opacity: 0,
      x: dir >= 0 ? travel : negTravel,
      scale: enterScale,
      rotateY: dir >= 0 ? -tilt : tilt,
      filter: isLab ? 'blur(0px)' : 'blur(3px)',
      zIndex: 2,
    }),
    center: {
      opacity: 1,
      x: '0%',
      scale: 1,
      rotateY: 0,
      filter: 'blur(0px)',
      zIndex: 2,
      transition: {
        duration: timing.enter,
        ease,
        opacity: { duration: timing.enter * 0.72, ease: 'easeOut' },
        filter: { duration: timing.enter * 0.68, ease: 'easeOut' },
      },
    },
    exit: (dir) => ({
      opacity: 0,
      x: dir >= 0 ? negTravel : travel,
      scale: exitScale,
      rotateY: dir >= 0 ? tilt : -tilt,
      filter: isLab ? 'blur(0px)' : 'blur(3px)',
      zIndex: 1,
      transition: {
        duration: timing.exit,
        ease,
        opacity: { duration: timing.exit * 0.78, ease: 'easeInOut' },
      },
    }),
  }
}

export const slideHeaderVariants = {
  enter: (dir) => ({
    opacity: 0,
    x: dir >= 0 ? 36 : -36,
    y: 6,
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: { duration: 0.75, ease: KEYNOTE_EASE, delay: 0.08 },
  },
  exit: (dir) => ({
    opacity: 0,
    x: dir >= 0 ? -28 : 28,
    transition: { duration: 0.45, ease: KEYNOTE_EASE },
  }),
}

export const staggerContainer = (delayChildren = 0.14, staggerChildren = 0.07) => ({
  hidden: {},
  visible: {
    transition: {
      delayChildren,
      staggerChildren,
    },
  },
})

export const revealUpItem = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.65, ease: KEYNOTE_EASE },
  },
}

export const revealLateralItem = (fromX = 24) => ({
  hidden: { opacity: 0, x: fromX, scale: 0.985 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.72, ease: KEYNOTE_EASE },
  },
})

export const diagramPanelReveal = {
  hidden: { opacity: 0, scale: 0.95, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.85, ease: DEPTH_EASE, delay: 0.12 },
  },
}
