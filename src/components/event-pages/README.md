# Per-slug event page overrides

A flagship event that needs more than the template and its theme gets its own page here:
`<slug>.astro` (the event's file name). `/events/<slug>` then renders it instead of the
module template, with the same props: `event` (the entry) and `site`. Keep the shared
shell (`PageShell`, `Hero`, the module components) and the design tokens; only reach for
this when a showpiece module isn't enough (docs/DECISIONS.md D13).
