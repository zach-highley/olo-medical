"""TEST: exporter invariants for the single-body Band envelope writer."""
from pathlib import Path
import tempfile
import unittest

from stable_step import export_envelope


def sample(number="21", stamp="2026-01-01T11:00:00", vertex="1.0"):
    return f"""ISO-10303-21;
HEADER;
FILE_NAME('Open CASCADE Shape Model','{stamp}',(''),(''),'','','');
ENDSEC;
DATA;
#7 = PRODUCT('Open CASCADE STEP translator 7.9 {number}',
  'Open CASCADE STEP translator 7.9 {number}','',(#8));
#9 = CARTESIAN_POINT('',({vertex},0.,0.));
ENDSEC;
END-ISO-10303-21;
""".encode()


def write(raw, path):
    Path(path).write_bytes(raw)


class TestEnvelope(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.dir = Path(folder.name)
        self.step = self.dir / "test.step"
        self.example = sample()
        self.step.write_bytes(self.example)

    def test_exported_unchanged(self):
        original = self.step.stat()
        for raw in (self.example, sample("1"), sample("703", "2026-12-31T19:05:54")):
            self.assertFalse(export_envelope(raw, self.step, write))
            self.assertEqual(self.step.read_bytes(), self.example)
            self.assertEqual(self.step.stat().st_mtime_ns, original.st_mtime_ns)
            self.assertEqual(self.step.stat().st_ino, original.st_ino)
        self.assertEqual(list(self.dir.iterdir()), [self.step])

    def test_new_geometry_and_unknown_labels_replace(self):
        for raw in (sample("4", vertex="1.00001"), sample("3").replace(b"7.9", b"8.0"),
                    sample("2").replace(b"7.9 2", b"7.9 3", 1),
                    sample().replace(b"('')", b"('TEST')"),
                    sample("5").replace(b"#9 =", b"#91 =")):
            with self.subTest(raw=raw):
                self.step.write_bytes(self.example)
                self.assertTrue(export_envelope(raw, self.step, write))
                self.assertEqual(self.step.read_bytes(), raw)

    def test_first_build(self):
        name = self.dir / "new.step"
        self.assertTrue(export_envelope(self.example, name, write))
        self.assertEqual(name.read_bytes(), self.example)

    def test_duplicate_volatile_fields_never_normalize(self):
        double = self.example.replace(b"HEADER;\n", b"HEADER;\n" + self.example.splitlines()[2] + b"\n")
        self.step.write_bytes(double)
        changed = double.replace(b"11:00:00", b"11:00:02")
        self.assertTrue(export_envelope(changed, self.step, write))
        self.assertEqual(self.step.read_bytes(), changed)

    def test_failed_export_keeps_last_file(self):
        def failed(data, name):
            write(data[:30], name)
            raise RuntimeError("TEST failed export")

        with self.assertRaisesRegex(RuntimeError, "TEST failed"):
            export_envelope(self.example, self.step, failed)
        for bad in (b"", self.example[:-8], self.example[10:]):
            with self.assertRaisesRegex(ValueError, "Incomplete"):
                export_envelope(bad, self.step, write)
        self.assertEqual(self.step.read_bytes(), self.example)
        self.assertEqual(list(self.dir.iterdir()), [self.step])


if __name__ == "__main__":
    unittest.main()
