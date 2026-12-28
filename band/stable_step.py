"""Retain an existing STEP file when only the exporter clock or counter changed.

This is deliberately specific to the single-body, anonymous Open CASCADE
envelopes emitted by the Band footprint generator. Do not use it as a
geometry comparison, tolerance check or a substitute for archive digests.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import re

# Match one header timestamp. Preserve the trailing author and exporter fields.
_CLOCK = re.compile(
    rb"(?m)^(FILE_NAME\('Open CASCADE Shape Model',')"
    rb"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?=',)"
)
# Only the duplicated, automatically assigned product number is volatile.
# Pin the STEP entity, translator version, quoting and remaining fields.
_NUMBER = re.compile(
    rb"(?m)^(#7 = PRODUCT\('Open CASCADE STEP translator 7\.9 )([0-9]+)"
    rb"(',\n  'Open CASCADE STEP translator 7\.9 )\2(?=','',\(#8\)\);$)"
)


def _stable(data):
    stamped, clocks = _CLOCK.subn(rb"\g<1><clock>", data)
    counter, labels = _NUMBER.subn(rb"\g<1><counter>\g<3><counter>", stamped)
    return counter if clocks == labels == 1 else None


def export_envelope(shape, name, export):
    """Run the actual exporter and replace the file only for a meaningful change."""
    target = Path(name)
    with TemporaryDirectory(dir=target.parent) as tmp:
        fresh = Path(tmp) / target.name
        export(shape, str(fresh))
        data = fresh.read_bytes()
        if not data.startswith(b"ISO-10303-21;") or not data.rstrip().endswith(b"END-ISO-10303-21;"):
            raise ValueError("Incomplete STEP export")
        if target.exists():
            old = target.read_bytes()
            if data == old:
                return False
            normalized = _stable(data)
            if normalized is not None and normalized == _stable(old):
                return False
        os.replace(fresh, target)
        return True
