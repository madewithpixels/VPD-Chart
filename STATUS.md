# Status

## 25 December 2026 — Claude (project thread): stage guide
- **Changed (R-003, Michael in chat):** a table below the chart gives temperature (lights on and off), humidity and the reason for six stages, germination to drying and curing. Reference only; the calculator and its three stage buttons are unchanged.
- **Checked how:** `node --test` 5 pass; phone-width headless browser (verified local). Not live until merged to `main`.
- **Needs Michael:** say yes to publishing, then try it on your phone.

## 12 December 2026 — Claude (chat session): humidity to one decimal place; pushed
- **Changed (R-001, Michael in chat):** humidity steps in 0.1% and can be typed, like the temperatures. Michael asked for this to be committed and pushed, so the temperature changes below are pushed too.
- **Checked how:** `node --test` 5 pass; phone-width headless browser (verified local).
- **Needs Michael:** try it on your phone.

## 12 December 2026 — Claude (chat session): temperatures to one decimal place
- **Changed (R-001, Michael in chat):** room and leaf temperature step in 0.1 °C and can be typed. Leaf temperature is now a reading in °C, not a difference from the room. The chart keeps the current gap. Old saved settings are converted.
- **Checked how:** `node --test` 5 pass; phone-width headless browser: typing, + button, tapping a square, reload, old settings, no errors (verified local). Not live until pushed.
- **Needs Michael:** push, then try it on your phone.

## 12 December 2026 — Claude (chat session): live
- **Changed (R-001):** created the Cloudflare Worker `vpd-chart`, connected to this repo. A push to `main` now publishes the site.
- **Outputs:** https://vpd-chart.madewithpixels.workers.dev
- **Checked how:** Cloudflare build ac150785 succeeded; the address loaded the calculator and chart in Chrome on the Mac, and an outside fetch got no sign-in page (verified live). Not checked on a phone.
- **Access:** with Michael's yes, Cloudflare's GitHub app now includes this repo (it has read and write access).
- **Still open:** R-002. The `/vpd` page in boss is still there.
- **Needs Michael:** try it on your phone (R-001).

## 12 December 2026 — Claude (chat session): standalone site
- **Changed (R-001):** moved the calculator and chart from boss into plain files here.
- **Checked how:** `node --test` and a phone-width headless browser (verified local).
- **Still open:** R-002. The `/vpd` page in boss is still there.
