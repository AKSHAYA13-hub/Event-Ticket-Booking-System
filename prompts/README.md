Put the complete, unedited export (or public share link) of every AI session used on this project in this folder.
Only credentials, personal information and local file paths may be redacted.

---

# AI usage documentation

This folder is the record of AI-assisted development for the Event Ticket Booking project. The rules:

- Conversations are saved **verbatim**: no summaries, rewrites or removed messages.
- Nothing is reconstructed or written from memory. If a conversation was not available, its file says **MISSING**.
- Only credentials, personal information and local file paths may be redacted.
- Every new AI-assisted session is added to the matching stage file, and the status table below is updated in the same change.

## Layout

| Path | Purpose |
|---|---|
| `README.md` | This file |
| `01-project-planning.md` | Requirements, stack choice, architecture |
| `02-backend-development.md` | Config, database, models, fixtures, admin and env commands |
| `03-authentication.md` | Login, JWT, registration, current user, admin authorization |
| `04-event-management.md` | Event CRUD, search, add-seats |
| `05-ticket-booking.md` | Booking, cancellation, atomic seat reservation |
| `06-frontend-development.md` | React app, UI redesign, sample-event seeding |
| `07-testing-and-debugging.md` | Test writing and bug fixes |
| `08-final-review.md` | Final README, test report, review |
| `09-documentation-and-record-keeping.md` | Sessions about maintaining this folder |
| `raw/` | Byte-identical copies of source files (for example attached prompts) |

Each stage file starts with a **Status** line. Inside, each session is an entry with the user messages and the AI responses in order, in code fences so the wording is not altered by Markdown rendering.

## Status

| File | Status | What is there |
|---|---|---|
| `01-project-planning.md` | MISSING | Nothing provided |
| `02-backend-development.md` | MISSING | Nothing provided |
| `03-authentication.md` | MISSING | Nothing provided |
| `04-event-management.md` | MISSING | Nothing provided |
| `05-ticket-booking.md` | MISSING | Nothing provided |
| `06-frontend-development.md` | PARTIAL | 2026-12-13 redesign and sample-events prompt and the assistant's final reply (verbatim); earlier React app sessions MISSING |
| `07-testing-and-debugging.md` | MISSING | Nothing provided |
| `08-final-review.md` | MISSING | Nothing provided |
| `09-documentation-and-record-keeping.md` | PARTIAL | User messages and the assistant's visible replies for the 2026-12-13 session that set this folder up; tool calls and output not included |

## What is still needed from the project owner

The sessions behind the git history before 2026-12-13 are not available to the tool that created this folder. For each stage marked MISSING, provide the complete export, public share link or full copied transcript of the session(s) that produced these commits, and it will be filed unedited:

| Stage | Related commits |
|---|---|
| Project planning | `6623592` |
| Backend development | `0c228d5`, `ea09f31`, `4a5d083` |
| Authentication | `e7322e9`, `0dd6af5`, `5972358`, `f1d2472` |
| Event management | `232766e`, `995e131` |
| Ticket booking | `3cbf1ef`, `b927f3f` |
| Frontend development | `e9ca0e0`, `bce0a6d` |
| Testing and debugging | `6acdedd`, `f2891b3` |
| Final review | `084fce4` |

## Limits of this record

Entries written by the Claude Code session contain the visible message text only. Tool calls and tool output are not included. For an assessment that needs the full chat history, also attach each platform's own export or share link and list it here.

## Changelog

- 2026-12-13: Created stage files, `raw/`, and this README. Added entries for the redesign prompt and the documentation setup session.
- 2026-12-13: Recorded the redesign and sample-events work (stage 6) and the follow-up documentation request (stage 9), including the assistant's final reply for each.
