# Public website and administration portal — December 10, 2026

## What changed

The root URL is a public product landing page, with application access at `/login`. Public pages include `/faq`, `/terms`, and `/privacy`. All pages use the 2026 Workside Software copyright. The sitemap includes the public routes; the administration routes are excluded from discovery. The homepage displays published testimonials only; no invented customer testimonials were seeded.

The navy/teal interface uses a clearly labeled illustrative dashboard. Public visitors do not load the monitoring application's Syncfusion bundle. Each lazy application import has its own loader: a conditional import inside one loader caused Vite to associate the wrong stylesheet during initial testing and was corrected before release. Browser tests check the actual rendered styles as well as navigation.

The older monitoring admin dashboard moved to `/admin/overview`; existing tenant, audit, and demo paths remain. `/admin` is now the separate website administration portal.

## Using the portal

1. Open `https://worksidesignals.com/admin` and enter `admin@worksidesoftware.com`.
2. Enter the six-digit code delivered by email. Codes expire in 10 minutes; a resend is available after 60 seconds. A successful login creates a four-hour session.
3. Use **FAQs** to add, edit, order, publish, unpublish, or delete answers. Eight initial answers describe the actual product and access model.
4. Use **Testimonials** to manage real feedback. Publishing requires the administrator to confirm permission for the quote and attribution. Drafts are not returned by the public API.
5. Use **Users** to search loaded accounts, load additional pages, and edit profile, organization, application role, or enabled status. Account data comes from Firebase Authentication, with organization names and role assignments synchronized to Firestore.
6. The owner alone sees **Administrators**. Add an approved email to allow OTP access. Removing access immediately invalidates existing portal sessions and removes elevated application roles; it retains the underlying user account.

Ordinary administrators can manage content and ordinary user accounts. They cannot grant elevated roles, edit other administrators, or grant/remove portal access. The owner identity cannot be deleted, disabled, renamed, or reassigned through the portal. Owner email changes require a deliberate deployment-level migration rather than an editable form.

## Server enforcement

- `backend/src/services/portalAuthService.js`: cryptographically generated codes, HMAC storage, transactional single-use consumption, five failed attempts per challenge, durable email/IP limits, four-hour opaque sessions, per-request membership/version/email/disabled checks.
- `backend/src/services/portalPolicy.js`: fixed owner email plus deployment-bound UID; content validation and publishing consent; ordinary-user vs administrator edit rules.
- `backend/src/routes/portal.js`: HTTP-only Secure SameSite=Strict cookie; exact-origin and CSRF checks for writes; owner-only admin mutations; public field allowlist; version checks preventing stale content updates; audit records.
- `backend/src/routes/users.js`, `tenants.js`, and `middleware/roleCheck.js`: legacy account routes cannot bypass owner-only administrator management. Firebase Auth administrator claims are checked in addition to Firestore profile roles.
- Deployed Firestore client rules were inspected: all direct client reads/writes are denied. The portal collections are accessed only by the server's Admin SDK.

Portal membership is independent of an industrial application's tenant role. New portal-only admins do not automatically receive tenant access. Application role changes preserve unrelated custom claims and revoke refresh tokens. Auth/profile writes include compensation if profile synchronization fails; these systems do not provide a cross-service transaction. Audit and monitoring remain important for diagnosing partial service failures.

Public content is escaped text, without an HTML editor. FAQ and testimonial writes use optimistic version numbers. Changes return a conflict instead of silently overwriting another editor's changes. Administrators should reload the page after a conflict before making their change again.

## Deployment and operations

Frontend: GitHub repository `suntan-superman/worksidesignalsweb`, Netlify site `3a22072c-3a10-4cf4-bc43-cf8545733d44`. The real checkout is `.recovery/web-source`; application source is maintained in `web/`. The production build runs unit tests and the CSS integrity gate.

API: Cloud Run `workside-signals-api`, `us-central1`, project `workside-signals`. Netlify proxies `/api/portal/*` and `/api/public/*` to this service. The browser never receives Firebase Admin credentials, the OTP HMAC secret, or the SendGrid key. Existing runtime environment values are preserved when preparing a release.

`backend/scripts/bootstrap-portal.mjs` explicitly provisions the fixed owner without a password and seeds FAQs only when no FAQ records exist. `PORTAL_OWNER_UID` binds the owner to that identity. `PORTAL_AUTH_SECRET` is a generated server-only secret. Do not commit or upload the ignored runtime environment file. Docker and Cloud Build use allowlists excluding credential files, diagnostics, and development dependencies.

The existing alternate authorized Google Cloud account is selected per deployment command because the default account lacks permission to act as the runtime service account. No IAM bindings or default account settings were changed.

The production API revision is `workside-signals-api-00054-jaj`, using the same tested image as `00052-mav` with the user-supplied updated mail settings. Firestore TTL policies are active on `expiresAt` for `portalChallenges`, `portalSessions`, and `portalLimits`; API expiry checks do not depend on asynchronous TTL cleanup. Both staged portal verification runs passed and removed their fixtures. The existing monitoring API smoke suite passed all 27 checks against the final staged application image.

Release procedure: deploy a tagged revision with no traffic, exercise the real API with temporary fixtures, promote the tested revision, publish the frontend through GitHub/Netlify, then verify the same-origin proxy, secure cookie, public pages, and application regressions. The preceding API revision is `workside-signals-api-00043-42h`; the preceding frontend commit is `634474e7ebd857d5915d216253f5e3ab5a9ecc50`. A coordinated rollback would remove the new portal UI/API together. It would also remove the new owner-only restrictions, so it is not a routine content rollback.

## Validation and limits

Frontend commit `3c71e58eef64ef51bfd754b9dbd3aec2ee446295` was published by Netlify deploy `6b1aeef682c43939c1ca91b1`. The release passed 205 backend tests, 57 frontend unit tests, 20 production browser cases, and three Syncfusion widget checks. Production portal API verification passed all 13 account/content/session checks, including the real Netlify cookie proxy and an owner browser session; all temporary accounts and private drafts were removed.

**OTP mail configuration verified.** The user supplied an updated `SENDGRID_API_KEY` and `SENDGRID_FROM_EMAIL` in `backend/.env`. SendGrid accepted that credential and confirmed `mail.send` permission. Only those two runtime values changed; the application image, owner identity, and session secret were preserved. After staged health/content/access checks, revision `00054-jaj` received 100% of production traffic. A real request from the deployed `/admin` form to `admin@worksidesoftware.com` returned HTTP 200, SendGrid accepted the email, and the browser displayed the six-digit code-entry screen. No code was exposed in the API response. Inbox receipt cannot be observed from this workspace. Evidence: `docs/review-evidence/2026-12-10/portal-otp-mail-restored.json` in the main workspace. The initial rejected-credential blocker is resolved.

Backend tests cover code expiry/replay/attempt limits, membership revocation, disabled accounts, unknown emails, owner identity protection, CSRF/origin rejection, administrator escalation, user synchronization, draft privacy, consent, and content version conflicts. Browser tests cover public navigation/search, login styling, OTP screens, content editing, ordinary-admin user editing, and owner admin management on desktop/mobile Chromium and WebKit. Existing Syncfusion data-grid/chart regression tests also run.

Live API checks use temporary Auth accounts and private draft content. A scoped test challenge exercises the actual production OTP verification path; a temporary server session exercises owner controls. These fixtures are deleted after each check. This adds no test bypass endpoint to the deployed application. Test audit events remain as an honest record of the authorized release verification. A separate real request to the owner's email verifies mail-provider acceptance; inbox delivery cannot be confirmed from this workspace.

This release does not resolve the operational-data freshness, mobile readiness, or other outstanding product issues documented in `WORKSIDE_SIGNALS_PRODUCTION_REVIEW_2026-11-15.md`. Public copy describes the product as in development and does not claim verified app-store availability or live integration availability for every organization.

Terms and privacy text describe the implemented workflows and known providers. They do not establish bespoke customer commercial terms or claim legal certification.
