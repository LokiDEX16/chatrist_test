-- Corrected seed script
-- Run after schema.sql. Adjust timestamps if needed.

BEGIN;

-- 0) Seed a placeholder auth user to satisfy FKs (development only)
INSERT INTO auth.users (id, email, raw_user_meta_data, created_at)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'seed@example.com',
  '{}'::jsonb,
  clock_timestamp()
)
ON CONFLICT (id) DO NOTHING;

-- 1) Seed workspace (explicit conflict on id)
INSERT INTO workspaces (id, owner_id, name, slug)
VALUES (
  '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
  '00000000-0000-0000-0000-000000000000',
  'Chatrist Demo Workspace',
  'chatrist-demo'
)
ON CONFLICT (id) DO NOTHING;

-- 2) Seed member mapping (composite PK)
INSERT INTO workspace_members (workspace_id, user_id, role)
VALUES (
  '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
  '00000000-0000-0000-0000-000000000000',
  'admin'
)
ON CONFLICT (workspace_id, user_id) DO NOTHING;

-- 3) Integrations (explicit conflict on id)
INSERT INTO integrations (
  id,
  workspace_id,
  platform,
  handle,
  status,
  meta_account_id,
  page_id,
  access_token,
  refresh_token,
  expires_at
)
VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    'instagram',
    'chatrist_ig',
    'connected',
    'ig_meta_1',
    NULL,
    'insta-token',
    'insta-refresh',
    clock_timestamp() + INTERVAL '30 days'
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    'facebook',
    'Chatrist FB Page',
    'connected',
    NULL,
    'fb_page_1',
    'fb-token',
    'fb-refresh',
    clock_timestamp() + INTERVAL '30 days'
  )
ON CONFLICT (id) DO NOTHING;

-- 4) Flows (explicit conflict on id)
INSERT INTO flows (id, workspace_id, name, description, target_platforms)
VALUES
  (
    '33333333-3333-3333-3333-333333333333',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    'Comment Keyword: Demo',
    'Replies to demo keyword on comments.',
    ARRAY['instagram']::integration_platform[]
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    'DM Keyword: Onboarding',
    'Welcomes users who DM start/onboard.',
    ARRAY['instagram','facebook']::integration_platform[]
  )
ON CONFLICT (id) DO NOTHING;

-- 5) Triggers: upsert so we don't accidentally wipe other triggers for the flow
INSERT INTO triggers (id, flow_id, type, match_type, keywords)
VALUES
  (
    '55555555-5555-5555-5555-555555555555',
    '33333333-3333-3333-3333-333333333333',
    'comment_keyword',
    'contains',
    ARRAY['demo']
  ),
  (
    '66666666-6666-6666-6666-666666666666',
    '44444444-4444-4444-4444-444444444444',
    'dm_keyword',
    'exact',
    ARRAY['start','onboard']
  )
ON CONFLICT (id) DO UPDATE
SET flow_id = EXCLUDED.flow_id,
    type = EXCLUDED.type,
    match_type = EXCLUDED.match_type,
    keywords = EXCLUDED.keywords;

-- 6) Actions: upsert to preserve other actions
INSERT INTO actions (id, flow_id, type, template, position)
VALUES
  (
    '77777777-7777-7777-7777-777777777777',
    '33333333-3333-3333-3333-333333333333',
    'reply_comment',
    'Thanks for checking out our demo, {{username}}! DM us for more info.',
    1
  ),
  (
    '88888888-8888-8888-8888-888888888888',
    '44444444-4444-4444-4444-444444444444',
    'send_dm',
    'Welcome to Chatrist! We''ll guide you through onboarding.',
    1
  )
ON CONFLICT (id) DO UPDATE
SET flow_id = EXCLUDED.flow_id,
    type = EXCLUDED.type,
    template = EXCLUDED.template,
    position = EXCLUDED.position;

-- 7) Contacts (removed 'city' column which doesn't exist)
INSERT INTO contacts (id, workspace_id, platform, handle, display_name, email, tags, first_seen_at, last_seen_at)
VALUES
  (
    '99999999-9999-9999-9999-999999999999',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    'instagram',
    '@barvin',
    'Barvin Nirmala',
    'barvin@example.com',
    ARRAY['demo','vip'],
    clock_timestamp() - INTERVAL '3 days',
    clock_timestamp() - INTERVAL '3 hours'
  ),
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    'facebook',
    'little_stars_trichy',
    'Little Stars Trichy',
    'hello@littlestars.com',
    ARRAY['school','lead'],
    clock_timestamp() - INTERVAL '10 days',
    clock_timestamp() - INTERVAL '1 day'
  )
ON CONFLICT (id) DO NOTHING;

-- 8) Conversations (explicit conflict on id)
INSERT INTO conversations (id, workspace_id, contact_id, platform, last_message, last_message_at)
VALUES
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    '99999999-9999-9999-9999-999999999999',
    'instagram',
    'Can you tell me more about automations?',
    clock_timestamp() - INTERVAL '2 hours'
  ),
  (
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'facebook',
    'We love the onboarding flow!',
    clock_timestamp() - INTERVAL '6 hours'
  )
ON CONFLICT (id) DO NOTHING;

-- 9) Messages (explicit conflict on id)
INSERT INTO messages (id, conversation_id, workspace_id, flow_id, trigger_id, direction, body, metadata, created_at)
VALUES
  (
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    '44444444-4444-4444-4444-444444444444',
    '66666666-6666-6666-6666-666666666666',
    'outbound',
    'Welcome to Chatrist! We''ll guide you through onboarding.',
    '{"event":"dm_sent","link_open":false}'::jsonb,
    clock_timestamp() - INTERVAL '1 hour'
  ),
  (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    NULL,
    NULL,
    'inbound',
    'Thanks! Do you integrate with Meta comments?',
    '{"sender":"@barvin","status":"awaiting","intent":"integration"}'::jsonb,
    clock_timestamp() - INTERVAL '30 minutes'
  ),
  (
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    '33333333-3333-3333-3333-333333333333',
    '55555555-5555-5555-5555-555555555555',
    'outbound',
    'Thanks for checking out our demo, Little Stars!',
    '{"event":"comment_reply","link_open":true}'::jsonb,
    clock_timestamp() - INTERVAL '18 hours'
  )
ON CONFLICT (id) DO NOTHING;

-- 10) Automation runs (explicit conflict on id)
INSERT INTO automation_runs (id, workspace_id, flow_id, trigger_id, status, trigger_payload, action_result, executed_at)
VALUES
  (
    '10101010-1010-1010-1010-101010101010',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    '33333333-3333-3333-3333-333333333333',
    '55555555-5555-5555-5555-555555555555',
    'success',
    '{"comment":"demo"}'::jsonb,
    '{"reply":"Thanks for checking out our demo"}'::jsonb,
    clock_timestamp() - INTERVAL '18 hours'
  ),
  (
    '12121212-1212-1212-1212-121212121212',
    '47348392-edb8-4626-bbf1-1fd5d4b94f2e',
    '44444444-4444-4444-4444-444444444444',
    '66666666-6666-6666-6666-666666666666',
    'success',
    '{"dm":"start"}'::jsonb,
    '{"message_id":"outbound-1"}'::jsonb,
    clock_timestamp() - INTERVAL '1 hour'
  )
ON CONFLICT (id) DO NOTHING;

COMMIT;