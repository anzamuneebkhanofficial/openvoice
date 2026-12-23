<!--
  Wazahat: Yeh file jaan-boojh kar tech-agnostic hai (koi "React"
  ya "MongoDB" jaisa specific naam nahi) taake yeh HAR project mein
  bina edit kiye copy ho sake. Project-specific naming (agar kuch
  khaas chahiye) PROJECT.md mein jayegi.
-->

# 05 — Folder Structure & Naming (Generic Principles)

## Single `.agents/` folder rule
There is exactly **one** `.agents/` folder in a project, at the root —
never duplicated inside subfolders like `frontend/` or `backend/`.
Subfolders may each have their own `AGENTS.md` (for stack-specific
rules only), but never their own `.agents/` folder.

## General naming principles (apply regardless of stack)
- Component/module files: match the name of the thing they export.
- One clear responsibility per file — avoid one file doing several
  unrelated jobs, which makes future targeted edits harder and forces
  more context to be read for any single change.
- Group by feature/domain where possible, not purely by file type — this
  keeps a future related change localized to one folder instead of
  scattered across the project (which again means less to read per
  change).

## Avoiding duplicate content across files
- Anything written in the root `AGENTS.md` or `.agents/rules/` must not
  be re-written inside a subfolder's `AGENTS.md` — reference it instead
  of repeating it. Duplicate content costs tokens twice for no benefit.
