# Learner Chat — owner setup and production checks

The academy now includes a separate `/chat.html` experience for registered learners. It uses the same Supabase Auth project already referenced by `/student-login.html`.

## Features implemented in the website

- Private one-to-one chats between registered learner accounts.
- Real-time incoming messages using Supabase Realtime.
- Learner display names and an opt-in discoverable learner directory.
- Photo, voice-note, audio-file and video attachments.
- Short-lived signed media URLs from a private Storage bucket.
- Online presence, browser notifications, read timestamps and a block control.
- Row Level Security policies so users can only view conversations and media for chats they belong to.

The implementation does not expose a service-role key. Email addresses are not included in learner profiles. Messages are persistent; this is not an ephemeral or disappearing-message implementation.

## Required Supabase connection

The existing Vercel project currently has no Supabase URL or anon/publishable key configured. Therefore account sign-in and learner chat cannot work until a Supabase project is connected.

Connect the intended Supabase project to the Supabase integration, then run the complete SQL migration in `supabase/learner-chat.sql` in that project's SQL Editor. The migration creates chat profiles, direct-message conversations, memberships, messages, block rules, private media storage policies and Realtime publication entries. It is safe to rerun.

The chat app expects the following Vercel Production environment variables:

- `SUPABASE_URL`: the Supabase project URL.
- `SUPABASE_ANON_KEY`: the project's public anon/publishable key.

The existing `api/supabase-config.js` endpoint returns only those public values. Never put a Supabase service-role/secret key in the browser or in these variables.

## Supabase Auth settings

In Supabase Authentication settings:

- Enable email/password sign-in.
- Set the academy's production site URL to `https://theophilus-boateng-tech-learning.vercel.app`.
- Add `https://theophilus-boateng-tech-learning.vercel.app/student-login.html` to the allowed redirect URLs.
- Keep email confirmation enabled for public learner registration.

## First-use flow

1. A learner opens `/student-login.html` and creates or signs in to an account.
2. They open `/chat.html` and choose a display name and whether to appear in the learner directory.
3. They select another discoverable registered learner to start a private direct conversation.
4. Text and media are sent to the authenticated conversation. Storage is private and checks conversation membership.

## Media limits

- Images: 8 MB.
- Voice/audio: 10 MB.
- Videos: 25 MB.
- Bucket MIME types are allow-listed in the migration.
- Media signed URLs expire after one hour.

## Production checklist after connecting Supabase

- Verify the SQL migration completed successfully.
- Confirm the private bucket `learner-chat-media` exists.
- Confirm `chat_messages` and `chat_members` are in the `supabase_realtime` publication.
- Set the two public Supabase values in Vercel Production and redeploy.
- Create two test learner accounts, test a DM in two separate browsers, and verify text, image, recorded voice note and video playback.
- Verify that a third learner cannot read those messages or media.
- Configure appropriate rate limits, moderation/report handling and data-retention rules before opening chat to a large public audience.

Do not announce real-time messaging as active until the two accounts, realtime delivery and media access tests above have passed.
