---
name: emil-design-eng
description: Apply Emil Kowalski's design engineering principles — micro-interactions, spring animations, and obsessive attention to detail — to UI components.
metadata:
  author: Emil Kowalski
  version: "1.0.0"
---

# Emil Design Engineering

## When to Use
Activate this skill when:
- Building UI components that need to feel polished, alive, and intentional
- Adding animations or transitions to web interfaces
- Reviewing UI code for missing micro-interactions or attention to detail
- Designing motion that communicates state changes (hover, press, focus, loading, error)
- Making a UI feel "crafted" rather than templated

---

## Philosophy

Emil Kowalski's design engineering is about the **gap between design and implementation** — the craft that happens when an engineer cares as deeply about the feel of an interaction as a designer cares about the look.

> "The difference between good and great UI is what happens between states."

Core tenets:
1. **Motion communicates meaning** — every animation should convey something (state change, hierarchy, causality)
2. **Physics-based feel** — spring animations feel alive; cubic-bezier curves feel mechanical
3. **Micro-interactions everywhere** — hover states, press feedback, focus rings, loading shimmer
4. **Detail compounds** — individually small, collectively transformative
5. **Never animate for decoration** — animation that adds no meaning should be removed

---

## Spring Animations

### Why Springs Over Easings
Cubic-bezier curves have a fixed duration — springs don't. Springs settle naturally based on stiffness and damping, making them feel physically real. UI that uses springs feels "grabbed" and "released" rather than "played."

### Recommended Library: Framer Motion (React)
```tsx
import { motion, useSpring, useTransform } from "framer-motion"

// Spring config vocabulary
const snappy = { type: "spring", stiffness: 400, damping: 30 }
const gentle = { type: "spring", stiffness: 200, damping: 25 }
const bouncy = { type: "spring", stiffness: 300, damping: 15 }
const slow   = { type: "spring", stiffness: 100, damping: 20 }
```

### Button Press Micro-interaction
```tsx
<motion.button
  whileHover={{ scale: 1.03 }}
  whileTap={{ scale: 0.97 }}
  transition={{ type: "spring", stiffness: 400, damping: 25 }}
  className="btn-primary"
>
  Click me
</motion.button>
```

### Card Hover Lift
```tsx
<motion.div
  whileHover={{ y: -4, boxShadow: "0 12px 32px rgba(0,0,0,0.12)" }}
  transition={{ type: "spring", stiffness: 300, damping: 25 }}
  className="card"
>
  {children}
</motion.div>
```

### Animated Presence (Mount/Unmount)
```tsx
import { AnimatePresence, motion } from "framer-motion"

<AnimatePresence>
  {isOpen && (
    <motion.div
      key="modal"
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.98 }}
      transition={{ type: "spring", stiffness: 350, damping: 28 }}
    >
      {children}
    </motion.div>
  )}
</AnimatePresence>
```

---

## Micro-Interactions Catalog

### 1. Hover States
Every interactive element needs a hover state. It should be subtle but unmistakable.
```css
/* Minimum viable hover */
.btn {
  transition: background-color 150ms ease, transform 150ms ease;
}
.btn:hover {
  background-color: var(--color-primary-hover);
  transform: translateY(-1px);
}
.btn:active {
  transform: translateY(0);
}
```

### 2. Focus Rings
Focus rings must be **visible** (accessibility) and **beautiful** (design).
```css
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
  border-radius: 4px;
  transition: outline-offset 100ms ease;
}
:focus-visible:is(button) {
  outline-offset: 4px;
}
```

### 3. Loading States
Loading should never be a frozen UI — always communicate progress.
```tsx
// Skeleton shimmer
<div className="animate-pulse bg-gray-200 rounded h-4 w-3/4" />

// Spinner with spring entrance
<motion.div
  initial={{ opacity: 0, scale: 0.8 }}
  animate={{ opacity: 1, scale: 1 }}
  transition={snappy}
  className="spinner"
/>

// Button loading state
<motion.button disabled={isPending} layout>
  {isPending ? (
    <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Spinner size={16} />
    </motion.span>
  ) : (
    <motion.span key="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      Submit
    </motion.span>
  )}
</motion.button>
```

### 4. Form Feedback
```tsx
// Error shake animation
const shakeVariants = {
  shake: {
    x: [0, -6, 6, -6, 6, 0],
    transition: { duration: 0.4 }
  }
}
<motion.input
  variants={shakeVariants}
  animate={hasError ? "shake" : ""}
/>

// Success checkmark draw
<motion.path
  initial={{ pathLength: 0 }}
  animate={{ pathLength: 1 }}
  transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
/>
```

### 5. Toast / Notification Entrance
```tsx
<motion.div
  initial={{ opacity: 0, y: 20, scale: 0.95 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  exit={{ opacity: 0, y: -10, scale: 0.95 }}
  transition={{ type: "spring", stiffness: 300, damping: 24 }}
  className="toast"
>
  {message}
</motion.div>
```

### 6. List Item Entry (Staggered)
```tsx
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 }
  }
}
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

<motion.ul variants={container} initial="hidden" animate="show">
  {items.map(i => (
    <motion.li key={i.id} variants={item}>{i.name}</motion.li>
  ))}
</motion.ul>
```

---

## Attention to Detail Checklist

### Typography
- [ ] Line-height is at least 1.5 for body text, 1.2–1.3 for headings
- [ ] Font sizes use a consistent type scale (not arbitrary px values)
- [ ] Text doesn't exceed 65–75 characters per line (readable measure)
- [ ] Letter-spacing on all-caps labels (`tracking-widest`)
- [ ] No text is pure `#000000` black; use `#1a1a1a` or similar softer black

### Spacing
- [ ] Spacing is derived from a consistent scale (4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px)
- [ ] Components have enough breathing room — when in doubt, add more space
- [ ] Related elements are closer to each other than unrelated ones (Gestalt proximity)

### Color & Shadows
- [ ] Primary interactive color has at least 3 states: default, hover, active/pressed
- [ ] Shadows express elevation, not decoration — fewer, softer, with correct offsets
- [ ] Dark mode uses semantic color tokens, not hardcoded hex values

### Icons
- [ ] Icons are consistent in style (all outline, all filled, or all duotone — never mixed)
- [ ] Icon sizes align to the type scale (16px with body text, 20px with large text)
- [ ] Interactive icons have hover/active states matching the design system

### Transitions
- [ ] All CSS `transition` rules specify `duration` and `timing-function` (never bare `transition: all`)
- [ ] Transitions are 100–300ms for micro-interactions; never more than 500ms for UI
- [ ] Enter animations are faster than exit animations (feels snappier)
- [ ] Animations respect `prefers-reduced-motion`

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Motion Anti-Patterns
| Anti-Pattern | Better Approach |
|---|---|
| Animating `width` / `height` (triggers layout) | Animate `transform: scaleX/Y` or use `layout` prop in Framer |
| Duration > 400ms for UI transitions | Keep UI transitions under 300ms |
| Bouncy animations on destructive actions (delete, error) | Reserve bounce for positive/playful moments |
| Animating everything | Animate only state-change moments |
| No exit animation | Always pair `AnimatePresence` with `exit` prop |
| `transition: all` in CSS | Enumerate specific properties |
| Animation without `prefers-reduced-motion` support | Always add the media query |
