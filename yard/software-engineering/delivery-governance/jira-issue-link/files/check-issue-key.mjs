#!/usr/bin/env node
// Fails when the title of a pull request names no issue of the configured Jira projects.
const TITLE_REGEX = /^[a-z]+(?:\([a-z0-9-]+\))?: (?:([A-Z][A-Z0-9_]+)-[1-9]\d*|NO-ISSUE) \S/;
const PROJECT_KEY_REGEX = /^[A-Z][A-Z0-9_]+$/;

function inspectTitle(title, projectKeys) {
  if (projectKeys.length === 0) return "JIRA_PROJECT_KEYS is empty. Set it to the project keys, such as SHOP,PAY.";
  const invalidKey = projectKeys.find((projectKey) => !PROJECT_KEY_REGEX.test(projectKey));
  if (invalidKey) return `"${invalidKey}" in JIRA_PROJECT_KEYS is not a Jira project key.`;
  const example = `feat(cart): ${projectKeys[0]}-123 add a voucher field`;
  const match = TITLE_REGEX.exec(title);
  if (!match) return `The title "${title}" names no issue after the colon. Write it as "${example}", or NO-ISSUE.`;
  const projectKey = match[1];
  if (projectKey && !projectKeys.includes(projectKey)) {
    return `The project ${projectKey} is not one of ${projectKeys.join(", ")}.`;
  }
  return undefined;
}

const projectKeys = (process.env.JIRA_PROJECT_KEYS ?? "")
  .split(",")
  .map((projectKey) => projectKey.trim())
  .filter(Boolean);
const problem = inspectTitle((process.env.PR_TITLE ?? "").trim(), projectKeys);
if (problem) console.error(problem);
else console.log("The title names its issue.");
process.exitCode = problem ? 1 : 0;
