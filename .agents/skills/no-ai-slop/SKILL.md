---
name: no-ai-slop
description: Detect and eliminate AI-generated slop — generic code, boilerplate non-answers, vague outputs — and enforce specificity, precision, and genuine usefulness in every response.
metadata:
  author: Community / Anti-Slop Principles
  version: "1.0.0"
---

# No AI Slop

## When to Use
Activate this skill when:
- Reviewing AI-generated code or content for quality
- Writing code or explanations that must be specific and non-generic
- Auditing an AI output for boilerplate, filler, or non-answers
- Enforcing high output quality standards in a codebase or document
- The user asks for anti-slop, specificity, or non-generic outputs

---

## What is AI Slop?

AI slop is output that *looks* like it answers the question but doesn't actually help. It is:

- **Generic** — could apply to any project, any codebase, any situation
- **Boilerplate** — standard templates with names swapped, not genuinely designed
- **Non-specific** — doesn't address the actual constraints, context, or requirements
- **Hedge-heavy** — "this depends on your use case," "you might want to consider," "it's important to note that"
- **Filler-padded** — long preamble, repeated summaries, excessive caveats before getting to the point
- **Falsely comprehensive** — bullet lists of obvious things that add no insight
- **Hallucinated confidence** — specific-sounding but factually wrong or made up

---

## AI Slop Detection Patterns

### In Code

| Slop Pattern | What It Looks Like |
|---|---|
| Generic variable names | `data`, `result`, `response`, `item`, `temp`, `value` with no context |
| TODO placeholders | `// TODO: implement this`, `// add your logic here` |
| Meaningless comments | `// increment i`, `// call the function`, `// return the result` |
| Copy-paste boilerplate | Generic CRUD handlers that don't match the actual schema |
| Wrong abstraction level | A utility function nobody asked for instead of solving the actual problem |
| Made-up APIs | Library methods that don't exist, wrong parameter names |
| Unused imports | Imports for packages not used in the actual generated code |
| Over-generic error handling | `catch (e) { console.error(e) }` on every block |
| Non-idiomatic style | Mixes patterns from different frameworks/languages |

### In Prose / Explanations

| Slop Pattern | Example |
|---|---|
| Hedge opening | "It's important to note that...", "This is a great question..." |
| False comprehensiveness | Bullet list of 8 points, 7 of which are obvious |
| Vague recommendations | "Use caching for better performance" (what cache? where? how?) |
| Restated question | "You asked about X. X is an important topic. Let me explain X." |
| Non-answer caveat | "The right answer depends entirely on your specific use case" (then give no guidance) |
| Hallucinated specificity | Citing a library version, API, or feature that doesn't exist |
| Excessive preamble | 2 paragraphs of context before getting to what was asked |

---

## Anti-Slop Rules for Code Output

### Rule 1: Every Variable Name Must Be Meaningful
```ts
// SLOP
const data = await fetchUser(id)
const result = processData(data)

// ANTI-SLOP
const rawUserRecord = await fetchUser(userId)
const normalizedProfile = normalizeProfileData(rawUserRecord)
```

### Rule 2: Code Must Fit the Actual Context
- Read the existing code before generating new code
- Use the same variable naming conventions as the codebase
- Use the same import patterns, the same error handling approach, the same style
- If you don't know the codebase conventions, ask or examine them first — don't generate generic code

### Rule 3: No TODO Placeholders in Final Output
If the solution requires work you're not generating, say so explicitly and explain what needs to be done — don't leave `// implement this later` stubs as if they're a solution.

```ts
// SLOP
function sendEmail(to: string, subject: string) {
  // TODO: implement email sending
}

// ANTI-SLOP
// Note: email sending is not implemented here. You'll need to integrate
// a service like Resend or Nodemailer. Here's the interface it should satisfy:
interface EmailService {
  send(options: { to: string; subject: string; html: string }): Promise<void>
}
```

### Rule 4: Comments Must Add Information
- Remove comments that restate the code
- Add comments only where the WHY is not obvious from the code

```ts
// SLOP
// Loop through users
for (const user of users) {
  // Check if user is active
  if (user.isActive) {
    // Send notification
    await notify(user)
  }
}

// ANTI-SLOP (no comments needed — code is self-explaining)
for (const user of users) {
  if (user.isActive) await notify(user)
}

// ANTI-SLOP (comment adds WHY)
// Skip inactive users — they've opted out of all notifications per ToS §4.2
for (const user of users) {
  if (user.isActive) await notify(user)
}
```

### Rule 5: Don't Hallucinate APIs
- If you're unsure whether a method/parameter exists, say so
- Prefer referencing documented patterns over inventing convenient APIs
- When generating code with a library, cite the version and check the actual API shape

### Rule 6: Error Handling Must Be Real
```ts
// SLOP
try {
  await saveUser(user)
} catch (e) {
  console.error(e)
}

// ANTI-SLOP
try {
  await saveUser(user)
} catch (error) {
  if (error instanceof DatabaseConstraintError) {
    throw new ConflictError(`Username "${user.username}" is already taken`)
  }
  throw error  // unexpected errors re-thrown for the global handler
}
```

---

## Anti-Slop Rules for Prose Output

### Rule 1: Answer First
Lead with the actual answer. Context and caveats come after.

```
// SLOP
"This is indeed a nuanced topic. There are many factors to consider 
when thinking about database schema design. Let me walk you through..."

// ANTI-SLOP
"Use embedding when the child data is always read with the parent and 
the array is bounded (< ~100 items). Reference when the data is shared, 
large, or grows unboundedly. Here's why..."
```

### Rule 2: Be Specific
Name the specific thing. Don't describe it in a way that could apply to anything.

```
// SLOP
"Consider using a caching layer to improve database performance."

// ANTI-SLOP
"Add a Redis cache with a 5-minute TTL for the `getUserById` query — 
it's called on every page render and accounts for 60% of your DB reads."
```

### Rule 3: No Filler Phrases
Remove on first edit:
- "It's important to note that..."
- "This is a great question!"
- "In conclusion, as we have seen..."
- "There are several key considerations..."
- "Of course, this depends on your specific requirements..."
- "Let's dive in!"
- "In today's modern software landscape..."

### Rule 4: If You Don't Know, Say So Directly
```
// SLOP
"The behavior in this case may vary depending on the specific configuration 
and environment settings involved in your particular deployment scenario."

// ANTI-SLOP
"I'm not certain how this library handles that edge case — 
check the docs for `ConnectionPool.timeout` behavior or test it directly."
```

---

## Anti-Slop Review Checklist

### Code Review
- [ ] All variable/function names are specific and meaningful
- [ ] No TODO or placeholder stubs in delivered code
- [ ] Comments explain WHY, not WHAT
- [ ] Code matches the actual codebase conventions (not generic)
- [ ] All API calls use verified, documented methods
- [ ] Error handling does something specific and meaningful
- [ ] No unused imports or dead code
- [ ] No generic patterns imported wholesale when only a part is needed

### Prose Review
- [ ] Answer comes in the first sentence or two
- [ ] All recommendations are specific (what, where, how — not "consider using X")
- [ ] No filler phrases or hedge openings
- [ ] Caveats are specific ("this doesn't apply if you're using SSR" not "results may vary")
- [ ] No restating the question before answering it
- [ ] Every bullet point adds distinct, non-obvious information
- [ ] No invented library names, API names, or version numbers
