# 01 — Starting a New Project (Workflow)

## Order of operations
1. If `PROJECT.md` doesn't exist, ask the user for a short overview
   (what it is, who it's for, core screens/features) before writing any
   code — don't start scaffolding from a one-line request.
2. Propose a short implementation plan (major pieces, in the order
   you'll build them) and get confirmation before writing code. Do not
   generate a large amount of code from a single vague prompt.
3. Build in increments, one logical piece at a time (e.g. "auth setup"
   then "main layout" then "first feature") — not the entire application
   in one pass. Pause after each piece rather than chaining all of them
   into one uninterrupted run.
4. Do not scaffold speculative features, pages, or config that weren't
   asked for or listed in the plan "just in case they're needed later."

## Why increments matter for token economy
A single giant "build the whole thing" generation has no checkpoint — if
something is wrong, the fix often requires re-generating large portions.
Small increments mean a mistake only costs re-doing that one small piece.
