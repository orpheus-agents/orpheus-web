# Services

Open **Settings → Services** to search database records by name or code.
Use **Add service** to register an endpoint. Workflows select a service by its
code, which stays fixed after creation.

Map each public ENV name to the endpoint, its host or a literal. For a secret,
enter a field name, the ENV name expected by the client and the value. In direct
mode the process receives the original credentials. In broker mode choose Bearer,
a custom HTTP header or Basic. The process receives the broker address and a
token. Basic uses the username and password fields.

Saved secrets never appear in the form. Select **Replace** next to one field
to rotate it independently. Check the destination before saving changes to the
endpoint, delivery or mappings. A saved key can be sent to a new destination or
passed directly to a process. Limit access to trusted administrators.

Session and run details link each code to the service recorded when the selection
was saved. A code without a link has no surviving database reference. Recreating
a code does not reconnect old records. A running process keeps its environment.

The list excludes services defined only in TOML. A database record takes
precedence at launch. Deleting it can reactivate a TOML definition with the same
code. Check workflows and scheduled tasks before deleting a service.
