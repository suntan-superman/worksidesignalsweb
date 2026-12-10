# Production release checks

The production Netlify site is `worksidesignals` (site ID `3a22072c-3a10-4cf4-bc43-cf8545733d44`), serving https://worksidesignals.com. Its Git source is `suntan-superman/worksidesignalsweb`, branch `main`, publish directory `dist`.

Use the checked-in npm lockfile and Node 22. Before publishing:

```sh
npm ci
npm test -- --run
npm run build
npx playwright install chromium webkit
npm run test:release
npm run test:syncfusion
```

`npm run build` validates the CSS linked from the generated HTML. Missing layout, typography, gradient or primary theme utilities fail the build. Netlify runs both unit tests and this guarded build from `netlify.toml`.

The browser release suite tests the built artifact, including login, password reset, root/protected-route redirects, centered cards, gradients, usable controls, and mobile overflow in Chromium and WebKit. It sends no login or reset requests. On Windows, `PLAYWRIGHT_CHANNEL=msedge` can use installed Edge for Chromium tests. `PLAYWRIGHT_BROWSERS_PATH` can place installed test browsers in a workspace-local directory.

Deploy through GitHub and record the published Netlify deploy ID and commit. A manual `--dir dist` upload bypasses the Git build checks; an old `dist` directory is not evidence of a tested release. After deployment, rerun the browser suite with `PLAYWRIGHT_BASE_URL=https://worksidesignals.com` and verify authenticated API reads separately with an authorized account.

Tailwind v4 source detection respects inherited ignore rules. The explicit `@source` declarations in `src/styles/index.css` and `!src/`, `!src/**` exceptions in `.gitignore` keep builds working when this checkout is inside an ignored workspace. Keep these rules and the CSS guard when changing the build system.
