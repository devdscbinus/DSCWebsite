---
# PRESET: duplicate this entry in the CMS for a new competition, rename it (the file
# name is the slug), fill in every TODO, then switch draft off. Turn on Results after
# the final.
title: TODO competition title
date: 2026-01-01T09:00:00+07:00 # TODO: start, in WIB
endDate: 2026-01-02T17:00:00+07:00 # TODO: end, in WIB
type: competition
summary: TODO one or two sentences for cards and search results.
modules:
  - type: hero
    variant: gradient
    buttons:
      - label: Register your team
        url: '#register'
  - type: announcement
    hidden: true
    text: TODO
    tone: info
  - type: registration
    formUrl: https://forms.gle/TODO
    deadline: 2026-01-01T23:59:00+07:00 # TODO: deadline, in WIB
    feeText: TODO
    buttonLabel: Register your team
  - type: countdown
    target: deadline
  - type: overview
    body: TODO the challenge.
  - type: timeline
    stages:
      - name: Registration
        date: 2026-01-01 # TODO
      - name: TODO
        date: 2026-01-01 # TODO
  - type: prizes
    prizes:
      - rank: 1st
        reward: TODO
  - type: rules
    body: TODO team size, eligibility, judging.
  - type: faq
    items:
      - question: TODO
        answer: TODO
  - type: contact
    people:
      - name: TODO
        role: TODO
  - type: results
    hidden: true
    winners:
      - rank: 1st
        team: TODO
draft: true
---

TODO: optional longer description (Markdown). Delete this line if the modules say enough.
