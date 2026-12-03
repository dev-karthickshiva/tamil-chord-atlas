# Tamil Chord Atlas — product requirements

## Overview and users

Tamil Chord Atlas is a searchable, mobile-first public catalog of Tamil song chord sheets. Visitors browse and read published content without signing in. Only authorized website administrators can submit URLs or text, edit drafts, and publish. React, TypeScript, Material UI and Firebase are the chosen stack. The initial release is a responsive PWA.

## Public experience

- Search published songs by title, Tamil or Romanized aliases, film or album, composer, lyricist, and singer. Normalize Unicode and whitespace; preserve original text. Support exact and prefix matches and filters for composer, singer, film, vocal category and verification status. Do not index lyrics for MVP.
- Present published sheets with chord placement, section labels, source link and credit, composer, singers, key when known, and evidence status. Make unknown values explicit.
- Support semitone transposition, recognized slash chords, original-key reset, text size and light/dark themes. Keep unknown chords unchanged and flag failed transposition. Preserve chord alignment across wrapping, Tamil graphemes and zoom.
- Provide no-login content reports, mobile navigation, accessible states, keyboard use and WCAG 2.2 AA target. Offer installable PWA and opt-in offline access to eligible sheets. Remove unpublished content on next online sync; an offline device cannot be remotely cleared while disconnected.

## Administration and import

- Authenticate administrators via Firebase Authentication and server-controlled roles; never rely solely on the client UI. Protect all imports, draft access, editing and publishing. No public registration or submissions.
- Accept administrator-provided URL or pasted text. Fetch only approved HTTPS sources after validation; do not bypass paywalls or access controls. Block internal network destinations, validate redirects and limit size, types, timeout and rate.
- Record source title, author/publisher when known, original URL, date, attribution and approved rights basis for processing, storage and public display. Public availability and credit alone do not establish rights.
- Send authorized material to a server-side LLM for structured parsing. Preserve Unicode, sections, text and chord positions. Flag uncertainty, never invent missing lyrics, validate outputs, and allow an administrator to correct the draft. Treat external text as untrusted data.
- Use web search to find recording-specific evidence for title, film, composer, lyricist and singers. Store evidence, retrieval date and per-field status: unknown, suggested, verified by admin, or conflicting. Never infer gender from name, appearance or voice; vocal categories are male, female, mixed, instrumental and unknown, based on appropriate evidence.
- Publish only after rights, attribution, content and metadata review. Imported items are drafts by default. Admins can unpublish, restrict and remove content. Public data must never include private rights notes, jobs or moderation details.
- Allow no-login reports, administrator review and takedown. Log actions without retaining removed lyrics unnecessarily. Establish legal review, retention, response and appeals policies before launch.

## Data and architecture

Firestore is the system of record; Hosting serves the React SPA; Authentication is admin-only; server-side Functions orchestrate imports, validation and publishing. Use separate public `publishedSongs` records and restricted `songDrafts`, sources, import jobs, evidence, reports, source approvals and audit records. Only published content is publicly readable, and all writes are through authorized backend operations. Bootstrap rules deny all access until implemented and tested.

Content is a versioned document containing ordered sections and lyric or chord-only lines. Lyric lines contain chord symbols anchored to zero-based Unicode grapheme boundaries; edits must update or flag affected anchors. Store original key and preserve ambiguous symbols. Keep raw imports only for an approved retention period.

## Security and operations

Deny by default, enforce administrator authorization server-side, validate all inputs and model results, use least-privilege service accounts, managed secrets, rate limits and App Check as defense in depth. Test rules with the emulator and check cross-role, unpublish and orphaned-subcollection cases. Monitor reliability, costs and abuse without logging lyrics or secrets. Document backups, incident handling, deletion and provider retention.

## MVP acceptance criteria

1. Visitors can search and read published songs without login; drafts and restricted songs are inaccessible and absent from results.
2. Non-admins cannot import, edit or publish by UI or direct request; revoked admins lose access.
3. Authorized import creates a draft with required rights and source attribution, preserves Tamil text and chord alignment, and flags uncertain material.
4. Conflicting or unsupported metadata remains unverified and evidence is visible where appropriate.
5. Transposition and reset work for recognized root and slash chords; unknown symbols remain intact.
6. Publishing requires rights, attribution and admin review; unpublishing revokes online access and search, and invalidates offline copies on reconnection.
7. Public reports work without sign-in; core flows pass unit, security rules, keyboard, screen-reader, mobile and build checks.

## Out of scope and open decisions

No end-user accounts, public submissions, audio hosting or analysis, native apps, social features or AI-generated lyrics in MVP. Before launch decide jurisdictions, rights evidence and source approvals, LLM/search providers, budget and quotas, report response policy and offline eligibility. No copyrighted source material is included in the bootstrap.
