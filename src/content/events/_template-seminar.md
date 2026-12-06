---
# PRESET: duplicate this entry in the CMS for a new seminar, rename it (the file name
# is the slug), fill in every TODO, then switch draft off. Turn on the recap modules
# (Materials, Gallery, Recap stats) after the event.
title: TODO seminar title
date: 2026-01-01T19:00:00+07:00 # TODO: start, in WIB
venue: TODO
campus: Alam Sutera # TODO: Alam Sutera or Kemanggisan
type: seminar
summary: TODO one or two sentences for cards and search results.
modules:
  - type: hero
    variant: gradient
    buttons:
      - label: Register
        url: '#register'
  - type: registration
    formUrl: https://forms.gle/TODO
    deadline: 2026-01-01T23:59:00+07:00 # TODO: deadline, in WIB
    buttonLabel: Register
  - type: overview
    body: TODO the topic and why it matters.
  - type: speakers
    people:
      - name: TODO
        title: TODO
        organization: TODO
  - type: agenda
    items:
      - time: '19:00'
        title: TODO
  - type: venue
    address: TODO
  - type: stats
    hidden: true
    stats:
      - value: TODO
        label: participants
draft: true
---

TODO: optional longer description (Markdown). Delete this line if the modules say enough.
