# Retained REW source and export audit

## Retained source files

The active comparison uses the January 3 Old session and the December 29 New
retake. A prior New session was intentionally discarded and is not retained or
used as analysis evidence.

| Session / role | File | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| Old speakers | `old-speakers-2026-01-03.mdat` | 12805363 | `9DCCF82DD216083FFE365CFB4DDA7D494DDD1ACB4365501BF147641043A72447` |
| New speakers, raw | `sanctuary-2026-12-29-raw.mdat` | 44755073 | `3F13EE218C70A19D2705B60D18FEDB6ADEBEC5E9EF06D53CA07C144FDCC2DE04` |
| New speakers, L+R source | `sanctuary-2026-12-29-lr.mdat` | 7898535 | `1A61D2E397E99A1DF132D6F2A013CEA7CBFA902750DC6BC143A968E81B6753DB` |
| New center session, excluded | `sanctuary-2026-12-29-center.mdat` | 1927873 | `4F3400F0B193536F3E18E736E381BA374627AF07ED49F018907A9B7AFF6F87DB` |

Run `.\processing\Inventory-Mdat.ps1` in PowerShell to check the retained MDAT
headers, sizes, hashes, and candidate measurement-name strings. This is a
name inventory, not a Java serialization parser or proof that all MDAT
measurement payloads have been decoded.

## Active measurement inventory

The processed set contains 50 numbered measurements:

- January 3 Old: ten Left and ten Right.
- December 29 New: ten Left, ten Right, and ten directly measured L+R.

The center session, REW vector averages, and other non-spatial records are not
included in the processed dataset. The left/right numbered positions are
retained as separate traces. Numbers alone do not prove physical matching
between sessions; the project owner has confirmed that numbered points 1–10
are the same physical locations across the Old and New sessions.

The SPL and RT60 export validators check the expected retained names and
formats. Run them from the repository root:

    .\processing\Test-RewExports.ps1
    .\processing\Test-RewRt60Exports.ps1

The retained REW V5.31.3 SPL exports contain frequency, SPL, and phase columns
with no smoothing. The RT60 exports contain REW-derived decay and clarity
metrics. The pipeline preserves those exported values and does not decode
MDAT numeric samples or recalculate REW acoustic metrics.

## Processing and validation limits

`.\processing\Build-RewData.ps1` creates the checked-in JSON and CSV datasets
from the retained text exports. The build verifies measurement names, finite
numeric data, matching frequency grids, RT row formats, and source hashes.
`.\tests\Test-ProcessedData.ps1` independently checks every SPL and phase
sample, RT metric rows, normalization references, and CSV row counts.

The REW exports support the extracted values, but do not independently verify
REW's calculations, acoustic conditions, or all binary MDAT contents. Playback
and calibration levels may differ between sessions, so normalized comparisons
describe relative frequency-response shape and do not establish absolute
loudness. Paired location comparisons rely on the project owner's confirmation
that numbered points 1–10 represent the same physical locations in both
sessions.
