---
# PRESET: duplicate this entry in the CMS for a new workshop, rename it (the file name
# is the slug), fill in every TODO, then switch draft off. Delete modules you don't need;
# turn on Materials and Gallery after the event.
title: TODO workshop title
date: 2026-01-01T13:00:00+07:00 # TODO: start, in WIB
endDate: 2026-01-01T16:00:00+07:00 # TODO: end, in WIB (or delete)
venue: TODO
campus: Kemanggisan # TODO: Alam Sutera or Kemanggisan
type: workshop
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
    feeText: TODO
    buttonLabel: Register
  - type: countdown
    target: deadline
  - type: overview
    body: TODO what participants will learn and build.
  - type: audience
    text: TODO who should come.
    requirements:
      - TODO
  - type: agenda
    items:
      - time: '13:00'
        title: TODO
  - type: speakers
    people:
      - name: TODO
        title: TODO
        organization: TODO
  - type: venue
    room: TODO
    address: TODO
  - type: materials
    hidden: true
    items:
      - label: TODO slides
        url: https://example.com/TODO
        kind: slides
  - type: faq
    items:
      - question: TODO
        answer: TODO
draft: true
---

TODO: optional longer description (Markdown). Delete this line if the modules say enough.
