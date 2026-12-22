# Sandbox templates

Open **Settings → Templates** to manage the Orpheus catalog. Each record has an
AgentBox alias, optional tag, description and active state. New records are active
by default. Registration checks that the alias and tag exist in the configured
AgentBox project; a blank tag requires its `default` tag without pinning a build.
Names accept both a short alias and `team/alias`. The API normalizes their case.

The list defaults to active records and shows each name with its optional `:tag`,
description and read-only activity status. Activity and name-substring filters run
on the server; the search applies while you type. Page size and Back/Next sit below the list. Back/Next navigate cursor
pages; the URL stores the filters, page size,
cursor and page counter. The counter counts navigation steps rather than a fixed
page offset. An invalid cursor offers an explicit return to the first page.

Open a row to edit its description or activity, or delete it. Disabling and deleting
a record require confirmation; enabling it takes effect immediately.
Deletion removes only the Orpheus catalog record. Back to templates returns to
the last list address in the current application session, just as session cards
do. Reloading a card resets that remembered address to the default list.

SAML users and local anonymous users can manage records. Browser writes use the
same-origin cookie session and CSRF header; configure `ORPHEUS_PUBLIC_URL` to the
exact browser origin. No API key is stored in the browser.

New sessions require an exact active name from the database catalog. Disabling or
deleting a record blocks new sessions with that name. Already accepted sessions,
including queued work and continuation, keep their stored configuration.
Catalog changes take effect without restarting API or worker. Templates are no
longer registered in TOML.
