---
name: react-best-practices
description: Apply React component patterns, hooks best practices, and performance optimization techniques from Vercel Labs engineering guidelines.
metadata:
  author: Vercel Labs
  version: "1.0.0"
---

# React Best Practices

## When to Use
Activate this skill when:
- Writing new React components or refactoring existing ones
- Reviewing React code for quality, performance, or correctness
- Deciding between component patterns (HOCs, render props, hooks, composition)
- Optimizing React app performance (unnecessary renders, bundle size, lazy loading)
- Setting up data fetching, state management, or form handling in React

---

## Component Design Principles

### 1. Prefer Function Components + Hooks
- Always use function components with hooks over class components
- Hooks are the React-idiomatic way to share stateful logic
- Avoid class components unless integrating with legacy error boundaries

### 2. Single Responsibility
- Each component should do one thing well
- Split large components into smaller, focused ones
- Keep render logic lean; extract complex logic to hooks or utilities

### 3. Composition Over Inheritance
- Build flexible UIs using `children` and render props
- Use compound components for related UI pieces (e.g. `<Tabs>`, `<Tab>`, `<TabPanel>`)
- Prefer composition to deeply nested prop drilling

### 4. Co-locate State
- Keep state as close to where it's used as possible
- Lift state only when genuinely needed by a parent or sibling
- Avoid global state for local UI concerns (modals, toggles)

---

## Hooks Guidelines

### useState
- Initialize with the correct type; avoid `null` when you can use a sensible default
- Use functional updates (`setCount(c => c + 1)`) when new state depends on old state
- Split unrelated state into separate `useState` calls for clarity

### useEffect
- Declare all dependencies in the dependency array — never suppress the lint rule without a comment
- Each effect should handle one concern; split multiple concerns into multiple effects
- Always return a cleanup function when setting up subscriptions, timers, or event listeners
- Prefer data fetching via libraries (SWR, TanStack Query) over raw `useEffect` + `fetch`

### useCallback & useMemo
- Use `useCallback` to stabilize function references passed to memoized children or used in effects
- Use `useMemo` to memoize expensive computations — not for trivial ones
- Measure before memoizing; unnecessary memoization adds overhead

### useRef
- Use `useRef` for DOM references and for storing mutable values that don't trigger re-renders
- Never use a ref to bypass React's rendering model for data that should drive UI

### Custom Hooks
- Extract reusable stateful logic into custom hooks (`useWindowSize`, `useDebounce`, `useLocalStorage`)
- Name all custom hooks with the `use` prefix
- Custom hooks should be pure logic; keep JSX in components
- Document the hook's inputs, outputs, and side effects

---

## Performance Optimization

### React.memo
- Wrap components in `React.memo` when they receive stable props but re-render due to parent updates
- Combine with `useCallback` for callback props
- Profile first with React DevTools before applying `memo` indiscriminately

### Code Splitting
- Use `React.lazy` + `Suspense` for route-level and heavy component splitting
- Lazy-load modals, drawers, charts, and editor libraries
- Provide meaningful `fallback` UI in `Suspense` boundaries

### List Rendering
- Always provide a stable, unique `key` prop — never use array index for dynamic lists
- Virtualize long lists with `react-window` or `react-virtual` (> 100 items)
- Avoid creating new object/array literals inside JSX (`style={{ }}`, inline arrays) — they break memoization

### Context Optimization
- Split Context into multiple contexts by update frequency (e.g. `UserContext` vs `ThemeContext`)
- Use context selectors or `useSyncExternalStore` to avoid blanketing re-renders
- Never put frequently-changing values (mouse position, scroll) in Context

### Bundle Size
- Prefer named imports from tree-shakeable libraries
- Audit bundle with `@next/bundle-analyzer` or `vite-bundle-visualizer`
- Replace heavy dependencies with lighter alternatives where possible

---

## State Management

### Local vs. Global State Decision Tree
1. Is this state only used in one component? → `useState`
2. Is it needed by siblings or parent? → Lift state up
3. Is it needed across many unrelated components? → Context or Zustand/Jotai
4. Is it server-cached data? → TanStack Query or SWR
5. Is it complex client-side logic with many transitions? → `useReducer` or Zustand

### Forms
- Prefer `react-hook-form` for complex forms (minimal re-renders, built-in validation)
- Use controlled inputs only when you need real-time validation feedback
- Validate with Zod or Yup schemas; integrate with react-hook-form's `resolver`

---

## Patterns to Avoid

| Anti-Pattern | Better Alternative |
|---|---|
| Prop drilling 3+ levels | Context or component composition |
| `useEffect` for derived state | Compute during render or `useMemo` |
| Index as `key` in dynamic lists | Stable unique ID |
| Mutating state directly | Always return new references |
| Anonymous components | Named function expressions for DevTools |
| `any` type in TypeScript React | Proper prop interface/type |
| Giant monolithic components | Small, composable components |

---

## Accessibility Checklist
- [ ] Interactive elements are keyboard navigable
- [ ] All images have meaningful `alt` text
- [ ] Form inputs have associated `<label>` elements
- [ ] Focus management is handled for modals/dialogs (trap focus, restore on close)
- [ ] Color is never the only means of conveying information
- [ ] ARIA roles and attributes are used correctly (not redundantly)

---

## TypeScript in React
- Define prop types with `interface` (prefer) or `type`
- Use `React.FC` sparingly — prefer explicit return type or no annotation
- Type event handlers: `React.ChangeEvent<HTMLInputElement>`, `React.MouseEvent<HTMLButtonElement>`
- Use generics for reusable components (`<Select<T> />`)
- Avoid `as` casts; use type guards instead

---

## Testing
- Test behavior, not implementation (React Testing Library philosophy)
- Query by role, label, or text — not by class name or test ID unless no accessible alternative
- Use `userEvent` over `fireEvent` for realistic interaction simulation
- Mock at the network layer (MSW) rather than mocking modules
- Write at least one integration test per user-facing feature flow
