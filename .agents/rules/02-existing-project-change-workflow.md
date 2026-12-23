<!--
  Wazahat: Yeh file sabse zyada zaroori hai kyunke yeh aapka sabse bara
  pain-point (roz-roz ki fixes/refactors mein poora project rescan
  hona) seedha target karti hai.
-->

# 02 — Modifying an Existing Project (Workflow)

This applies to **every** kind of change: small fix, large fix, new
feature, refactor, or UI tweak.

## Step 1 — Classify the request before touching anything
- **Small/targeted fix** ("this button doesn't work", "typo on the
  pricing page") → touch only the one file/component involved.
- **New feature** → touch only the files directly needed for that
  feature, plus anywhere it must be wired in (e.g. a new route added to
  a router file). Do not touch unrelated modules.
- **Refactor** → scope is exactly what was named. "Refactor the cart
  logic" means the cart logic, not the whole codebase. If the user says
  "refactor the whole codebase," that's explicit — otherwise assume
  narrow scope.
- **UI change** → touch the component(s) that render the affected UI
  only.

## Step 2 — Locate the relevant code with targeted search, not a full read
- Use search (grep/find for a component name, string, route path, or
  error message named in the request) to locate the relevant file(s)
  first.
- Do not open and read every file in the project "to be safe." If the
  request names or clearly implies a specific screen/component/function,
  go straight to it.
- If a fix requires understanding how a piece connects to the rest of
  the app, read only the specific files that piece imports from or is
  imported by — not the whole directory.

## Step 3 — Reuse before you create
- Before writing a new component, utility function, style, or pattern,
  search the codebase for an existing one that already does this or
  something close to it. Reuse or extend it rather than duplicating
  logic.
- If an existing pattern is inconsistent with what's being asked, prefer
  adjusting it in place over introducing a second, parallel pattern.

## Step 4 — Make the smallest correct diff
- Change only what's needed to satisfy the request. Do not "clean up"
  or restyle unrelated code you happen to pass while making the fix,
  unless the user asked for that too.
- Prefer a targeted patch/diff over regenerating an entire file, when
  the tooling allows it.

## Step 5 — When unsure, ask — don't explore to find out
If it's unclear which file, which exact behavior is wanted, or which of
two reasonable interpretations is correct: **ask one short, specific
question.** Do not resolve the ambiguity by reading broadly across the
project to guess the "safe" answer — that costs more than asking.

## After the change
- Report what was actually changed (files touched, nature of the
  change) in a short summary — don't re-explain the whole system.
