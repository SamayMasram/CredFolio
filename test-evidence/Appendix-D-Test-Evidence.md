# Appendix D: Test Evidence

## D.1 Scope and test environment

This appendix records checks run against the existing CredFolio application and
test cases for its core user-facing features. It distinguishes page availability
from successful feature behavior; an HTTP 200 response or an idle-page screenshot
does not establish that authentication, persistence, or a user action works.

- **Application:** CredFolio, Next.js 14.2.35, React 18, TypeScript.
- **Validation date:** 2026-10-23.
- **Production build:** `npm run build`.
- **Local browser target:** `http://127.0.0.1:3000`, started from the completed
  production build with `npm run start -- --hostname 127.0.0.1`.
- **Screenshot capture:** Microsoft Edge headless, 1440 x 1100.
- **Test framework:** None configured. `package.json` provides `dev`, `build`,
  `start`, and `lint` scripts, but no `test` script. Vitest, Jest, Playwright,
  and Cypress are not installed as project dependencies.
- **Test data safety:** No sign-up, login, profile update, certificate mutation,
  or upload was submitted. The repository does not identify a disposable test
  Firebase/MongoDB environment or test account, and the configured local
  environment's credential values and target environment were not verified.

## D.2 Test cases and results

Statuses are **PASS** only for checks actually completed, **FAIL** for an
executed check that returned a failing result, and **NOT RUN** for feature tests
that require interactive actions or isolated backend test data.

| Test ID | Test scenario | Prerequisites | Steps | Expected result | Actual result | Status | Screenshot filename |
|---|---|---|---|---|---|---|---|
| D-01 | Production build | Dependencies installed; local build configuration available. | Run `npm run build`. | Next.js compiles, type/build checks complete, and production routes are generated; command exits 0. | Exit code 0. Next.js 14.2.35 compiled successfully, reported lint/type checking, generated 7/7 static pages, and completed build traces. Build output listed the app, login, signup, dashboard, public-profile, and API routes. | PASS | Not applicable (terminal output; no screenshot). |
| D-02 | Public route availability | Production build completed and production server running locally. | Send GET requests to `/`, `/login`, `/signup`, and `/dashboard`. | Each route responds with HTTP 200. This checks route availability only, not authenticated behavior. | `/` 200; `/login` 200; `/signup` 200; `/dashboard` 200. | PASS | `screenshots/home.png`; `screenshots/login.png`; `screenshots/signup.png`; `screenshots/dashboard.png` |
| D-03 | Account sign-up and authentication | Disposable Firebase Auth test project/emulator; test email not already registered; isolated database; approved test credentials. | Open `/signup`; enter a valid name, available username, email, and password; submit; verify the authenticated destination and persisted account. | Account is created, the new user is authenticated, profile setup is completed, and the user reaches the dashboard without exposing credentials. | Not exercised. Only the sign-up form route was loaded; no account was created and no Firebase Auth request was submitted. | NOT RUN | `screenshots/signup.png` shows only the idle form. Capture `screenshots/D-03-signup-success.png` after a successful test account sign-up. |
| D-04 | Existing-user login | Disposable test account in the same isolated Firebase Auth environment. | Open `/login`; enter the test account credentials; submit; verify the authenticated destination and profile load. | Valid credentials authenticate and load the account dashboard; invalid credentials show an error and do not authenticate. | Not exercised. Only the idle login form route was loaded; neither valid nor invalid credentials were submitted. | NOT RUN | `screenshots/login.png` shows only the idle form. Capture `screenshots/D-04-login-success.png` after successful sign-in and `screenshots/D-04-login-invalid.png` only if the invalid-credential case is run. |
| D-05 | Profile creation and editing | Disposable authenticated test account and isolated backend. | Create the account profile; set a unique username, name, headline, bio, avatar, and visibility; save; reload and verify persisted values. | Required profile data is saved, the username is available and assigned, and saved fields remain after reload. | Not exercised. The dashboard screenshot displays a local unauthenticated fallback profile, not a profile created in a test backend. | NOT RUN | `screenshots/dashboard.png` is not profile-creation evidence. Capture `screenshots/D-05-profile-saved.png` after save and reload. |
| D-06 | Certificate create, read, update, and delete | Authenticated disposable test profile; isolated data store; no production records. | Add a certificate with required title, issuer, and issue date; verify it in the dashboard; edit a field and verify the change; delete it and verify it is absent. | Create, list/read, update, and delete operations persist correctly and affect only the test profile's certificate. | Not exercised. No certificate API write or dashboard CRUD action was submitted. | NOT RUN | Capture `screenshots/D-06-certificate-created.png`, `screenshots/D-06-certificate-updated.png`, and `screenshots/D-06-certificate-deleted.png` after their corresponding verified states. |
| D-07 | Certificate and avatar file upload | Authenticated disposable test profile; isolated MongoDB/media store; safe sample PDF/image and unsupported-file fixture. | Upload an allowed PDF or image through the certificate form; verify the returned media is attached and viewable; try an unsupported type and an oversized file. | Supported file uploads return a usable media URL; unsupported and oversized files show a clear rejection; no unrelated data changes. | Not exercised. No upload request was sent. The upload route calls MongoDB-backed `storeMediaFile`; its availability and isolation were not verified. | NOT RUN | Capture `screenshots/D-07-upload-success.png` and `screenshots/D-07-upload-rejected.png` after observing each result. |
| D-08 | Public/private profile visibility | Test profile with at least one test certificate; isolated backend; access to a separate signed-out browser session. | Set visibility to public and open the profile URL while signed out; verify profile and certificates; set visibility to private and reopen the same URL. | Public profile shows the intended profile/certificates. Private profile is marked private and does not disclose the bio, headline, or certificates. | Not exercised. No profile visibility was changed and no persisted test profile URL was available. | NOT RUN | Capture `screenshots/D-08-public-profile.png` and `screenshots/D-08-private-profile.png` from the signed-out session after verifying each state. |
| D-09 | QR-code sharing | Public test profile with a reachable URL; browser clipboard permission if testing copy. | Open the profile/dashboard QR dialog; verify a QR image is generated; scan it with a phone or QR reader; follow the link; test copy-link if included. | QR encodes the exact profile URL, the link opens the intended profile, and copy-link copies that URL. | Not exercised. The QR dialog was not opened and no QR code was generated or scanned. | NOT RUN | Capture `screenshots/D-09-qr-dialog.png` and `screenshots/D-09-qr-destination.png` after scanning and confirming the destination. |
| D-10 | Existing lint command configuration | Project dependencies installed. | Run `npm run lint` non-interactively. | Lint command completes and reports lint findings or exits 0. | The command launched `next lint`, displayed the interactive “How would you like to configure ESLint?” prompt (Strict/Base/Cancel), and exited with code 1 before a lint result was produced. | FAIL — tooling/configuration | Not applicable (terminal output; no screenshot). |
| D-11 | Automated test-suite availability | An existing test script and runner. | Inspect `package.json` scripts and installed project test dependencies. | A documented test command runs the project's automated tests. | No `test` script and no configured test runner were found. No test suite was executed; no test-pass result is claimed. | NOT RUN — no suite configured | Not applicable. |

## D.3 Screenshots captured

The following PNG files are actual screenshots from the local production server,
not mockups:

- `screenshots/home.png` — rendered home page.
- `screenshots/login.png` — rendered sign-in form before submission.
- `screenshots/signup.png` — rendered registration form before submission.
- `screenshots/dashboard.png` — rendered dashboard route in the unauthenticated
  local fallback state. It shows “Account Owner” and an empty certificate list;
  it is **not** evidence of a successful login or persisted account data.

The remaining `D-03` through `D-09` filenames in the table are capture targets,
not files currently present. They must not be represented as existing evidence
until their associated test is actually run.

## D.4 How to capture evidence for remaining tests

1. Configure a disposable Firebase test project or local Firebase emulators and
   an isolated MongoDB database/media store. Confirm the running app points only
   to those test services before entering credentials or submitting changes.
2. Start the app with `npm run dev` (or use the built app with
   `npm run build` followed by `npm run start -- --hostname 127.0.0.1`).
3. Open the relevant route in Edge or Chrome and execute the steps for the
   selected test ID. For signed-out visibility checks, use a private/incognito
   window that is not authenticated to the test account.
4. Capture the visible, completed result using the browser's developer tools:
   open DevTools, press `Ctrl+Shift+P`, choose **Capture full size screenshot**,
   and save or move the PNG into `test-evidence/screenshots/` using the exact
   filename listed for that test. A screenshot should show the outcome (such as
   a saved certificate, upload error, private-profile message, or generated QR),
   not just the form before submission.
5. For QR sharing, include a screenshot of the QR dialog and separately verify
   the encoded URL by scanning it; a QR screenshot alone does not prove that it
   resolves to the correct profile.
6. Record the observed result and update the status only after completing the
   steps. Preserve failed outcomes and their screenshots; do not replace them
   with a later successful run without recording both.

## D.5 Outstanding configuration and manual work

- Add an ESLint configuration before relying on `npm run lint`; the current
  script stops at Next.js's setup prompt and produced no lint verdict.
- Decide on and configure an automated test framework (none is currently
  present) if repeatable CI/unit/integration coverage is required. No test
  framework was installed or added for this appendix.
- Provide and verify a non-production Firebase Auth/Firestore and MongoDB
  environment, along with a disposable test account and safe test fixtures,
  before running authentication, profile, certificate CRUD, upload, visibility,
  and QR end-to-end scenarios.
- The repository's architecture documentation describes Firebase Storage,
  whereas the current upload API calls MongoDB-backed `storeMediaFile`. Confirm
  that this is the intended storage backend and that the test database is
  isolated before testing uploads.
- The upload API rejects files larger than 14 MiB, while its error text says
  “16MB”. This wording/limit mismatch should be resolved or reflected explicitly
  in the eventual upload acceptance criteria; no upload was attempted here.
- Manual verification remains for successful and failed sign-up/login, profile
  persistence, certificate CRUD, allowed/rejected file upload, public/private
  visibility from a signed-out session, QR scanning/link destination, and
  responsive layouts/accessibility.
