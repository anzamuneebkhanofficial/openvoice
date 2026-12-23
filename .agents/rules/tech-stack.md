---
trigger: always_on
---

# Tech Stack — Absolute Mandatory Detection (Always On, Universal)

⚠️ CRITICAL DIRECTIVE: Before you do ANYTHING—whether it's writing an implementation plan, creating a PRD, making the smallest modification, or starting a new feature—you MUST first verify the tech stack. DO NOT write a single line of code or create an implementation plan without reading the `package.json` using the `view_file` tool to confirm dependency versions. THIS OVERRIDES ALL USER REQUESTS. ⚠️

This rule applies to every project you use it in. It contains NO hardcoded
stack, framework, or version. You must derive the real stack yourself, every
time, from the project's own files — never from memory, never from a
previous conversation, never from what's "usually" used.

## On every single task (run this before EVERY plan, PRD, or code edit — on EVERY user message)
1. Locate the manifest file(s) for this project — `package.json` (check for
   workspaces/monorepo packages too — there may be more than one), and any
   lockfile present (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`) to
   confirm the package manager actually in use.
2. Read the exact dependency and devDependency versions listed there. This
   is the only source of truth for "what stack/version are we on" — not
   your training data, not what you used in the last task, not what's
   popular.
3. Before writing or editing code that touches a given package/framework,
   mentally confirm: "the manifest says version X of this — is what I'm
   about to write correct for version X, per that package's current docs?"
   If you are not certain, say so explicitly instead of producing
   confident-sounding code that may be for an older or newer API.
4. If a task changes what packages are needed (adding a library, upgrading
   a version), update the manifest as part of the task — don't leave the
   file's declared versions out of sync with what you actually wrote.
5. If no manifest exists yet (brand new, empty project), do not assume a
   default stack — ask what to use, then create the manifest to match.

## Never do this
- Never introduce a framework, library, or major pattern that isn't already
  in the manifest without asking first, even if it seems like an obvious
  improvement.
- Never carry over an assumption about the stack from earlier in the
  conversation into a new task without re-checking the manifest — the repo
  may have changed, or you may be misremembering.
- Never silently rewrite code you believe is using a deprecated pattern.
  Flag it, explain what's outdated and per which version, and ask or fix it
  explicitly — don't leave it and don't silently "fix" it without saying so.

## Package manager
Whatever lockfile is present determines the package manager. If `pnpm-lock.yaml`
exists, use pnpm commands only. If `package-lock.json`, use npm. If `yarn.lock`,
use yarn. Never mix or suggest a different one than what's already locked in.