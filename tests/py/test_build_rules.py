"""The build must refuse data that breaks the accuracy rules. Run: python3 -m pytest tests/py (or python3 tests/py/test_build_rules.py)."""
import copy, json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
import build  # noqa: E402

DATA = json.loads(next((ROOT / "guides/sap/data").glob("*.json")).read_text(encoding="utf-8"))

def problems(d):
    return build.schema_check(d) + build.validate(d) + build.content_checks(d)[0]

def test_current_data_is_clean():
    assert problems(DATA) == []

def broken(fn):
    d = copy.deepcopy(DATA); fn(d); return problems(d)

def test_card_without_source_stops():
    assert any("FB50" in p for p in broken(lambda d: d["tcodes"]["FB50"].update(s=[])))

def test_unknown_source_stops():
    assert any("unknown source" in p for p in broken(lambda d: d["tcodes"]["FB50"].update(s=["NOPE"])))

def test_unbalanced_journal_entry_stops():
    def f(d): d["scenarios"][0]["je"][0]["lines"][0][1] = (d["scenarios"][0]["je"][0]["lines"][0][1] or 0) + 1
    assert any("does not balance" in p for p in broken(f))

def test_bad_change_area_stops():
    assert broken(lambda d: d["tcodes"]["FB50"]["changes"].append(["Weather", "x"]))

def test_fact_without_confidence_stops():
    def f(d):
        n = next(n for n in d["nodes"] if n.get("facts")); n["facts"][0].pop("confidence")
    assert any("confidence" in p for p in broken(f))

def test_unknown_area_stops():
    assert any("unknown area" in p for p in broken(lambda d: d["nodes"][0].update(cluster="zzz")))

def test_bad_version_stops():
    assert any("guideVersion" in p for p in broken(lambda d: d["meta"].update(guideVersion="9.0")))

if __name__ == "__main__":
    for k, v in list(globals().items()):
        if k.startswith("test_"): v(); print("ok", k)
