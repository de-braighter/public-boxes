---
description: "Connects a GitHub repository and its coding agents to Jira Cloud: title check, status from GitHub, and reading issues."
---

# Connecting a Repository to Jira Cloud

The steps 2 and 3 need a site administrator of Jira and an owner of the GitHub organization. Often these are two people.

## 1. Check the Title of Every Pull Request

Copy `files/check-issue-key.mjs` to `tools/` and `files/issue-key.workflow.yml` to `.github/workflows/issue-key.yml`. Set the repository variable `JIRA_PROJECT_KEYS` in GitHub, such as `SHOP` or `SHOP,PAY`. Try the check locally:

```bash
JIRA_PROJECT_KEYS=SHOP PR_TITLE="feat(cart): SHOP-123 add a voucher field" node tools/check-issue-key.mjs
```

Then make `issue-key` a required status check of `main`.

## 2. Link GitHub and Jira

Install the app GitHub for Atlassian from the Atlassian Marketplace and connect the GitHub organization. Give it only the repositories that it needs. From then on Jira shows branches, commits and pull requests that name an issue.

## 3. Let GitHub Move the Status

Create two rules in the automation of the Jira project, and use the names of your own workflow:

| Trigger | Action |
| :--- | :--- |
| Pull request created | Transition the issue to "In Review" |
| Pull request merged | Transition the issue to "Done" |

## 4. Let Agents Read Issues

Each person connects with their own account, so an agent sees what that person sees:

```bash
claude mcp add --scope user --transport http atlassian https://mcp.atlassian.com/v2/mcp
```

Sign in with `/mcp` in Claude Code. Use `--scope user`, because `specyard compile` writes the project file `.mcp.json` and would drop the entry. Merge `files/claude-settings.jira.json` into `.claude/settings.json`, so Claude Code asks before each call to Atlassian. An administrator of Atlassian can also block writing for the whole organization. Atlassian changes this server often: compare the address with its [guide](https://support.atlassian.com/atlassian-rovo-mcp-server/) first.
