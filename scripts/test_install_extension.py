"""Offline checks for the optional registry client."""
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import zipfile

spec = importlib.util.spec_from_file_location("installer", Path(__file__).with_name("install-extension.py"))
client = importlib.util.module_from_spec(spec)
spec.loader.exec_module(client)


def archive(path="./theme.json"):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("extension/package.json", json.dumps({
            "name": "test", "publisher": "local", "version": "1",
            "main": "run.js", "activationEvents": ["*"],
            "contributes": {"themes": [{"label": "Test", "uiTheme": "vs", "path": path}],
                            "commands": [{"command": "run"}],
                            "keybindings": [{"command": "undo", "key": "ctrl+1"},
                                            {"command": "redo", "key": "ctrl+2", "args": {}}]}
        }))
        z.writestr("extension/theme.json", "{}")
        z.writestr("extension/run.js", "throw Error()")
        z.writestr("extension/LICENSE", "test license")
    return buf.getvalue()


class InstallTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.home = Path(directory.name)

    def test_data_only_and_no_overwrite(self):
        with patch.object(client, "download", return_value=(archive(), "1")):
            client.install("local.test", "1", self.home)
            with self.assertRaises(ValueError):
                client.install("local.test", "1", self.home)
        folder = self.home / "extensions/local.test"
        self.assertEqual(sorted(p.name for p in folder.iterdir()), ["LICENSE", "asset-0.json", "package.json"])
        data = json.loads((folder / "package.json").read_text())
        self.assertNotIn("main", data)
        self.assertEqual(list(data["contributes"]), ["themes"])

    def test_bad_path_leaves_no_install(self):
        with patch.object(client, "download", return_value=(archive("../theme.json"), "1")):
            with self.assertRaises(ValueError):
                client.install("local.test", "1", self.home)
        self.assertEqual(list((self.home / "extensions").iterdir()), [])

    def test_shortcuts_require_opt_in_and_ignore_arguments(self):
        with patch.object(client, "download", return_value=(archive(), "1")):
            client.install("local.test", "1", self.home, keybindings=True)
        data = json.loads((self.home / "extensions/local.test/package.json").read_text())
        self.assertEqual(data["contributes"]["keybindings"], [{"command": "undo", "key": "ctrl+1"}])

    def test_checksum(self):
        meta = b'{"version":"1","files":{"download":"test","sha256":"checksum"}}'
        blob = archive()
        checksum = hashlib.sha256(blob).hexdigest().encode()
        with patch.object(client, "fetch", side_effect=[meta, checksum, blob + b"x"]):
            with self.assertRaisesRegex(ValueError, "checksum"):
                client.download("local.test", "1")

    def test_profile(self):
        with patch.dict("os.environ", {"CODERED_HOME": str(self.home)}):
            self.assertEqual(client.profile_home("A/"), self.home / "profiles/p-65-47")


if __name__ == "__main__":
    unittest.main()
