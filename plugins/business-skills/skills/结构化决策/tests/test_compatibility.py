from copy import deepcopy
import hashlib
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import decision_block


class LegacyCompatibilityTests(unittest.TestCase):
    def test_frozen_engine_bytes(self):
        manifest = json.loads((ROOT / "references/compatibility-manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(hashlib.sha256((ROOT / "scripts/decision_block.py").read_bytes()).hexdigest(), manifest["engine_sha256"])

    def test_all_original_engine_golden_cases(self):
        cases = json.loads((ROOT / "tests/fixtures/legacy-cases.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(cases), 15)
        for case in cases:
            with self.subTest(case=case["name"]):
                actual = decision_block.process(deepcopy(case["payload"]))
                actual["json"].pop("generated_at")
                self.assertEqual(actual, case["expected"])

    def test_mp3_fixture_only(self):
        payload = json.loads((ROOT / "examples/mp-players.findings.json").read_text(encoding="utf-8"))
        result = decision_block.process(payload)["json"]
        self.assertEqual(result["overall_score"], 71.5)
        self.assertEqual(result["confidence"], 0.82)
        self.assertEqual(result["verdict_text"], "谨慎进入")
        self.assertEqual(len(result["dimensions"]), 6)
        self.assertEqual(len(result["counter_evidence"]), 6)


if __name__ == "__main__":
    unittest.main()
