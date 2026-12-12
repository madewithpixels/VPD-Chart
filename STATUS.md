# Status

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
