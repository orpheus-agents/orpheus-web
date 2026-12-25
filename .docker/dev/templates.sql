-- Disposable catalog fixture for selection and new-session admission.
INSERT INTO templates (id, template_name, agentbox_template_id, harnesses, description)
VALUES ('33333333-3333-4333-8333-333333333333', 'codex', 'fixture-codex', ARRAY['codex'], 'Integration sandbox')
ON CONFLICT (id) DO NOTHING;

INSERT INTO llm_accounts (id, name, harness, auth_mode, active, credential_store, credential_key)
VALUES ('00000000-0000-4000-8000-000000000001', 'fixture-account', 'codex', 'account', true, 'fixture', 'fixture/auth.json')
ON CONFLICT (id) DO NOTHING;
INSERT INTO model_profiles (id, name, llm_account_id, model, description, instructions, codex, active)
VALUES ('00000000-0000-4000-8000-000000000002', 'default', '00000000-0000-4000-8000-000000000001', 'fixture-model', 'Default integration profile', '', '{}', true),
       ('00000000-0000-4000-8000-000000000003', 'account', '00000000-0000-4000-8000-000000000001', 'fixture-model', 'Account integration profile', '', '{}', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO services (id, code, name, description, endpoint, delivery, environment, credentials)
VALUES ('d1634f20-53c3-4d08-b988-3b9c489a45a9', 'development', 'Development tools', 'Session integration service',
        'https://development.example', 'direct', '{"DEVELOPMENT_URL":{"from":"endpoint"}}', '{}'),
       ('97763320-1b6c-491f-8bbe-54caac5d8568', 'notifications', 'Notifications', 'Run integration service',
        'https://notifications.example', 'direct', '{"NOTIFICATIONS_URL":{"from":"endpoint"}}', '{}')
ON CONFLICT (code) DO NOTHING;
