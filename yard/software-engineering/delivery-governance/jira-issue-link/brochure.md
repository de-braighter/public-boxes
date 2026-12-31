---
id: brochure-jira-issue-link
type: brochure
status: active
item_id: concept-jira-issue-link
tagline: "Jira knows what is asked, GitHub knows what was done, and both stay in step."
headline: "Join Jira Cloud and GitHub without double bookkeeping."
summary: "Human product brochure for concept-jira-issue-link: issue keys in pull requests, status from GitHub, and agents that read issues."
target_audience:
  - "Teams With Jira Cloud and GitHub"
  - "Product Owners and Tech Leads"
  - "Platform Teams"
highlights:
  - "Every merge leads back to the issue that asked for it"
  - "Opening and merging a pull request moves the issue, nobody has to"
  - "Agents read the issue themselves and ask before they write one"
tags:
  - brochure
  - software-engineering
  - delivery
  - jira
---

# Jira Issues Linked to GitHub — Product Showcase

## Executive Pitch

Two tools drift apart when people have to keep them in step by hand. This box needs one habit: the title of a pull request names the issue. A small check asks for it, and GitHub does the rest in Jira. Coding agents read the issue at its source, so nobody pastes text into a prompt.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **Traceability** | A commit without a reason; the search starts in chat | Each commit on `main` names its issue |
| **Status** | Issues stay "In Progress" for days after the merge | The pull request moves the issue |
| **Agents** | Work from a pasted and shortened text | Read the issue and its comments, and write only after a yes |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** where the key stands, what may be written to Jira, and what stays in GitHub.
- **Check (`files/check-issue-key.mjs`, `files/issue-key.workflow.yml`):** a script without packages and its GitHub workflow.
- **Asking first (`files/claude-settings.jira.json`):** a setting that makes Claude Code ask before each call to Atlassian.
- **Guide (`adoption/connect-jira.md`):** four steps from the title check to the first issue that an agent reads.

## Adoption Impact

- **Small first step:** the title check works alone, before anyone installs an app.
- **Fits every stack:** it needs no change in the code of the application.
