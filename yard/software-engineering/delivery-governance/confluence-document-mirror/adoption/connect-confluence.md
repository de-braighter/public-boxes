---
description: "Connects the Markdown files of a GitHub repository to a space in Confluence Cloud: account, permissions, first run and hand changes."
---

# Connecting the Documentation to Confluence Cloud

The connection was tried against a stand-in for the Confluence interface only, not against a real site. Use an empty space for the first run.

## Table of Contents

- [1. Prepare the Files](#1-prepare-the-files)
- [2. Prepare Confluence](#2-prepare-confluence)
- [3. Connect Both](#3-connect-both)
- [4. When Someone Changed a Page](#4-when-someone-changed-a-page)
- [5. When a File Went](#5-when-a-file-went)

## 1. Prepare the Files

1. Copy `files/tools/` to the root of the repository and `files/mirror-documents.workflow.yml` to `.github/workflows/mirror-documents.yml`. Write the Node.js version to `.node-version`.
2. Give each folder that shall be a page of its own a `README.md`. Files in a folder without one appear one level higher.
3. Exclude files that nobody shall read there in `docs/.mdignore`, one pattern per line, such as `drafts/`.
4. With Docker running, try all files: `node tools/mirror-documents.mjs check`. It names duplicate titles and links that lead out of `docs/`.

## 2. Prepare Confluence

An administrator does this part:

1. Create a space, and in it an empty page that will hold the mirror. The number in its address is the id of the root page.
2. Create a service account with an API token, and allow it to add and edit pages in this space only.
3. Give everyone else the right to view and to comment, not to edit.

## 3. Connect Both

Set in the settings of the GitHub repository, under secrets and variables for Actions:

| Name | Kind | Example |
| :--- | :--- | :--- |
| `CONFLUENCE_API_KEY` | Secret | The token of the service account |
| `CONFLUENCE_USER_NAME` | Variable | The address of the service account |
| `CONFLUENCE_DOMAIN` | Variable | `acme.atlassian.net` |
| `CONFLUENCE_SPACE_KEY` | Variable | `SHOP` |
| `CONFLUENCE_ROOT_PAGE` | Variable | `123456` |

Merge the pull request. The run `publish-documents` creates the pages.

## 4. When Someone Changed a Page

The next run fails and names the page. Compare its last version in Confluence with the file, bring what is worth keeping to GitHub, and merge it. Then start the workflow by hand with `overwrite`.

## 5. When a File Went

The run after the merge names the page that has no file any more. A person archives it, so that its comments stay readable.
