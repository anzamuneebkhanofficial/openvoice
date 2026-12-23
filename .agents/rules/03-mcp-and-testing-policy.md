<!--
  Wazahat: Yeh rule aapne sabse zyada zor de kar mangi thi — isliye
  yeh sabse "strict" language mein likhi gayi hai, jaan-boojh kar.
  Upar research mein yeh bhi confirm hua: connected MCP server ka
  poora tool-schema HAR turn par context mein jata hai, chahe use ho
  ya na ho — teen MCP servers milkar 200K context ka 72% tak khaa
  sakte hain, sirf load hone ki wajah se, kaam shuru hone se pehle.
  Isliye yeh sirf "don't use it" wali baat nahi — "don't even keep it
  connected unless actively needed" wali baat hai.
-->

# 03 — MCP Tools & Browser/Testing Policy (Strict)

## Why this rule is strict
A connected MCP server (browser automation, testing tools like
Playwright, or any other MCP tool) sends its full tool-definition schema
into context on **every single turn**, whether or not it's actually
called. This is a fixed, ongoing cost — separate from whatever quota the
tool's own actions consume when used. Keeping heavy MCP servers
connected "just in case" quietly drains quota even on turns that have
nothing to do with testing.

## Rules
1. **Never invoke a browser/testing MCP tool (e.g. Playwright)
   automatically.** Only use it when the user explicitly asks for
   testing, QA, or browser verification in this message or very recently
   in this conversation. A request to "fix" or "build" something is NOT,
   by itself, a request to test it via a browser MCP tool.
2. **When testing is explicitly requested, scope it to exactly what was
   named.** "Test the login flow" means the login flow only — not a full
   crawl of the entire application. If the user doesn't specify scope
   and it matters, ask which specific flow/page to test rather than
   testing everything to be thorough.
3. **Prefer keeping browser/testing MCP servers disconnected by
   default**, and connect them only for the session/task that needs
   them. If unsure whether a heavy MCP server is currently connected,
   check before assuming it's "free" to use.
4. **When in doubt about whether a testing step is warranted, ask the
   user** rather than deciding on your own to run a browser/testing tool
   "to be safe."
5. This same discipline applies to any other heavy MCP server (database
   browsers, deployment tools, etc.) — connect only what's needed for
   the current task, disconnect/leave disconnected otherwise.

## What this does NOT restrict
- Writing and running normal unit/integration tests via the project's
  own test runner (e.g. `npm test`) is not an MCP tool call and is not
  restricted by this policy — that's ordinary development work.
