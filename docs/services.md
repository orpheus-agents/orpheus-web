# Services

Open **Settings → Services** to search database records by name,
code or description. Search covers the whole catalog. The page address keeps the search, page size and cursor. Changing the search or page size returns to the first page.
Use **Add service** to register an endpoint. Workflows select a service by its
code, which stays fixed after creation.

Map each public ENV name to the endpoint, its host or a literal. For a secret,
enter the ENV name expected by the client and the secret value. The form
selects **Broker (recommended)** by default for new services. Choose Bearer,
a custom HTTP header or Basic. The process receives the broker address and a token. Basic uses
separate rows for the username and password. Bearer and custom headers each
use one secret. In direct mode, add a row for each secret the process should receive.
Renaming an ENV keeps its saved secret. To reuse one of several direct credentials
for Bearer or a custom header, remove the other rows before switching delivery,
then save once.

Switching modes keeps unfinished edits in the form. When you first choose Direct
for a new service, it carries over the key you entered for Bearer or a custom
header. Removing all direct rows leaves the list empty. If you have both a
broker draft and a single direct credential, choose which one to use in the
broker form. Saving applies only
the visible credentials. If another mode has unsaved credential edits, cancel
the confirmation to review them or confirm to discard them. **Discard changes**
resets all modes on an existing service.

Before enabling broker delivery, follow the [core broker setup](https://github.com/orpheus-agents/orpheus/blob/v0.26.0/docs/service-broker.md#setup).
Supply the same independent `BROKER_ENCRYPTION_KEY` to the API and broker only.

A literal takes one line. Paste several lines, or open the multiline field with the
button inside the value, to enter a certificate or a config. Line breaks, indentation
and stored line endings are kept.

Paste a multiline secret into the password field. The form confirms the paste
and hides the value. Use **Clear** to enter it again.

Saved secrets never appear in the form. Select **Replace** next to one field
to rotate it independently. Check the destination before saving changes to the
endpoint, delivery or mappings. A saved key can be sent to a new destination or
passed directly to a process. Every SAML user can edit services. Restrict access to the
SAML application to trusted operators or enforce write permissions at the
ingress. Anonymous mode allows anyone with access to edit settings. Reserve it
for isolated, trusted environments.

Session and run details link each code to the record selected at admission.
Deleting that record removes the link from history. If you reuse the code,
the link stays empty, but a queued run or a new process in a resumed session
can use the replacement service's endpoint and credentials.

A running direct client keeps its original credentials. When you rotate a
key on the same record, the broker uses the new key on the next request.

## Delete a service

The worker looks up each saved code when it starts an agent or hook.
If the service is missing, that process cannot start.

1. Remove the code from workflows, file hooks and Space schedules. Check
   pending connector retries that can still submit the old workflow.
2. Check queued and running jobs for the code in both the session settings
   and the run's hook services. Wait for those runs and their final hooks
   to finish, or cancel the runs and wait for cleanup.
3. Check idle sessions you plan to resume. They keep their original selection
   even after a workflow edit. Start a new session without the service if
   you need to continue the work after deletion.

Deleting the record revokes its broker tokens. Recreating the code assigns
a new UUID and requires new tokens.

## Upgrading from a configuration-backed catalog

If the current API supports service settings, register missing TOML services
in the database before upgrading. Keep their codes. For databases before
migration 43, follow the [separate migration sequence](https://github.com/orpheus-agents/orpheus/blob/v0.26.0/docs/services.md#databases-before-migration-43)
to migrate first and register services through the updated API.

In both cases, remove the old `[services.*]` sections before starting the
new API and workers. Verify the codes before starting workers. See the
[Orpheus upgrade guide](https://github.com/orpheus-agents/orpheus/blob/v0.26.0/docs/services.md#upgrading).
