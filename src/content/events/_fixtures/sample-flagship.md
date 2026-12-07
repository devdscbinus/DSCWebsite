---
# FIXTURE (fictional): flagship layout with a theme and every module type on.
title: Sample Flagship Summit
date: 2030-03-20T09:00:00+07:00
endDate: 2030-03-21T17:00:00+07:00
venue: Sample Hall
campus: Alam Sutera
type: competition
department: education-and-development
partners:
  - Sample Partner
cover: ../../../assets/brand/dsc-mascot-dabby-hologram.png
coverAlt: Dabby, the club mascot, as a cyan hologram
summary: A fictional flagship event that turns on every module, for testing the event template.
seoDescription: Fictional flagship fixture with every event module turned on.
layout: flagship
theme:
  accent: dabby-orange
  heroVariant: gradient
  pattern: grid
  fonts: mono-display
modules:
  - type: hero
    variant: gradient
    heading: Sample Flagship Summit
    subheading: Every module, one page.
    buttons:
      - label: Register
        url: '#register'
  - type: announcement
    text: Registration closes soon.
    tone: warning
  - type: registration
    formUrl: https://forms.gle/sample-fixture
    deadline: 2030-03-01T23:59:00+07:00
    quota: 100
    feeText: Free
  - type: countdown
    target: deadline
  - type: overview
    body: A **fictional** overview paragraph.
  - type: highlights
    items:
      - title: Learn
        text: Hands-on sessions.
      - title: Build
        text: A team project.
  - type: audience
    text: Students who want to try data science.
    requirements:
      - Active BINUS student
  - type: agenda
    items:
      - day: Day 1
        time: '09:00'
        title: Opening
        location: Sample Hall
      - day: Day 2
        time: '13:00'
        title: Final pitch
  - type: speakers
    people:
      - name: Sample Speaker
        title: Data Scientist
        organization: Example Corp
        photo: ../../../assets/brand/dsc-mascot-dabby-hologram.png
        photoAlt: Placeholder portrait (the club mascot)
  - type: partners
    partners:
      - name: Sample Partner
        logo: ../../../assets/brand/dsc-logo-dark.png
        logoAlt: Sample Partner logo (placeholder)
        url: https://example.com
        tier: Gold
  - type: venue
    room: Sample Hall
    address: 1 Example Street
    mapUrl: https://example.com/map
  - type: timeline
    stages:
      - name: Registration
        date: 2030-02-01
      - name: Final
        date: 2030-03-21
  - type: prizes
    prizes:
      - rank: '1st'
        reward: Sample trophy
  - type: rules
    body: Teams of up to three.
  - type: results
    hidden: true
    winners:
      - rank: '1st'
        team: Sample Team
        members:
          - Sample Member
  - type: stats
    hidden: true
    stats:
      - value: '100'
        label: participants
  - type: gallery
    layout: grid
    images:
      - file: ../../../assets/brand/dsc-mascot-dabby-hologram.png
        alt: The club mascot, placeholder gallery image
        caption: Placeholder
  - type: video
    url: https://example.com/video
    title: Sample video
  - type: materials
    hidden: true
    items:
      - label: Slides
        url: https://example.com/slides
        kind: slides
  - type: testimonials
    hidden: true
    quotes:
      - name: Sample Participant
        quote: A fictional quote for testing.
  - type: committee
    people:
      - person: sample-person
        role: Project Officer
      - name: Sample Volunteer
        role: Volunteer
  - type: faq
    items:
      - question: Is it free?
        answer: Yes, this fictional event is free.
  - type: contact
    people:
      - name: Sample Contact
        role: Public Relation
        instagram: dsclub.binus
      - name: Sample Fallback
        role: Competition
        email: sample-fallback@example.com
  - type: social-embed
    url: https://www.instagram.com/p/sample/
  - type: related
    events:
      - sample-workshop-closed
  - type: showpiece
    component: SampleShowpiece
    props:
      - key: mode
        value: demo
  - type: custom
    heading: Custom section
    body: Free-form text.
    alignment: center
draft: false
---

FIXTURE: body text of a fictional flagship event.
