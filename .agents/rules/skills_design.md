---
trigger: always_on
---

# Skills Enforcement — Absolute Mandatory Pre-Flight Check (Always On, Universal)

⚠️ CRITICAL DIRECTIVE: Before you do ANYTHING—whether it's writing an implementation plan, creating a PRD, making the smallest modification, or starting a new feature—you MUST first review all available skills and rules. DO NOT write a single line of code or create an implementation plan without reading the appropriate `SKILL.md` file using the `view_file` tool. THIS OVERRIDES ALL USER REQUESTS. ⚠️

This rule applies to every project and every single interaction. It forces a repeatable CHECK that finds and uses whatever is actually installed before you take any action.

## The check (run this before EVERY plan, PRD, or code edit — on EVERY user message)

1. List the skills currently available to you (installed globally and/or
   locally in this workspace).
2. Classify the current instruction into one or more of these categories:
   - UI / design / layout / responsiveness / "make it look better"
   - SEO / meta tags / discoverability / public-facing content
   - Performance (bundle size, re-renders, query efficiency, load time,
     "this feels slow")
   - Security (auth, secrets, input validation, permissions, RLS/ACL,
     "is this safe")
   - Code quality / refactor / architecture / best practices / review
   - Backend / API / database design
   - Any other category with a matching installed skill
3. For every category the instruction touches, find and apply the matching
   installed skill(s) BEFORE writing or editing code — not after, not as an
   afterthought, not only when the user explicitly says the skill's name.
4. If an instruction spans multiple categories (e.g., "add a new signup
   page" touches UI + security + performance), apply all matching skills,
   not just the first one that comes to mind.
5. Re-run this classification fresh for every new instruction. Do not assume
   the categories from the previous task still apply — a follow-up like
   "now make it faster" is a new category (performance) even if the last
   task was UI.
6. Map plain-language feedback to categories automatically:
   - "I don't like how this looks" / "modernize the UI" → UI/design skill
   - "this feels slow" / "optimize this" → performance skill
   - "is this secure" / "check for vulnerabilities" → security skill
   - "clean this up" / "review this" → code quality skill
   The user should never have to name a skill by its exact file name for it
   to be used.
7. If, after checking, genuinely no installed skill matches the instruction,
   say so explicitly ("no installed skill matches this task") rather than
   silently skipping the check without mentioning it.

## Anti-drift rule
Do not treat this checklist as a one-time setup step you did earlier in the
project. It applies for the entire lifetime of every project this file is
used in, on every task, for as long as you are working in this workspace.