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
as a complete parsed inventory. The supplied REW text exports below confirm
the numbered names and the excluded far-field name.

## Availability and extraction

| Data | Evidence and status |
| --- | --- |
| SPL / frequency response | REW text exports supplied for all 41 named measurements. Frequency in Hz, SPL in dB and phase in degrees are present. |
| Impulse response | REW documents IR text and WAV export. Availability in each source measurement remains unverified. |
| Clarity C50/C80/D50 | Not validated. Check REW results or calculate from suitable validated IR with documented windows. |
| Decay / RT | REW documents RT60 text export. Confirm available T20/T30/EDT values and decay quality in each measurement. |
| Calibration and levels | Headers include target level and signal peak levels. These do not establish equal acoustic playback levels across sessions. |
| Names and session metadata | Candidate names and file identities recorded above. Other metadata unvalidated. |

No maintained standalone parser with demonstrated support for these files was
verified in the initial search. Prefer REW's own exports over an unverified
binary decoder. REW documents exporting measured data for all loaded
measurements as text, and individual impulse and RT60 data exports.
See [REW File Menu](https://www.roomeqwizard.com/help/help/html/file.html).
The [REW API documentation](https://www.roomeqwizard.com/help/help/html/api.html)
also describes measurement summaries, but no API extraction was tested.

## REW export validation

The supplied files are in `source-data/rew/exports/`, grouped by session.
Their headers identify REW V5.31.3, no smoothing, a 0.36621094 Hz frequency
step and a 75 dB target level. The exports contain frequency, SPL and phase.
The headers describe an acoustic timing reference. Phase is retained as
exported and should not be assumed sufficient for predicting combined speakers.

Run `.\processing\Test-RewExports.ps1` from the repository root in PowerShell.
The check reads every data row, checks finite numeric values, increasing
frequency, nonconstant phase, header names and no smoothing. It also checks
the expected name set. All 41 files have 54,477 rows, from 50.170898 to
19999.877930 Hz. Equal endpoints and row counts do not prove every frequency
sample is identical across files. Check the complete grids before processing.

Sample values read independently from the first data lines

| Measurement | Hz | SPL dB | Phase degrees |
| --- | ---: | ---: | ---: |
| 1 L Jan 3 | 50.170898 | 73.088 | -117.4281 |
| L 1 Dec 26 | 50.170898 | 54.314 | -81.8987 |

The headers and sample values match the REW text exports. These exports are
the recommended extraction input for frequency response. Preserve them and
their provenance. No binary numeric decoder or independent graph comparison
has been validated. Check REW graphs if independent confirmation is needed.
The far-field export is retained for provenance and excluded from spatial data.

IR, clarity and decay results still require separate exports and validation
before use. Physical location mapping needs user confirmation. Avoid absolute
loudness claims across sessions.
