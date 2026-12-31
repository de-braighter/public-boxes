---
description: "Introduces incident reports, a runbook and two alerts in a repository, new or existing."
---

# Starting the Incident Follow-Up

1. Copy `files/` to the root of the repository. Read the example in `docs/incidents/`, then delete it.
2. Write your names into the runbook: the address of the overview, and who may decide what.
3. Put `operations/alerts.yaml` into the folder `provisioning/alerting` of Grafana. Change `datasourceUid` and `shop-backend` to yours. In Grafana, choose where alerts go.
4. Run `node tools/check-incidents.mjs`. The workflow of `concept-affected-parts-pipeline` 1.2.0 runs it by itself.
5. Try it once: stop the service in `test` for eight minutes. The alert "Service is silent" must reach the right person, and the entry must help.

## A Project That Exists

1. Take the last three incidents, not all of them. Write a report for each and leave it `open`.
2. Close the one that is most likely to return first. Often its test shows that the cause is still there.
3. Go through your present alerts. One that nobody acts on goes away, and the others get an entry in the runbook.

## With an Issue Tracker

`issue` takes keys such as `SHOP-204`. With `concept-jira-issue-link`, an agent drafts the text of the issue and creates it only after a yes. For issues in GitHub, write `GH-204`.
