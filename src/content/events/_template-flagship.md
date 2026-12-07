---
# PRESET: duplicate this entry in the CMS for a flagship event (EXPO, DSCO, LDKCP),
# rename it (the file name is the slug), fill in every TODO, then switch draft off.
# The theme only changes decoration (accent glows, pattern, display font); text stays
# the same colors. Recap modules (Results, Recap stats, Testimonials, Materials) start
# hidden. A developer can add a showpiece or a per-slug page (docs/CONTENT-MODEL.md).
title: TODO flagship title
date: 2026-01-01T09:00:00+07:00 # TODO: start, in WIB
endDate: 2026-01-02T17:00:00+07:00 # TODO: end, in WIB
venue: TODO
campus: Alam Sutera # TODO: Alam Sutera or Kemanggisan
type: expo # TODO: pick the type
summary: TODO one or two sentences for cards and search results.
layout: flagship
theme:
  accent: neon-cyan
  heroVariant: gradient
  pattern: grid
  fonts: default
modules:
  - type: hero
    variant: gradient
    buttons:
      - label: Register
        url: '#register'
  - type: announcement
    hidden: true
    text: TODO
    tone: info
  - type: registration
    formUrl: https://forms.gle/TODO
    deadline: 2026-01-01T23:59:00+07:00 # TODO: deadline, in WIB
    buttonLabel: Register
  - type: countdown
    target: start
  - type: overview
    body: TODO what it is.
  - type: highlights
    items:
      - title: TODO
        text: TODO
  - type: agenda
    items:
      - day: Day 1
        time: '09:00'
        title: TODO
  - type: speakers
    people:
      - name: TODO
  - type: partners
    partners:
      - name: TODO
  - type: venue
    address: TODO
  - type: faq
    items:
      - question: TODO
        answer: TODO
  - type: committee
    people:
      - name: TODO # only with the person's consent
        role: TODO
  - type: contact
    people:
      - name: TODO
  - type: results
    hidden: true
    winners:
      - rank: 1st
        team: TODO
  - type: stats
    hidden: true
    stats:
      - value: TODO
        label: TODO
  - type: testimonials
    hidden: true
    quotes:
      - name: TODO
        quote: TODO
  - type: materials
    hidden: true
    items:
      - label: TODO
        url: https://example.com/TODO
draft: true
---

TODO: optional longer description (Markdown). Delete this line if the modules say enough.
