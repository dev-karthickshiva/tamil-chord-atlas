# Proposed delivery backlog

Tasks are prioritized by dependency. Every task requires unit tests, relevant security and accessibility checks, and a passing CI build. Sprints and owners remain unassigned.

## 1. Foundation and automated testing
- [ ] Bootstrap responsive public and protected admin shells with CI. Acceptance: public page loads without login; admin tools remain unavailable; unit, lint, typecheck and build checks pass.
- [ ] Provision Firebase web app, Mumbai Firestore and local emulators. Acceptance: setup is reproducible and rules tests deny unauthorized operations.

## 2. Public catalog and search
- [ ] Define published-only public schema and server publishing contract. Acceptance: drafts cannot be queried by anonymous users; emulator tests cover isolation.
- [ ] Implement paginated Tamil and Romanized title/alias search. Acceptance: normalized exact and prefix queries return only published records; unit and emulator tests cover aliases.
- [ ] Add composer, singer, film and vocal filters plus empty and error states. Acceptance: combined filters work with keyboard and mobile controls.

## 3. Viewer and transposition
- [ ] Render sectioned lyric/chord data with grapheme anchors. Acceptance: synthetic Tamil test strings preserve alignment on wrap and zoom.
- [ ] Implement semitone transposition and original reset. Acceptance: root, accidental, slash bass and unsupported symbols are covered by unit tests.

## 4. Admin authentication and publishing
- [ ] Implement Google admin sign-in and server-managed roles. Acceptance: anonymous, non-admin and revoked-admin requests are rejected in emulator tests.
- [ ] Add draft editing, preview and publish/unpublish. Acceptance: publication gates and immediate removal from public search are tested.

## 5. AI import and metadata verification
- [ ] Add pasted text import and structured parser with strict output validation. Acceptance: malformed or ambiguous output is preserved and flagged; model is mocked in tests.
- [ ] Implement allowlisted URL fetching with SSRF protections. Acceptance: private addresses, unsafe redirects, oversized and forbidden sources are rejected.
- [ ] Retrieve and review evidence-backed metadata. Acceptance: conflicting evidence remains unverified; different recordings are not conflated.

## 6. Rights, reports and moderation
- [ ] Record and review source, attribution and rights before publishing. Acceptance: missing required details block publication.
- [ ] Add anonymous reports and administrator moderation. Acceptance: rate-limited report creation does not expose reports; removal updates public records.

## 7. PWA, accessibility and launch
- [ ] Add manifest, service worker and opt-in offline reading for eligible public content. Acceptance: unavailable offline items are clear and revoked content is invalidated on reconnect.
- [ ] Audit mobile accessibility, security and operational readiness. Acceptance: keyboard, zoom, screen-reader, backup and alerting checks documented before launch.
