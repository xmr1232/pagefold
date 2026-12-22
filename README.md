# pagefold

**Merge, split, rotate and trim PDFs — offline, in your browser. No uploads, no accounts, no limits.**

Pagefold is a single-page, zero-install PDF toolbox. Open `index.html` in any modern browser and it works — even with your Wi-Fi turned off. Your files are processed locally with [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT) and never leave your device.

![Pagefold screenshot](docs/screenshot.png)

## Why

- **Adobe Acrobat Pro** charges ~$19.99/month ($240/year) for merge/split tools.
- **iLovePDF / Smallpdf** ($4–15/month) upload your documents to their servers, cap file sizes and daily tasks, and require an account for anything beyond a few operations.

Contracts, tax returns and medical records should not pass through anyone's server just to rotate a page. Pagefold does the same core jobs offline, for free, with no limits.

## Features

| | Pagefold | Acrobat Pro | iLovePDF free |
|---|---|---|---|
| Price | Free (MIT) | $19.99+/mo | Limited, $4+/mo for real use |
| Files sent to a server | **Never** | No (desktop) | **Yes** |
| Offline capable | **Yes** | Yes | No |
| File size / task limits | **None** | None | Size caps, daily caps |
| Install required | **None** — one HTML file | Full installer | Browser only |
| Account required | **No** | Yes | For many tools |

- **Merge** any number of PDFs in a drag-free order you control (move up/down).
- **Extract pages** — copy ranges like `1-3, 5, 8-` into a new PDF.
- **Delete pages** — trim out pages you don't need.
- **Rotate pages** — 90°/180°/270°, all pages or a range.
- Password-protected and invalid files are detected and flagged instead of failing silently.
- Works from a plain double-click on `index.html` (no server, no build step).

**Improvement over the paid tools' free tiers:** no daily task counters, no upload round-trips, no file-size ceilings — and the page-range syntax (`1-3, 5, 8-`) is accepted everywhere with clamping and friendly errors.

## Quick start

1. Download or clone this repository.
2. Double-click `index.html` (Chrome, Edge, Firefox — recent versions).
3. Drop PDFs in, pick an operation, the result downloads immediately.

That's it. There is nothing to install, build or configure. To use it from anywhere, save the folder to a USB stick or pin it in your browser.

## Tests

The range parser, filename and formatting logic is covered by dependency-free automated tests that run on Windows Script Host (no install needed):

```cmd
cscript //nologo tests\run.js
```

```
30 passed, 0 failed
```

## Scope and honest limitations

- No thumbnails/preview of page contents (page lists are text-based).
- No OCR, compression, editing of text inside pages, or form filling — page-level operations only.
- Password-protected files are detected but not unlocked; remove protection with the owner's consent first.
- Modern browsers only (uses `async/await`, `Blob`, drag-and-drop).

## License

MIT — see [LICENSE](LICENSE). Bundled dependency: [pdf-lib](https://github.com/Hopding/pdf-lib) v1.17.1 (MIT), vendored in `vendor/` so the app works offline.
