/**
 * Shared, mutable state between the DOM (GSAP scroll, pointer events) and the
 * 3D scene's render loop. Mutated directly to avoid React re-renders every frame.
 */
export const heroState = {
  /** 0 → 1 as the pinned hero is scrolled through. */
  progress: 0,
  /** Pointer position, -1 → 1 on each axis. */
  pointerX: 0,
  pointerY: 0,
  /** Extra spin from dragging; decays over time. */
  spinVelocity: 0,
  /** Pixels dragged since the last press, to tell drags from clicks. */
  dragDistance: 0,
}
