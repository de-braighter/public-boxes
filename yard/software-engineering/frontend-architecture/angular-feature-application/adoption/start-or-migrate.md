---
description: "Starts an Angular application with checked feature folders, or brings them into an application that exists."
---

# Starting or Migrating an Angular Feature Application

## A New Application

1. Create the project and leave out what the starter replaces. The commands work in a Unix shell:

```bash
npx @angular/cli@22.3.2 new shop-frontend --defaults --style=css --ssr=false --skip-git
cd shop-frontend
rm src/app/app.html src/app/app.css
```

2. Copy `files/` over the project. Then register the check and the proxy to the backend:

```bash
npx ng config projects.shop-frontend.architect.serve.options.proxyConfig proxy.conf.json
npm pkg set 'scripts.check:boundaries=node tools/check-feature-boundaries.mjs'
npm pkg set 'scripts.verify=npm run check:boundaries && ng test --watch=false && ng build'
npm run verify
```

3. Start it with `npm start`. Calls to `/api` go to port 8080, where the starter of `arch-modular-spring-service` answers.
4. Replace the sample features `catalog` and `order` by your own, and let CI run `npm run verify`.

## An Application That Exists

1. Copy `tools/check-feature-boundaries.mjs` and add the script `check:boundaries`. Remove path aliases for folders below `src/app`.
2. Move one page with its components, services and types into a folder named after its business area. Begin with a page that few others use.
3. Add an `index.ts` that exports only what other features need, and load the page by its route with `loadComponent`.
4. Run the check after each move. Let CI require it once it passes.
