# Olo Band · TEST only

The custom Band is a proposed device. It is separate from the [wristband shown in the patient guide](https://olomedical.com/wristband/). No custom Band has been built, powered, worn, cleared for manufacture or tested on a person in this work. Fabrication, purchasing, assembly and power remain on hold.

## Rebuilding the part library

Open CASCADE changes the timestamp and sequential product number in newly exported single-body STEP envelopes. That made a repeat export change every file even when the model stayed the same. It also invalidated downstream archive checks.

[The writer](stable_step.py) runs the real exporter into a temporary sibling directory. For the known 7.9 header it ignores exactly one timestamp and one duplicated, matching generated number during comparison. It preserves the previous bytes only when the remaining bytes match. Unknown labels, exporter version changes, dimensions and every other changed byte keep the new export. A failed export or missing file boundary leaves the last output intact. The comparison makes no geometric or manufacturing judgment.

[The integration diff](envelope-writer.patch) shows the two changes to the existing generator. Only those changes, the helper and its tests are included here. The original generator, board files, supplier drawings and quotation packages are outside this public repository.

Run the standalone tests from this directory with Python 3.

```sh
python3 -B test_stable_step.py
```

## Verification on Linux · 28 December 2026

| TEST | Observed result |
|---|---|
| Five writer tests | Unchanged metadata, real differences, new outputs, duplicate metadata and failed exports covered |
| Two full library rebuilds | Each produced 34 symbols, 26 footprints and 25 STEP envelopes. Both complete libraries matched the frozen starting files byte for byte |
| Package and document checks | 29 commands passed, including placement, routing archive and six quote-set checks. Traceability still reports 18 warnings |
| Editable project regeneration after those rebuilds | All nine board projects reopened from the saved inputs and passed the existing package comparison |
| Firmware and system checks | 23 host test steps passed. One Python suite reported 126 passes and 25 skips. System validation passed 286 checks and the backstop checker passed 34 |
| Board route replay in isolation | The gate correctly stopped with exit 3. The main board still has 113 open connections, including eight protective ones, and seven layout warnings. The riser has zero opens |

The geometry checks still report a zero battery gap at one component and a display cable interference. The separate dry window study checks insertion of gauges only. Its connector, cell and integration are unresolved. The adverse battery calculation is 33.5 hours against a 72-hour comparison. All values are design estimates. Passing software and archive checks provide no evidence of electrical or clinical safety.

To undo the generator change, revert the integration commit and remove its two added files in the same revert. No model, routing, library export or production package changed.
