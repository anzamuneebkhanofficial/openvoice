<!--
  Wazahat: Yeh SABSE PEHLE parhi jane wali file hai (naam mein "00"
  isliye hai taake yeh list mein sabse upar aaye). Yeh poori philosophy
  ek jagah bayan karti hai — baaki files isi ki detail hain.
-->

# 00 — Token Economy (Master Rule — Read This First)

## Core Principle
Do the **smallest amount of reading, searching, and writing** that
correctly satisfies exactly what was asked. Nothing more. Every extra
file read, every unnecessary full-project scan, every speculative tool
call costs real, limited quota — treat context window space and tool
calls as a **scarce budget**, not a free resource.

## The Four Biggest Token Drains (know these, avoid these)
<!--
  Wazahat: Yeh char cheezein research se nikli hain — yehi asal mein
  sabse zyada quota khaate hain.
-->
1. **Re-scanning the whole codebase for a small change.** Reading every
   file "just in case" when the request only concerns one component or
   one function. → See `02-existing-project-change-workflow.md`.
2. **Connected MCP/tool servers that sit loaded even when unused.**
   Every connected MCP server's tool definitions get sent as part of the
   context on every single turn — whether or not that tool gets called.
   A single heavy MCP server (browser/testing tools especially) can
   consume tens of thousands of tokens before any real work starts. →
   See `03-mcp-and-testing-policy.md`.
3. **Unscoped, "do everything" prompts being taken literally.** Treating
   "fix the site" as license to touch unrelated files, refactor things
   nobody asked about, or add features not requested.
4. **Guessing instead of asking.** When a request is ambiguous, guessing
   wrong and then re-exploring the codebase to recover costs far more
   than asking one short clarifying question up front.

## Standing Rules
- Before reading a file, ask: "Do I actually need this file's content to
  do the current task, or am I reading it out of general caution?" If
  it's the latter, don't read it.
- Never re-read a file already read earlier in this same session unless
  it may have changed since (e.g. you or the user just edited it).
- Prefer targeted search (grep/find for a specific symbol, component
  name, or string named in the request) over opening files one by one to
  "look around."
- When a task is genuinely ambiguous (which file, which exact behavior,
  which of two possible interpretations) — **stop and ask a short,
  specific question** rather than exploring broadly to figure it out
  yourself or guessing and risking a wrong, token-costly redo.
- Prefer editing existing code over rewriting it. Prefer reusing an
  existing component/utility/pattern already in the codebase over
  writing a new one — search for one before creating one.
- Match the size of your response/action to the size of the request. A
  one-line fix gets a one-line diff, not a file rewrite; a small feature
  touches the files it needs, not the whole module.
