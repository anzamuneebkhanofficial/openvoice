---
name: ponytail-review
description: Review code using the Ponytail methodology — clarity, simplicity, junior-developer readability, and honest feedback over politeness.
metadata:
  author: Ponytail / Community
  version: "1.0.0"
---

# Ponytail Code Review

## When to Use
Activate this skill when:
- Reviewing a pull request or code diff
- Asked to review code for readability or maintainability
- Evaluating whether code is understandable by a junior developer
- Identifying over-engineering, unclear naming, or unnecessary complexity
- Giving direct, honest, actionable feedback on code

---

## Philosophy

The Ponytail review methodology is built on the idea that **the best code is code that a junior developer can understand, modify, and debug without asking for help.** Complexity is never a virtue. Cleverness is a liability. Readability is the highest form of correctness.

> "If the author is the only person who can understand this code six months from now, the code is broken."

Core values:
1. **Clarity over cleverness** — the smart solution is the readable one
2. **Honesty over politeness** — a vague "looks good" review is a disservice
3. **Simplicity is earned** — simple code takes more thought, not less
4. **Naming is a design decision** — unclear names are a bug
5. **Every abstraction must justify its existence** — if you can't explain why the abstraction exists, remove it

---

## Review Process

### Step 1: Read the Whole Diff First
Before commenting on anything, read the entire change. Understand what it's trying to do. Only then identify the patterns and problems.

### Step 2: Answer These Three Questions
1. **What does this code do?** (Can you explain it in one sentence?)
2. **Why does it do it this way?** (Is this the simplest approach?)
3. **Who will maintain this?** (Is it safe for a junior developer to touch?)

### Step 3: Categorize Each Issue

| Label | Meaning |
|---|---|
| `[must]` | Blocking issue — do not merge without fixing |
| `[should]` | Strong recommendation; merge only with good justification |
| `[nit]` | Minor style/naming; non-blocking, author's call |
| `[question]` | Genuinely unclear; needs explanation or refactor |
| `[praise]` | Explicitly good; call it out |

---

## What to Look For

### Naming
- Variable, function, and class names should be **completely self-documenting**
- **Red flags:** `data`, `result`, `temp`, `helper`, `manager`, `info`, `obj`, `x`, `val`
- **What to ask:** "If I remove all comments and the type signature, can I still tell what this does?"
- Booleans should read as propositions: `isLoading`, `hasError`, `canSubmit` — not `loading`, `flag`, `check`
- Functions should be named for what they **return** or **do**, not what they contain: `getUserByEmail` not `handleUser`

```js
// BAD
const data = await fetch(url)
const result = process(data)

// GOOD
const rawApiResponse = await fetchUserProfile(userId)
const normalizedProfile = normalizeProfileData(rawApiResponse)
```

### Function Length & Complexity
- Functions longer than 30–40 lines are a smell — look for extraction opportunities
- Functions that do more than one thing should be split
- More than 2–3 levels of nesting is a warning sign (invert conditions, extract functions)
- Cyclomatic complexity > 5 is a conversation; > 10 is a block

```js
// BAD: deeply nested, multiple responsibilities
function processOrder(order) {
  if (order) {
    if (order.items.length > 0) {
      for (const item of order.items) {
        if (item.inStock) {
          // ... 20 more lines
        }
      }
    }
  }
}

// GOOD: extracted, early returns, single responsibility
function processOrder(order) {
  if (!order || order.items.length === 0) return
  const availableItems = order.items.filter(item => item.inStock)
  availableItems.forEach(fulfillOrderItem)
}
```

### Comments
- **Code comments should explain WHY, not WHAT**
- If you need a comment to explain what the code does, the code should be rewritten to be self-explaining
- `// increment i` is a useless comment
- `// Skip the first byte — it's always a null terminator per the wire format` is a great comment
- Dead/commented-out code should be deleted (it lives in git history)

### Abstractions
- Every abstraction must have a clear reason: does it reduce duplication? Does it encapsulate a concept? Does it simplify the call site?
- Ask: "What would happen if I inlined this?" If inlining it makes the code clearer, delete the abstraction.
- Premature abstractions (created "for the future") are a liability — they constrain future design without benefit today.

### Error Handling
- Every `try/catch` must do something meaningful with the error — not just `console.error` and move on
- Errors should propagate to a level that can actually handle them
- User-facing error messages must be human-readable, not stack traces
- `catch (e) {}` with an empty body is a bug

```js
// BAD
try {
  await savePost(post)
} catch (e) {
  console.error(e)
}

// GOOD
try {
  await savePost(post)
} catch (error) {
  if (error instanceof NetworkError) {
    showToast("Failed to save. Please check your connection.")
    logger.warn("Save post network error", { postId: post.id, error })
  } else {
    throw error  // let unexpected errors propagate
  }
}
```

### Magic Numbers and Strings
- All magic numbers/strings should be named constants
- The name should explain the meaning, not just restate the value

```js
// BAD
if (retryCount > 3) { ... }
setTimeout(callback, 86400000)

// GOOD
const MAX_RETRY_ATTEMPTS = 3
const ONE_DAY_MS = 24 * 60 * 60 * 1000
if (retryCount > MAX_RETRY_ATTEMPTS) { ... }
setTimeout(callback, ONE_DAY_MS)
```

### Duplication
- DRY (Don't Repeat Yourself) applies when the same **concept** is repeated, not just similar-looking code
- Two pieces of code that look similar but represent different concepts should not be forced into one abstraction
- When in doubt, duplicate once, abstract on the third occurrence

### Tests
- Tests should cover behavior, not implementation details
- Test names should be sentences: `"returns empty array when no items match the filter"`
- A test that tests a private function is usually wrong
- Tests without assertions are worse than no tests

---

## Review Comment Templates

```
[must] This function name doesn't reveal its intent. `processData` could mean anything — 
rename it to describe what it actually returns/does (e.g., `normalizeUserProfile`).

[should] This is 60 lines. I'd extract the pagination logic into `buildPaginationParams` — 
it would make the happy path readable at a glance.

[nit] `isFlag` → `isPublished` reads more clearly.

[question] Why is this wrapped in a try/catch? The error is immediately swallowed. 
Either remove the try/catch or handle the error meaningfully.

[praise] The early-return pattern here is exactly right — it makes the happy path obvious.
```

---

## Junior Developer Readability Test
Before approving, ask: **"Could a junior developer who just joined the team:**
- [ ] Read this file and understand what it does in < 5 minutes?
- [ ] Modify the most common feature without breaking something unexpected?
- [ ] Debug a failure in this code without asking the author?
- [ ] Write a test for this code without reading the implementation?

If any answer is "no," the code has a readability problem.

---

## Summary Checklist
- [ ] All names are self-documenting (no `data`, `result`, `temp`)
- [ ] All functions do one thing and are ≤ ~40 lines
- [ ] Nesting is ≤ 2–3 levels (early returns used)
- [ ] Comments explain WHY, not WHAT
- [ ] Abstractions are justified (not speculative)
- [ ] Error handling is meaningful (no empty catch blocks)
- [ ] No magic numbers/strings
- [ ] No dead/commented-out code
- [ ] Tests cover behavior and have descriptive names
- [ ] Junior developer readability test: would pass
