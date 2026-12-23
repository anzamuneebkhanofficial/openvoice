<!--
  Wazahat: Yeh file khud koi "rule" nahi hai — sirf aapke liye
  explanation hai ke skills kaise kaam karti hain aur MCP se kaise
  alag hain, kyunke yeh dono conversation mein khalat-milat ho rahe
  the.
-->

# Skills — README (Not a rule file, just an explanation)

## Skills vs MCP — the distinction that matters for tokens
- **Skills** (`SKILL.md` files, like the example in this folder) are
  cheap by design: only the skill's `name` + `description` (2 lines)
  stay in context at all times. The full instructions inside only load
  when a task actually matches that skill. Having many skills sitting
  in this folder, unused, costs very little.
- **MCP servers/tools** (Playwright, database connectors, etc.) are NOT
  automatically cheap — a connected MCP server's full tool schema is
  sent on every turn whether used or not. This is the real quota drain,
  and it's governed by `.agents/rules/03-mcp-and-testing-policy.md`,
  not by anything in this folder.

## Local vs Global
- **Local (this folder, `.agents/skills/`)** — specific to this one
  project. Committed to git, shared with anyone working on this repo.
- **Global** — skills you want available in every project regardless of
  which one you're in (your own personal conventions, a boilerplate
  generator you reuse everywhere). These live outside any single
  project, in your tool's global config folder (for Antigravity, under
  your home directory's Gemini/Antigravity config — check current
  settings for the exact path, since it can shift between versions).
- If a local and global skill share the same name, the **local** one
  wins (more specific).

## When to use a skill vs. just doing the task directly
- If the user names the skill or clearly asks for the thing it does →
  use it.
- If the task obviously matches what an available skill does, and doing
  it "by hand" would mean re-deriving a multi-step process the skill
  already encodes → use it, even without an explicit mention.
- If the task is small/simple and doesn't clearly need the skill's full
  process → just do it directly, don't invoke the skill for the sake of
  using it.
- If genuinely unsure whether a skill applies → ask the user in one
  short question rather than guessing (either invoking it unnecessarily,
  or skipping it when it was actually needed).
