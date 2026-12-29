# Red Prayer Book selected screens: grabber overlap confirm

- Pencil: `red-prayer-book-selected-screens.pen`
  - SHA-256 `4dafb7c8090a67b3de4ee11592345421156833c29aa366d49a5d702f522e24ef`
  - md5 `5b00df40d719339b40ac3a063d0536d6`
- Backup: `red-prayer-book-selected-screens.before-grabber-fix.pen`, md5 `930517023a30e8c844ce2376040cd271`
- Mode: read-only

**Verdict: PASS.** The grabber and Close no longer overlap on sel-09, sel-09b and sel-01d, in light and night.

| Screen | Grabber Hit | Close | Gap |
| --- | --- | --- | --- |
| sel-09 | `f-l1235` x 17 to 321 | `f-l1232` x 329 to 373 | 8 pt |
| sel-09 night | `f-n3223-night` x 17 to 321 | `f-n3220-night` x 329 to 373 | 8 pt |
| sel-09b | `f-l1308` x 17 to 321 | `f-l1305` x 329 to 373 | 8 pt |
| sel-09b night | `f-n3296-night` x 17 to 321 | `f-n3293-night` x 329 to 373 | 8 pt |
| sel-01d | `f-l380` x 17 to 321 | `f-l377` x 329 to 373 | 8 pt |
| sel-01d night | `f-n2368-night` x 17 to 321 | `f-n2365-night` x 329 to 373 | 8 pt |

Each grabber hit is 304 × 44. Close remains 44 × 44. Sheet Head, which holds Close, is now drawn after the grabber in Sheet Top on all six screens.

The visible grabber bar did not move. It stays centered at x = 195.

The only Pencil changes against the backup are the six grabber hits and the six Sheet Top child orders.

All 48 supplied previews match a fresh render. The rendered screens are pixel-identical to the previous leftovers render, because the change is only the invisible hit area.

The optional item from AUDIT-PHONE-UX-LEFTOVERS.md remains: the first Add on layout B, `f-l110`, is partly cut by the scroll edge.

Evidence: `grabber/images/grabber-clear-of-close.png`
