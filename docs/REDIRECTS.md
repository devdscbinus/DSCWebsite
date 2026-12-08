# Old-URL redirect map

For the BINUS student-activity admins: please send a permanent redirect (HTTP 301) from each old address to the new one. This keeps search rankings and bookmarks. One row is one redirect.

- **Old base:** `https://student-activity.binus.ac.id/datascienceclub`. Old paths below start after it. Paths may arrive with or without a trailing slash.
- **New base:** `https://dscbinus.com` is a placeholder until the club domain exists (see [PLAN.md](PLAN.md)); until then the site lives on a `workers.dev` address. Replace the base once the domain is live (#24); the paths stay the same.
- A path not listed here should go to the new home page `/`.
- Every event row is generated from the `oldPath` field of the event files in `src/content/events/`; keep this file in step when an event is added (`tests/unit/redirects.test.ts` checks it).
- Source of the old URLs: the old site's post list, gallery index (all three pages), People page and menus, read Dec 2026.

### (a) Articles

| Old path | New path |
| --- | --- |
| `/2026/12/01/rumpun-day-of-penalaran-2026/` | `/events/rumpun-day-of-penalaran-2026/` |
| `/2026/12/01/data-science-club-olympiad-dsco-2026-participation/` | `/events/data-science-club-olympiad-dsco-2026-participation/` |
| `/2026/10/10/welcoming-party-dsc-2026-gen-5/` | `/events/welcoming-party-dsc-2026-gen-5/` |
| `/2026/10/10/satria-data-2026-participation/` | `/events/satria-data-2026-participation/` |
| `/2026/08/21/expo-dsc-2026/` | `/events/expo-dsc-2026/` |
| `/2026/06/19/ldkcp-2026-rise-to-lead-build-to-last/` | `/events/ldkcp-2026-rise-to-lead-build-to-last/` |
| `/2026/05/27/dsc-x-ureeka-workshop-2026-bridging-machine-learning-and-real-world-deployment/` | `/events/dsc-x-ureeka-workshop-2026-bridging-machine-learning-and-real-world-deployment/` |
| `/2026/05/03/outventure-dsc-2026-thrive-as-one/` | `/events/outventure-dsc-2026-thrive-as-one/` |
| `/2026/04/10/ldka-batch-2-strengthening-leadership-foundations-building-collaboration-and-growth/` | `/events/ldka-batch-2-strengthening-leadership-foundations-building-collaboration-and-growth/` |
| `/2026/03/10/dsc-journey-company-visit-to-blibli-headquarters-data-science-in-the-e-commerce-industry/` | `/events/dsc-journey-company-visit-to-blibli-headquarters-data-science-in-the-e-commerce-industry/` |
| `/2026/02/10/pkm-sharing-knowledge-creating-impact/` | `/events/pkm-sharing-knowledge-creating-impact/` |
| `/2026/01/26/ldka-igniting-leadership-foundations-building-character-vision-and-commitment/` | `/events/ldka-igniting-leadership-foundations-building-character-vision-and-commitment/` |
| `/2026/01/01/dsco2025/` | `/events/dsco2025/` |
| `/2025/11/11/seminar-2025/` | `/events/seminar-2025/` |
| `/2025/10/15/%f0%9f%8e%89-welcoming-party-data-science-club-gen-4-%f0%9f%8e%89/` | `/events/welcoming-party-data-science-club-gen-4/` |
| `/2025/10/02/dsc-expo-2025/` | `/events/dsc-expo-2025/` |
| `/2025/09/06/ldkcp-gen-3-rise-to-lead-build-to-last/` | `/events/ldkcp-gen-3-rise-to-lead-build-to-last/` |
| `/2025/07/04/outventure-2025-beyond-boundaries/` | `/events/outventure-2025-beyond-boundaries/` |
| `/2025/05/27/dsc-x-hactiv8-kuasai-ai-bersama-student-development-initiative/` | `/events/dsc-x-hactiv8-kuasai-ai-bersama-student-development-initiative/` |
| `/2025/05/10/waktu-dsc-berbuka-wdb/` | `/events/waktu-dsc-berbuka/` |
| `/2025/03/22/ldka-echoes-of-influence-crafting-impactful-communication-for-leaders/` | `/events/ldka-echoes-of-influence-crafting-impactful-communication-for-leaders/` |
| `/2025/03/22/company-visit-to-dkatalis-data-science-in-jago-apps-features/` | `/events/company-visit-to-dkatalis-data-science-in-jago-apps-features/` |
| `/2025/01/13/dsc-odyssey/` | `/events/dsc-odyssey/` |
| `/2024/12/19/pkm-data-science-club/` | `/events/pkm-data-science-club-2024/` |
| `/2024/10/21/seminar-unveiling-ai-magic-in-data-science-for-the-next-generation/` | `/events/seminar-unveiling-ai-magic-in-data-science-for-the-next-generation/` |
| `/2024/10/21/data-science-club-welcoming-party/` | `/events/data-science-club-welcoming-party-gen-3/` |
| `/2024/09/27/data-science-short-course/` | `/events/data-science-short-course-by-prof-jennifer-widom/` |
| `/2024/08/03/ldkcp-gen2/` | `/events/ldkcp-gen2/` |
| `/2024/06/25/dsc-cascade-navigating-the-social-data-seas/` | `/events/dsc-cascade-navigating-the-social-data-seas/` |
| `/2024/03/08/outventure2024/` | `/events/outventure-2024-beyond-boundaries/` |

### (b) Galleries

| Old path | New path |
| --- | --- |
| `/gallery/expo-dsc-2026/` | `/events/expo-dsc-2026/` |
| `/gallery/ldkcp-2026-rise-to-lead-build-to-last/` | `/events/ldkcp-2026-rise-to-lead-build-to-last/` |
| `/gallery/dsc-x-ureeka-workshop-2026-bridging-machine-learning-and-real-world-deployment/` | `/events/dsc-x-ureeka-workshop-2026-bridging-machine-learning-and-real-world-deployment/` |
| `/gallery/outventure-dsc-2026-thrive-as-one/` | `/events/outventure-dsc-2026-thrive-as-one/` |
| `/gallery/dsc-journey-company-visit-to-blibli-headquarters-data-science-in-the-e-commerce-industry/` | `/events/dsc-journey-company-visit-to-blibli-headquarters-data-science-in-the-e-commerce-industry/` |
| `/gallery/ldka-2025-igniting-leadership-foundations-building-character-vision-and-commitment/` | `/events/ldka-igniting-leadership-foundations-building-character-vision-and-commitment/` |
| `/gallery/dsco-the-great-data-heist-unmasking-the-hidden-truth/` | `/events/dsco2025/` |
| `/gallery/seminar-data-driven-careers-opportunities-in-the-age-of-ai/` | `/events/seminar-2025/` |
| `/gallery/welcoming-party-data-science-club-gen-3/` | `/events/welcoming-party-data-science-club-gen-4/` |
| `/gallery/dsc-expo-2025/` | `/events/dsc-expo-2025/` |
| `/gallery/ldkcp-gen-3-rise-to-lead-build-to-last/` | `/events/ldkcp-gen-3-rise-to-lead-build-to-last/` |
| `/gallery/outventure-2025-beyond-boundaries/` | `/events/outventure-2025-beyond-boundaries/` |
| `/gallery/waktu-dsc-berbuka/` | `/events/waktu-dsc-berbuka/` |
| `/gallery/dscj-dkatalis/` | `/events/company-visit-to-dkatalis-data-science-in-jago-apps-features/` |
| `/gallery/ldka-gen3/` | `/events/ldka-echoes-of-influence-crafting-impactful-communication-for-leaders/` |
| `/gallery/dsc-odyssey-empowering-data-scientist-in-the-deep-learning-realm/` | `/events/dsc-odyssey/` |
| `/gallery/pkm-data-science-club-2024/` | `/events/pkm-data-science-club-2024/` |
| `/gallery/seminar-unveiling-ai-magic/` | `/events/seminar-unveiling-ai-magic-in-data-science-for-the-next-generation/` |
| `/gallery/data-science-club-welcoming-party-gen-3/` | `/events/data-science-club-welcoming-party-gen-3/` |
| `/gallery/data-science-short-course-by-prof-jennifer-widom/` | `/events/data-science-short-course-by-prof-jennifer-widom/` |
| `/gallery/ldkcp-gen-2/` | `/events/ldkcp-gen2/` |
| `/gallery/outventure-2024-beyond-boundaries/` | `/events/outventure-2024-beyond-boundaries/` |
| `/gallery/dsc-cascade-navigating-the-social-data-seas/` | `/events/dsc-cascade-navigating-the-social-data-seas/` |

### (c) People

| Old path | New path |
| --- | --- |
| `/people/darren-ritz-junaidi/` | `/people/darren-ritz-junaidi/` |
| `/people/aullya-nadine-kuswandi/` | `/people/aullya-nadine-kuswandi/` |
| `/people/avellino-lateryan-dega/` | `/people/avellino-lateryan-dega/` |
| `/people/hans-richard-djojosantoso/` | `/people/hans-richard-djojosantoso/` |
| `/people/marcell-hermawan-kristianto/` | `/people/marcell-hermawan-kristianto/` |
| `/people/wilson-iskandar/` | `/people/wilson-iskandar/` |
| `/people/alif-akbar-hafiz/` | `/people/alif-akbar-hafiz/` |
| `/people/eugene-gabriella-setiawan/` | `/people/eugene-gabriella-setiawan/` |
| `/people/alverino-christopher-elvan-vallerio/` | `/people/alverino-christopher-elvan-vallerio/` |
| `/people/matthew-owen-gunawan/` | `/people/matthew-owen-gunawan/` |
| `/people/anang-tantowi/` | `/people/anang-tantowi/` |
| `/people/alexandro-theo/` | `/people/alexandro-theo/` |
| `/people/muhammad-hylmi-razzan/` | `/people/muhammad-hylmi-razzan/` |
| `/people/giovanni-yuvens-setiawan/` | `/people/giovanni-yuvens-setiawan/` |
| `/people/annabelle-frederica-suryana/` | `/people/annabelle-frederica-suryana/` |
| `/people/jocellyn-jonathan/` | `/people/jocellyn-jonathan/` |
| `/people/callista-gianna-then/` | `/people/callista-gianna-then/` |


Notes on the galleries:

- The old gallery `welcoming-party-data-science-club-gen-3` is mislabelled: its five photos are the same files as the Gen 4 welcoming party article (`/2025/10/15/…gen-4…`, uploaded October 2025), so it goes to the Gen 4 event. The real Gen 3 welcoming party gallery is `data-science-club-welcoming-party-gen-3` (photos from October 2024).
- Four events have no old gallery: Welcoming Party DSC 2026 – Gen 5, Satria Data 2026 Participation, LDKA Batch 2 and PKM: Sharing Knowledge, Creating Impact (their photos were in the article). The same goes for the three events added with this map (Rumpun Day of Penalaran 2026, DSC x Hactiv8, DSCO 2026 Participation).

Notes on people: every old page above has a Profile with the same slug. Profiles whose `indexable` setting is off carry `noindex`, so the redirect lands on a page that stays out of search. Profiles created after the migration (for example `orlando-diamond-prasetyo`) never had an old page and need no redirect.

### (d) Other pages

| Old path | New path | Note |
| --- | --- | --- |
| `/` | `/` | Home |
| `/about-us-3/` | `/about` | Current About Us page |
| `/about-us/`, `/about-us-2/` | `/about` | Older copies of About Us (`about-us-2` is empty) |
| `/vissionmission/` | `/about` | Vision and mission are on the About page |
| `/vision-mission-2/` | `/about` | Older copy |
| `/contact-us/` | `/contact` | Current Contact page |
| `/contact-us-2/` | `/contact` | Older copy; lists BINUS student services contacts, not DSC's |
| `/people/` | `/team` | Team index |
| `/gallery/`, `/gallery/?paged=2`, `/gallery/?paged=3` | `/events` | Gallery index; photos now sit on each event |
| `/events/`, `/events-2/` | `/events` | Placeholder pages ("will be updated soon") |
| `/category/dsc-program/` | `/events` | Category archive: DSC Program |
| `/category/edu/` | `/events` | Category archive: Education Program |
| `/category/compe/` | `/events` | Category archive: Join Competition |
| `/category/dscc/` | `/events` | Category archive: DSC Connect |
| `/category/dsc-times/` | `/articles` | Category archive: DSC TIMES |
| `/2024/08/17/dsc-times-february-edition/` | `/articles` | A post with a title and no text, so it has no event or article page |
| `/feed/`, `/gallery/feed/`, `/comments/feed/` | `/` | RSS feeds; the new site has none |
