---
name: react-doctor
description: Diagnose and fix React performance issues including unnecessary re-renders, misused effects, stale closures, and memory leaks.
metadata:
  author: React Core / Community
  version: "1.0.0"
---

# React Doctor

## When to Use
Activate this skill when:
- A React component or page feels slow or janky
- The browser profiler shows excessive re-renders
- `useEffect` is causing infinite loops, stale data, or unexpected behavior
- State updates aren't reflected in callbacks or closures
- A component is leaking memory (subscriptions, timers not cleaned up)
- React DevTools Profiler shows many components re-rendering for one interaction

---

## Diagnostic Workflow

### Step 1: Profile First
Before making any changes, profile to identify the actual bottleneck.

**React DevTools Profiler**
1. Open React DevTools → Profiler tab
2. Click "Record", interact with the slow part of the UI, click "Stop"
3. Inspect the flame graph — look for:
   - Components with large render times
   - Components that render many times in one interaction
   - Components labeled "Why did this render?" showing prop/state/hook changes

**Browser DevTools Performance Tab**
1. Record while reproducing the slowness
2. Look for long tasks (> 50ms) in the main thread
3. Look for excessive layout thrashing (many forced reflows)

---

## Diagnosis: Unnecessary Re-renders

### Symptoms
- Parent re-renders trigger all children to re-render
- Profiler shows components re-rendering with no visible change
- Lists re-render on every keystroke

### Root Causes & Fixes

**1. Inline object/array/function props**
```jsx
// BAD: new object reference every render
<Button style={{ color: "red" }} onClick={() => handleClick(id)} />

// GOOD: stable references
const style = useMemo(() => ({ color: "red" }), [])
const onClick = useCallback(() => handleClick(id), [id])
<Button style={style} onClick={onClick} />
```

**2. Missing React.memo on child components**
```jsx
// BAD: Child re-renders every time Parent renders
function Parent() {
  const [count, setCount] = useState(0)
  return <ExpensiveChild data={staticData} />
}

// GOOD
const ExpensiveChild = React.memo(function ExpensiveChild({ data }) {
  return <div>{/* expensive render */}</div>
})
```

**3. Context causing widespread re-renders**
```jsx
// BAD: entire tree re-renders when any value in context changes
const AppContext = createContext({ user, theme, notifications })

// GOOD: split by update frequency
const UserContext = createContext(user)
const ThemeContext = createContext(theme)
const NotificationContext = createContext(notifications)
```

**4. State too high in the tree**
```jsx
// BAD: search state in App causes everything to re-render
function App() {
  const [search, setSearch] = useState("")
  return <Layout><SearchBar search={search} setSearch={setSearch} /><Content /></Layout>
}

// GOOD: co-locate state
function SearchSection() {
  const [search, setSearch] = useState("")
  return <SearchBar search={search} setSearch={setSearch} />
}
```

---

## Diagnosis: useEffect Problems

### Infinite Loop
```jsx
// BAD: object in dependency array — new reference every render = infinite loop
useEffect(() => {
  fetchData(config)
}, [config])  // config is { endpoint: "/api" } created inline

// FIX: primitive dependencies or stable ref
const endpoint = "/api"
useEffect(() => {
  fetchData({ endpoint })
}, [endpoint])
```

### Missing Dependency
```jsx
// BAD: stale closure — count is always 0
useEffect(() => {
  const id = setInterval(() => {
    setTotal(total + count)  // count captured at mount time
  }, 1000)
  return () => clearInterval(id)
}, [])  // missing count

// FIX: include all used values, or use functional update
useEffect(() => {
  const id = setInterval(() => {
    setTotal(prev => prev + count)  // functional update avoids closure issue
  }, 1000)
  return () => clearInterval(id)
}, [count])
```

### Effect Running on Every Render
```jsx
// BAD: no dependency array = runs after every render
useEffect(() => {
  document.title = `${count} items`
})

// GOOD: declare the dependency
useEffect(() => {
  document.title = `${count} items`
}, [count])
```

### Derived State in useEffect (Anti-pattern)
```jsx
// BAD: using effect to sync derived state
const [doubled, setDoubled] = useState(0)
useEffect(() => {
  setDoubled(count * 2)
}, [count])

// GOOD: compute during render
const doubled = count * 2
```

### Data Fetching in useEffect (Use a Library Instead)
```jsx
// BAD: manual fetch with race conditions and no caching
useEffect(() => {
  fetch(`/api/users/${id}`).then(r => r.json()).then(setUser)
}, [id])

// GOOD: use SWR or TanStack Query
const { data: user } = useSWR(`/api/users/${id}`, fetcher)
```

---

## Diagnosis: Stale Closures

### Symptoms
- Event handler uses an old value of state
- Timer callback reads the initial value of a variable forever

### Fix: useRef for Mutable Values in Long-Lived Callbacks
```jsx
// BAD: stale count in event listener
useEffect(() => {
  window.addEventListener("keydown", () => console.log(count))
}, [])

// GOOD: use a ref
const countRef = useRef(count)
useEffect(() => { countRef.current = count }, [count])
useEffect(() => {
  window.addEventListener("keydown", () => console.log(countRef.current))
  return () => window.removeEventListener("keydown", ...)
}, [])
```

---

## Diagnosis: Memory Leaks

### Symptoms
- "Can't perform a React state update on an unmounted component" warning
- Growing memory usage over time in DevTools Memory tab
- Components that subscribe to data but don't unsubscribe

### Fix: Always Clean Up in useEffect
```jsx
// BAD: sets state after unmount
useEffect(() => {
  fetchUser(id).then(setUser)
}, [id])

// GOOD: abort on unmount
useEffect(() => {
  const controller = new AbortController()
  fetchUser(id, { signal: controller.signal }).then(setUser).catch(() => {})
  return () => controller.abort()
}, [id])

// BAD: timer not cleaned up
useEffect(() => {
  const id = setTimeout(() => setMessage("done"), 3000)
  // no cleanup!
}, [])

// GOOD
useEffect(() => {
  const id = setTimeout(() => setMessage("done"), 3000)
  return () => clearTimeout(id)
}, [])
```

---

## Diagnosis: Expensive Computations

### Fix: useMemo for Heavy Calculations
```jsx
// BAD: filters 10,000 items on every render
function ProductList({ products, search }) {
  const filtered = products.filter(p => p.name.includes(search))
  return filtered.map(p => <ProductCard key={p.id} product={p} />)
}

// GOOD
function ProductList({ products, search }) {
  const filtered = useMemo(
    () => products.filter(p => p.name.includes(search)),
    [products, search]
  )
  return filtered.map(p => <ProductCard key={p.id} product={p} />)
}
```

### Fix: Virtualize Long Lists
```jsx
// BAD: renders all 10,000 rows
{items.map(item => <Row key={item.id} item={item} />)}

// GOOD: only renders visible rows
import { FixedSizeList } from "react-window"
<FixedSizeList height={600} itemCount={items.length} itemSize={60} width="100%">
  {({ index, style }) => <Row style={style} item={items[index]} />}
</FixedSizeList>
```

---

## Diagnosis: Key Prop Issues

```jsx
// BAD: index as key — causes wrong component reuse on reorder/delete
{items.map((item, i) => <Item key={i} item={item} />)}

// GOOD: stable unique ID
{items.map(item => <Item key={item.id} item={item} />)}

// BAD: missing key causes React reconciliation to degrade
{items.map(item => <Item item={item} />)}
```

---

## React Doctor Checklist
- [ ] Profiled with React DevTools Profiler before optimizing
- [ ] No inline object/array/function props in hot render paths
- [ ] `React.memo` applied to pure child components that receive stable props
- [ ] All `useEffect` dependencies are correct and complete
- [ ] No derived state computed in `useEffect` (compute during render instead)
- [ ] All subscriptions, timers, and listeners cleaned up in `useEffect` return
- [ ] Data fetching uses SWR or TanStack Query, not raw `useEffect` + `fetch`
- [ ] Stale closures addressed with `useRef` for mutable long-lived callbacks
- [ ] Expensive calculations wrapped in `useMemo`
- [ ] Long lists virtualized with `react-window` or `react-virtual`
- [ ] All list items use stable, unique `key` props
- [ ] Context split by update frequency to prevent blanket re-renders
- [ ] State co-located as low in the tree as possible
