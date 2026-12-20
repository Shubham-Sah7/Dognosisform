/**
 * A few soft scent wisps that lift off a chosen answer and drift towards the
 * dog (left on desktop, up on phones). They hand over to the 3D scent stream
 * at the panel's edge, so the scent visibly travels from the answer to the
 * dog's nose. Purely decorative; skipped when reduced motion is preferred.
 */
const COLORS = ["#7CCFAC", "#B9E4CF", "#E7B75F", "#9ED8BE"]

export function puffScent(from: Element | null) {
  if (!from || typeof window === "undefined") return
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const rect = from.getBoundingClientRect()
  const desktop = window.innerWidth >= 1024
  const count = 9

  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span")
    const size = 6 + Math.random() * 8
    const startX = rect.left + rect.width * (0.25 + Math.random() * 0.5)
    const startY = rect.top + rect.height * (0.3 + Math.random() * 0.4)
    Object.assign(dot.style, {
      position: "fixed",
      left: `${startX}px`,
      top: `${startY}px`,
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: "999px",
      background: `radial-gradient(circle, ${COLORS[i % COLORS.length]} 0%, transparent 70%)`,
      pointerEvents: "none",
      zIndex: "60",
      filter: "blur(0.5px)",
    } satisfies Partial<CSSStyleDeclaration>)
    dot.setAttribute("aria-hidden", "true")
    document.body.appendChild(dot)

    // Curl up and away towards the dog, then fade as the 3D stream takes over.
    const dx = desktop
      ? -(rect.left - window.innerWidth * 0.3) * (0.18 + Math.random() * 0.12)
      : (Math.random() - 0.5) * 60
    const dy = desktop ? -(30 + Math.random() * 50) : -(70 + Math.random() * 60)
    const curl = (Math.random() - 0.5) * 40
    const anim = dot.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0 },
        {
          transform: `translate(calc(-50% + ${dx * 0.35 + curl}px), calc(-50% + ${dy * 0.4}px)) scale(1.3)`,
          opacity: 0.95,
          offset: 0.35,
        },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.6)`,
          opacity: 0,
        },
      ],
      {
        duration: 900 + Math.random() * 400,
        delay: i * 45,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      }
    )
    anim.onfinish = () => dot.remove()
    anim.oncancel = () => dot.remove()
  }
}
