---
description: "Adds container image, environments with approval and the way back to a Spring Boot and Angular repository, new or existing."
---

# Adding Release Environments

## Table of Contents

- [Prepare the Repository](#prepare-the-repository)
- [Prepare Each Environment](#prepare-each-environment)
- [Try the Way Back First](#try-the-way-back-first)
- [A Project That Exists](#a-project-that-exists)
- [Kubernetes Instead of a Host](#kubernetes-instead-of-a-host)

## Prepare the Repository

1. Copy `files/` to the root: the Dockerfile with its ignore file, `deploy/`, `tools/` and `backend/`. The two workflows go to `.github/workflows/deliver.yml` and `deploy.yml`.
2. With `concept-oidc-browser-sign-in`, copy `files/with-sign-in/` too.
3. In `angular.json`, set `optimization` of the production build to `{ "scripts": true, "styles": { "minify": true, "inlineCritical": false }, "fonts": true }`. Otherwise the page needs a script in its HTML, which the security header forbids.
4. Adapt the folder `frontend/dist/shop-frontend` in the Dockerfile and its ignore file to the name of your application.
5. Build on your computer: `npm run build`, `./mvnw package`, `docker build --tag shop .`

## Prepare Each Environment

Create the environments `test` and `production` in the settings of the repository. Allow only the branch `main` in both. Then decide how production gets its yes:

- **Public repository or GitHub Enterprise:** name the required reviewers in `production`, and forbid approving one's own release. Only then set the repository variable `PRODUCTION_HAS_REVIEWERS` to `true`.
- **Private repository with GitHub Pro or Team:** GitHub offers no reviewers there. Leave the variable out. A person starts the workflow `deploy` with the image that ran in `test`.

GitHub Free has no environments for private repositories.

| Name | Kind | Value |
| :--- | :--- | :--- |
| `DOCKER_HOST` | variable | `ssh://deploy@shop.example.com` |
| `DEPLOY_HOST_KEY` | variable | Line from `ssh-keyscan`, compared with the host itself |
| `DEPLOY_SSH_KEY` | secret | Key of its own for this environment |
| `DATABASE_URL`, `DATABASE_USERNAME` | variable | `jdbc:postgresql://…` |
| `DATABASE_PASSWORD` | secret | |
| `SIGN_IN_ISSUER`, `SIGN_IN_CLIENT_ID` | variable | With the sign-in box |
| `SIGN_IN_CLIENT_SECRET` | secret | With the sign-in box |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | variable | Address of the collector, may be missing |

When `test` has its host and its values, set the repository variable `TEST_HAS_HOST` to `true`. Until then each merge ends with a published image, and nothing is deployed.

The user `deploy` controls Docker and is as powerful as root on that host. Use hosts that do nothing else. A proxy on the host, such as Caddy or nginx, brings HTTPS and leads to `127.0.0.1:8080`.

Set the repository variable `SIGNED_IMAGES` to `true` to sign each image and check it before it starts. This needs a public repository or GitHub Enterprise Cloud. The bill of materials is there without it: `docker buildx imagetools inspect <image> --format '{{ json .SBOM.SPDX }}'`.

## Try the Way Back First

Do this in `test` before the first release to production:

1. Merge two small changes. Take the image of the first from the summary of its run.
2. Start the workflow `deploy` by hand with that image. The earlier state must run.
3. Merge a change whose service does not start. The run must be red, and the previous image must run.

After a way back, the next merge brings the new state again. Revert the cause on `main` too.

## A Project That Exists

1. Keep the present way to production. Let `deliver.yml` end after `test` until the way back was tried.
2. Move settings out of the build one by one, until one image fits all environments.
3. If page and backend have different addresses today, `page/` in the image does no harm. Move the address when the new one runs.
4. Look for migrations that remove or rename something. They must be out before the first release with a way back.

## Kubernetes Instead of a Host

Replace `tools/deploy.mjs` by the tool of your platform, and keep the rest. With Argo CD or Flux, the job writes the digest into the repository they read. `kubectl rollout status` waits for the new state, and `kubectl rollout undo` goes back. Probes lead to port 8081, as `concept-spring-operations-view` says.
