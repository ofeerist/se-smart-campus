# Smart Campus Room Availability Checker

Educational demo using fictional rooms and bookings. The demo clock is fixed at 09:00; availability checks never save bookings.

## Run

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Use the root route `/` for the collaboration exercise. The previous practice is also available at `/practice-12`.

## Verify

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

## Collaboration exercise baseline

This baseline deliberately contains a feedback defect for requests longer than 120 minutes on `/`: it displays `Invalid duration.` without explaining the maximum or how to correct the request. Booking decisions and fictional booking data have not been changed. The original local project is preserved separately.

Reproduce: select D404, start 12:00, end 14:01, then check availability. Expected feedback should state the requested 121 minutes, the 120-minute maximum, and how to shorten the request. The request must remain unavailable.

Existing tests cover rejecting 121 minutes; a focused regression assertion for the improved feedback is part of the next issue. Create issues before implementing the fix, work on a feature branch, and request independent human review through a pull request.

## Mock explanation service

The optional availability explanation uses a local mock API, with deterministic fallback. No API key or database is required. Vite development and preview serve the mock endpoint; static-only hosting uses the fallback.
