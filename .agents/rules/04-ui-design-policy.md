# 04 — UI/Design Policy

## Standard
- Build UI to current, modern design conventions (clean spacing,
  accessible contrast, no dated patterns like heavy skeuomorphism or
  default unstyled browser form elements in a "finished" product).
- Avoid generic, obviously-AI-generated-looking layouts (the same
  centered-hero-plus-three-cards template used everywhere). Vary layout
  choices to fit the actual content instead of defaulting to the most
  generic possible arrangement.
- If a `PROJECT.md` or a `DESIGN.md` (e.g. generated via a design tool's
  MCP export) exists in the project, treat its tokens (colors,
  typography, spacing) as the source of truth — don't invent new values
  that conflict with it.

## Skill usage for UI work
- If a relevant design/UI skill is available (local or global) and the
  task clearly calls for it (e.g. generating a new page layout from
  scratch, establishing a design system), use it.
- For a small, well-defined UI tweak (change a button color, adjust
  spacing, fix alignment), do not invoke a design skill just because one
  exists — that's unnecessary overhead for a small, unambiguous task.
- If it's unclear whether the task warrants a design skill or a simple
  direct edit, ask the user rather than defaulting to the heavier option.
