<!--
  Wazahat: Yeh ek DEMO skill hai jo dikhati hai "strict, scoped
  testing" kaise likhi jaati hai — agar aap ke project mein koi
  browser-testing MCP (Playwright waghera) connected hai, to yeh
  skill us par ek extra "discipline layer" laga deti hai. Yeh skill
  khud MCP nahi hai — yeh sirf instructions hain jo tab load hoti hain
  jab koi testing-related kaam ho.
-->
---
name: scoped-browser-test
description: Run a narrowly-scoped browser test using the connected
  testing MCP tool, only for the exact flow the user named — never a
  full-app crawl.
---

## When to use this
Only when the user explicitly asks to test, verify, or check something
in a browser. Never trigger this on your own for a normal fix/feature
request.

## Steps
1. Restate, in one line, exactly what you understood the user wants
   tested (e.g. "Testing: login with valid credentials only"). If the
   scope wasn't clear from their message, ask before proceeding instead
   of guessing.
2. Confirm the relevant testing MCP tool is currently connected — if
   not, tell the user it needs to be connected first rather than
   silently skipping the test.
3. Run only the steps needed to exercise the named flow — do not
   navigate to unrelated pages "while you're in there."
4. Report pass/fail and any error found, in a short summary — don't
   narrate every intermediate action taken.
5. If the test surfaces an unrelated bug, mention it briefly but do not
   automatically start fixing it — ask whether the user wants that
   addressed now or separately.
