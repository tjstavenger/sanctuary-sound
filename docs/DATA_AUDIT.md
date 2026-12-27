# Milestone 0 data audit

## Source inventory

Both original files were read without modification. The inventory script reports
SHA-256 hashes and candidate name strings from the files.

| Session | File | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| Old, 2026-01-03 | old-speakers-2026-01-03.mdat | 12805363 | 9DCCF82DD216083FFE365CFB4DDA7D494DDD1ACB4365501BF147641043A72447 |
| New, 2026-12-26 | new-speakers-2026-12-26.mdat | 31330518 | FACD2CC7BB2C9B260AC40DBED33314120116E99A901A3B28618C3BDB6D7A23CB |

Run from PowerShell at the repository root:

    .\processing\Inventory-Mdat.ps1

## Structure and names

Both files begin with AC ED 00 05 followed by the string
`REW Measurement Data File V2`. This is consistent with Java object
serialization. Readable field names include `splValues`, `splCalOffset` and
`splOffset`. Their presence does not establish units, values or semantics.
The script searches for length-prefixed ASCII candidate strings matching the
expected names. It does not deserialize objects or establish their ownership.

The following table lists every numbered candidate found. Numbers are naming
identifiers and do not imply mirrored positions or confirmed physical mapping.

| Old left | Old right | New left | New right |
| --- | --- | --- | --- |
| 1 L Jan 3 | 1 R Jan 3 | L 1 Dec 26 | R 1 Dec 26 |
| 2 L Jan 3 | 2 R Jan 3 | L 2 Dec 26 | R 2 Dec 26 |
| 3 L Jan 3 | 3 R Jan 3 | L 3 Dec 26 | R 3 Dec 26 |
| 4 L Jan 3 | 4 R Jan 3 | L 4 Dec 26 | R 4 Dec 26 |
| 5 L Jan 3 | 5 R Jan 3 | L 5 Dec 26 | R 5 Dec 26 |
| 6 L Jan 3 | 6 R Jan 3 | L 6 Dec 26 | R 6 Dec 26 |
| 7 L Jan 3 | 7 R Jan 3 | L 7 Dec 26 | R 7 Dec 26 |
| 8 L Jan 3 | 8 R Jan 3 | L 8 Dec 26 | R 8 Dec 26 |
| 9 L Jan 3 | 9 R Jan 3 | L 9 Dec 26 | R 9 Dec 26 |
| 10 L Jan 3 | 10 R Jan 3 | L 10 Dec 26 | R 10 Dec 26 |

`R Far Field Dec 26` was also found and must be excluded from spatial
comparisons. This inventory intentionally does not enumerate averages or other
objects. Confirm the measurement list in REW before treating these candidates
as a complete parsed inventory.

## Availability and extraction

| Data | Evidence and status |
| --- | --- |
| SPL / frequency response | Field names observed. Numeric arrays, axes and units unvalidated. REW documents measured text export. |
| Impulse response | REW documents IR text and WAV export. Availability in each source measurement remains unverified. |
| Clarity C50/C80/D50 | Not validated. Check REW results or calculate from suitable validated IR with documented windows. |
| Decay / RT | REW documents RT60 text export. Confirm available T20/T30/EDT values and decay quality in each measurement. |
| Calibration and levels | A calibration-offset field name is visible. No evidence yet resolves cross-session playback level. |
| Names and session metadata | Candidate names and file identities recorded above. Other metadata unvalidated. |

No maintained standalone parser with demonstrated support for these files was
verified in the initial search. Prefer REW's own exports over an unverified
binary decoder. REW documents exporting measured data for all loaded
measurements as text, and individual impulse and RT60 data exports.
See [REW File Menu](https://www.roomeqwizard.com/help/help/html/file.html).
The [REW API documentation](https://www.roomeqwizard.com/help/help/html/api.html)
also describes measurement summaries, but no API extraction was tested.

## Validation gate

No numeric extraction has been cross-checked against REW yet. Open a source
file in REW without saving over it, confirm names, and export one numbered
measurement's frequency response using documented settings. Record REW version,
units, frequency range, smoothing and export settings. Compare several exported
points to the REW graph using the same settings. Check IR and RT exports
separately where available. Keep a reference export and record discrepancies
before selecting a processing pipeline. Request physical location confirmation
before assigning coordinates. Avoid absolute loudness claims across sessions.
