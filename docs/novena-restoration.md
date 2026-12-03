# MT-NOVENA-01 implementation and source map

The restored review application now lives under `private/review/`. From the repository root, use `python private/review/build.py` to rebuild it, then `python -m http.server 8080 --bind 127.0.0.1 --directory private/review`. At the loopback origin, `/#novena/mary-undoer-of-knots` opens the history, `/#novena/mary-undoer-of-knots/9` opens continuous reading and `/#novena/mary-undoer-of-knots/9/step/1` opens Prayer Mode. Keep the generated review build private.

## Original PDF

The supplied PDF matches the existing resource byte for byte. All 186 archived text blocks match the extraction after normalizing whitespace and standalone page numbers. On page 8, the linear extraction displaced the small-font intention marker from its parentheses. The rendered page confirms the inline arrangement retained in the archive.

| PDF page | Archive blocks | Destination |
| --- | --- | --- |
| 1 | b001–b005 and embedded image | Cover origin and introduction |
| 2 | b006–b014 | Introduction continued and history |
| 3 | b015–b021 | History |
| 4 | b022–b030 | History |
| 5 | b031–b041 | History |
| 6 | b042–b048 | History and testimonies |
| 7 | b049–b061 | History and introductory prayers |
| 8 | b062–b086 | First and second introductory prayers |
| 9 | b087–b104 | Second and third introductory prayers |
| 10 | b105–b127 | Fourth introductory prayer, bibliography and original eight instructions |
| 11 | b128–b130 | Important note, private intention and feast |
| 12 | b131–b146 | Original daily material in the book reader |
| 13 | b147–b160 | Original daily material in the book reader |
| 14 | b161–b174 | Original daily material in the book reader |
| 15 | b175–b186 | Original daily material and preparer attribution |

The expandable cover is the exact embedded JPEG from PDF page 1. The hero uses the existing artwork crop. The searchable cover transcription is provisional. Brackets mark uncertain spans, especially the concluding left-column lines and the right-column attribution. Review the entire image transcription with the owner.

## Expanded DOCX

The source contains no embedded media. The reader was compared directly against its nonblank paragraphs, including headings, meditations, reflections, checkpoints and attribution.

| Guided day | DOCX paragraph indices, zero-based |
| --- | --- |
| 1 | 0–42 |
| 2 | 48–91 |
| 3 | 97–139 |
| 4 | 145–187 |
| 5 | 195–237 |
| 6 | 242–284 |
| 7 | 290–333 |
| 8 | 339–381 |
| 9 | 387–432 |
| Preparer attribution | 435 |

The original PDF directs meditation after the third repetition. The guided sequence follows the owner’s latest order, with supplication after the second Mystery and meditation after the fourth. The opening and closing Sign of the Cross use the owner-specified wording. The act-of-contrition direction comes from the PDF. Day 2 preserves its source variation in the remaining-Rosary instruction. Day 9 preserves its full distinct closing section. English interface directions are visually separate from source text. The supplied material did not include approved full Tigrinya Rosary texts, Mystery descriptions or Mystery artwork.

## Migration and verification

The catalogue went from eight entries to four: one Novena, one book and two resources. Category definitions are unchanged. The four introductory prayers have specific nested links and remain reachable from old prayer links and saved IDs. Completion uses the original storage ID. The old editable DOCX remains available in the private backup, while the existing DOCX resource route serves the expanded source.

The static build, automated content comparison, JavaScript syntax and Chrome Playwright checks passed. Browser coverage included nested search, legacy URLs and saved IDs, all nine continuous days, all guided steps, progress after reload, both resource downloads, dark mode and font size. History, preparation and the readers fit at 320, 360, 390, 768, 1024 and 1440 CSS pixels. Native mobile browsers, screen readers and Cloudflare hosting remain unverified.

The source copies, baseline ZIP, validation scripts, page mapping and screenshots are in the ignored `private/mt-novena-01/` directory. SHA-256 values:

- Original PDF: `b86b9b0196eef3bf2021d90572136840625dc5d3930a9947babddc29c8ca396e`
- Revised DOCX: `540d5d3c01b8db134c60616605a272b48e206c2778a9484d797844a4e44c1825`
- Recovery ZIP: `5a1a4911bd2d38833f82e8747267c2f35fb21bc644a6bf841ec9d6757da87374`
