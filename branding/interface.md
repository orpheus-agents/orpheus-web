# Orpheus interface

How the web UI looks. The sessions screen in `interface/` follows these rules:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="interface/sessions-dark.png">
  <img src="interface/sessions-light.png" alt="Sessions screen" width="640">
</picture>

References: agentbox.ru and e2b.dev. Near-black and off-white, one accent, mono
captions, sharp corners, 1 px lines, dot matrices.

## Principles

- One accent. Everything else is ink, paper and greys; colour means state.
- Sharp. No rounded corners, except console windows.
- Lines, not shadows. Surfaces are separated by 1 px rules and `bg-raised`.
- Type does the styling: display face for titles, mono for data, system sans
  for reading.
- Both themes, always. Every screen is designed in light and dark; tokens
  switch, the layout does not.

## Type

Fonts are in `fonts/`; body text uses the system sans and loads nothing.

| Role | Face | Size | Notes |
|---|---|---|---|
| Page title | Martian Grotesk SemiExpanded ExtraBold | 40 px | tracking −0.035 em |
| Panel title | Martian Grotesk SemiExpanded Bold | 22 px | tracking −0.025 em |
| Navigation, buttons | Martian Mono Condensed | 12 px | uppercase, tracking 0.08 em; active item SemiBold |
| Table header | Martian Mono Condensed | 11 px | uppercase, `muted` |
| Data: ids, versions, times | Martian Mono Condensed | 13 px | |
| Code, commands, technical form inputs, tool output, front matter | JetBrains Mono | 12 px | content, not UI; loaded from npm (`@fontsource/jetbrains-mono`) |
| Names, descriptions | system sans | 13–14 px | |
| Body copy | system sans | 16 px | line height 1.6 |

## Layout

- Page gutter 32 px, content up to 1536 px, 8 px rhythm.
- Keep keyboard focus visible around sticky headers and footers. Test Tab and
  Shift+Tab at the sticky edge, including when a live status change wraps
  the header while a control already has focus.
- Header 56 px: logo 22 px tall, mono navigation, 1 px rule below. The active
  item has a 2 px accent underline. On the right: settings as icon menus
  (language, time zone, theme), then a 1 px divider, the account name in mono
  and the sign-out icon.
- Section menu: a section with subsections (Settings → Limits) adds a second
  header row, 44 px, left-aligned with the content and separated by a 1 px
  rule. Same mono navigation type; the active item is SemiBold `ink` with a
  2 px `ink` underline, so the accent stays on the top level. The row stays on
  detail screens of a subsection and scrolls sideways on narrow screens. No
  dropdowns from header items and no side columns.
- Page order: title → content, with a one-line description under the title
  only where the screen needs one. No captions or eyebrows above titles.
- A question mark beside the page title explains what the section contains
  and what to do there. Show it on lists and overviews, including the session
  view. Leave it off create and edit forms.
- Tables: header row, 44 px rows, 1 px rules, selected row on `bg-subtle`,
  no zebra stripes. On narrow screens secondary columns move under the name or
  step aside; the state column stays visible.
- Section help: a question mark after the last word of the title, also when the
  title wraps, centred on its lowercase letters.
- Lists: title with refresh (and the add button in Settings), then the filters,
  then the list. Selects and substring filters apply at once, an exact value on
  Enter or when the field is left; only a pair of dates has an Apply button.
  A filter that hides everything offers “Show all”; an empty list says when or
  how a record appears. Paging is shown only when there is another page.
- Filters: equal labelled fields in a row, two per row on narrow screens.
- A record that does not exist says so and links back to its list. It is not a
  connection problem: no “Reconnecting…” and no retry.
- Settings records: back link and refresh, title, then the form with a 352 px
  column for activity, deletion and read-only facts. A new record uses the same
  form width.
- Panels: `bg-raised` with a 1 px `line` border, 20 px padding.
- Detail cards: every fact is one labelled row. A set of names (services) is a
  row of plain text separated by commas, not a card per item. A name with more
  to say has a dotted underline and shows its description and details on hover,
  focus or tap. An empty set is a word in the row; the dithered empty state is
  for empty pages and lists. Harness and hook ENV names follow the same list
  style. Each list starts collapsed and shows its count in the summary.
- Buttons: 40 px tall, square. Primary is `ink` with `bg` text; secondary is
  a 1 px `ink` border.
- Forms: one panel, sections separated by 1 px rules, actions in the last row.
  A new record has “Add …” and Cancel; a stored one has Save, disabled until
  something changes, and Discard changes next to it. With unsaved edits the row
  sticks to the bottom of the window. Fixed fields sit on `bg-subtle` with
  `muted` text and say why they are fixed. An error is under its field, the field
  has a `danger` border, and a rejected form moves focus to the first one.
- Results: a toast at the bottom centre, above a pinned form row, on inverted
  `ink` with a square mark: `accent` for success, `danger` for failure. Success
  stays for 5 s, a failure for 12 s. The next outcome of the same operation
  replaces the previous one; the failure of another operation stays. Pointing at
  a toast keeps it.
- Confirmation: a modal with the record name in the title, the consequences and
  two buttons; Cancel has the focus. Deleting is `danger`, disabling is primary.
  Leaving a page with unsaved edits asks the same way.

## Components

- Give a tab panel a tab stop when its first meaningful content is read-only.
  Tab should reach that content after the active tab and its toolbar.
- Status: an 8 px square in the state colour before a mono label; `running` is
  SemiBold in `accent-ink`.
- Console: `term-bg`, radius 10 px, a 30 px title bar with a mono caption
  (`codex · sbx_2a71 · live`), no traffic lights. Prompts in `term-ok`,
  output in `term-fg`, paths in `term-dim`. A tool call shows its command as a
  `$` prompt line at once; the output is collapsed under an `OUTPUT · EXIT CODE`
  caption.
- Front matter: YAML at the top of a message sits in its own bordered block,
  keys in `accent-ink`, values in `ink`, smaller than the body.
- Matrix: 10 px squares on a 14 px pitch; `bg-subtle` empty, `line` idle,
  `accent` busy. For pools and activity at a glance, not for exact numbers.
- Bars: a stacked bar 8 px tall, square, on `bg-subtle`, segments without
  gaps in `ink`, `accent`, `muted` and `danger`. A share nested in a segment
  (cached input inside input) is the same colour hatched: 2 px stripes on a
  5 px pitch over `bg-raised`. A mono legend with markers follows the bar,
  hatched markers for nested shares; the numbers live in the legend, and no
  percentages are shown. A ranked list (namespaces) puts the name and value
  on one mono line above a full-width bar scaled to the largest row, without
  a legend; the breakdown is a tooltip.
- Quota window: the window name and the reset countdown on one line, then
  what is left as the number and as the bar fill (`ink`, `danger` under 10 %,
  `muted` when stale). Usage above 100 % is spelled out next to the number.
  The account's freshness is one marker with the observation time in the
  card corner, not a sentence. The count of available resets is the line
  right under it: `ink` when fresh, `muted` with the marker when stale,
  absent when unknown; zero is shown.
- Dither: Bayer fields for hero areas and empty states, as on agentbox.ru;
  ink or accent on `bg` at low density.

## Logo in the interface

- Header: `logo/orpheus-logo.svg` on dark, `orpheus-logo-light.svg` on light,
  22–24 px tall.
- Narrow screens: the mark alone, 24 px.
- Favicon and app icons: `web/`.
- The mark is never recoloured. The mono logo is for one-colour contexts, not
  for the app header.

## Don't

- No pill-shaped chips: tags are square, or plain text with a marker.
- No fake browser chrome with three dots.
- No monospace for body copy.
- No gradients in the UI; the mark is the only one.
- No third colour: errors use `danger`, everything else is ink, greys and the
  accent.
