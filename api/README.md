# Public browser voting (Supabase Edge Function)

The public ballot now calls the Supabase Edge Function:

`https://xbrndlhzaluksjhdbnur.supabase.co/functions/v1/public-browser-voting`

The function supports three actions: `session`, `vote`, and `standings`. The browser sends the public Supabase publishable key as the `apikey` header. The service-role key is used only inside the Edge Function and must never be placed in website code.

## Database objects

The additive migration `additive_browser_voting_backend` creates:

- `browser_voter_sessions`: stores only SHA-256 hashes of browser-generated random tokens.
- `browser_votes`: stores browser votes separately from the existing authenticated `votes` table.
- `submit_browser_vote(uuid, bigint)`: validates the active session, voting schedule, and nominee eligibility in one transaction.
- `get_public_browser_voting_standings()`: returns aggregate standings, including nomination IDs needed by the ballot.

The existing `votes` table, its data, constraints, policies and grants were not altered by this migration. Existing invitation Edge Functions were not changed.

## Eligibility and schedule

A nominee must have `ready_for_voting = true` and `stage = 'finalist'`. The database currently has three such nominees. The database requires `voting_open = true`, non-null start and close times, start earlier than close, and the current time inside that interval. Voting remains closed until the settings are deliberately changed.

## Browser identity limitation

The browser creates a random token and stores it in localStorage; only its SHA-256 hash is stored in Supabase. A database unique constraint permits one vote per browser token per category. This is a low-friction deterrent, not verified one-person-one-vote identity: clearing site data, private browsing, another browser, or another device can create a new token. Because the website and Edge Function are on different origins, this token is not an HttpOnly first-party cookie.

## Deployment

The Supabase function is named `public-browser-voting`. Its public invocation is intentional (`verify_jwt=false`) because the ballot is public; the function validates its action payload, token and request origin itself. The service-role secret remains server-side.

The old `api/voter-session.js` and `api/submit-vote.js` files are legacy Vercel handlers and are no longer called by `scripts/vote.js`. They are retained for now to avoid unrelated file removals.

## Operational checks before opening voting

- Confirm the final production website origin is allowed by the function's CORS policy.
- Test session creation, one successful vote, duplicate vote rejection, invalid nominee rejection, and closed-schedule rejection.
- Verify the public standings display on desktop and mobile.
- Do not open voting until these checks pass and the voting dates are approved.
