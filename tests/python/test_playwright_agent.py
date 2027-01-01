# P539: the auto-fix agent. Offline: no Claude call, no GitHub call, no server.
import importlib.util
import json
import re
from datetime import datetime, timezone
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("playwright_agent", ROOT / "agents" / "playwright_agent.py")
agent = importlib.util.module_from_spec(spec)
spec.loader.exec_module(agent)

T = "2027-01-01T12:46:00.1234567Z "
SPEC = "tests/hadith-verifier.spec.ts"
LOG = "\n".join(T + line for line in [
    "  ok 1 [chromium] \u203a tests/hadith-verifier.spec.ts:93:7 \u203a UI \u203a loads (1.0s)",
    "  1) [chromium] \u203a tests/hadith-verifier.spec.ts:321:9 \u203a One colon \u203a English ",
    "",
    "    \x1b[31mError: expect(locator).toHaveText(expected) failed\x1b[39m",
    '    Received string:  "Popular::"',
    "",
    "  1 failed",
    "    [chromium] \u203a tests/hadith-verifier.spec.ts:321:9 \u203a One colon \u203a English ",
    "  30 passed (1.8m)",
    "##[error]Process completed with exit code 1.",
])


def test_trigger_names_the_ci_workflow():
    """P025 came back: a later commit overwrote the corrected name."""
    wf = ROOT / ".github" / "workflows"
    name = re.search(r"(?m)^name: (.+)$", (wf / "ci.yml").read_text(encoding="utf-8")).group(1).strip()
    trigger = re.search(r'workflows: \["(.+?)"\]', (wf / "auto-fix.yml").read_text(encoding="utf-8")).group(1)
    assert trigger == name


def test_failures_are_read_from_the_job_log():
    out = agent.extract_failures(LOG)
    assert out.lstrip().startswith("1) [chromium]") and "Popular::" in out
    assert "\x1b" not in out and "2027-01-01T" not in out and "exit code" not in out
    assert agent.failing_specs(out) == [SPEC]


def test_setup_failure_is_not_a_test_failure():
    assert agent.extract_failures(T + "Failed to install browsers\n" + T + "##[error]Process completed with exit code 1.") == ""


@pytest.mark.parametrize("edit,ok", [
    ({"file": SPEC, "old": "abc", "new": "abd"}, True),
    ({"file": SPEC, "old": "x", "new": "y"}, False),               # twice in the file
    ({"file": SPEC, "old": "zzz", "new": "y"}, False),             # not in the file
    ({"file": ".github/workflows/ci.yml", "old": "abc", "new": "y"}, False),
    ({"file": SPEC, "old": "abc", "new": "test.skip(abc"}, False),
    ({"file": SPEC, "old": "abc", "new": "abc"}, False),
])
def test_edit_guard(edit, ok):
    assert (agent.check_edits([edit], agent.ALLOWED_FILES, lambda p: "abc x x") == []) is ok


def test_allowed_files_exist():
    assert [f for f in agent.ALLOWED_FILES if not (ROOT / f).exists()] == []


def test_recent_branch_blocks_a_second_paid_call():
    now = datetime(2027, 1, 1, 12, 0, tzinfo=timezone.utc)
    new, old = "refs/heads/agent/fix-53-20270101-0100", "refs/heads/agent/fix-p022--ci-server-not-20260424-0419"
    assert agent.recent_agent_branch([old, new], now) == new
    assert agent.recent_agent_branch([old], now) == ""


def test_reply_with_a_code_fence():
    assert agent.parse_reply('```json\n{"edits": []}\n```') == {"edits": []}


def _run(monkeypatch, tmp_path, failures, head="aaa", reply=None, pulls=()):
    """run_agent with every outside call replaced; returns what it did."""
    done = {"claude": 0, "git": [], "pr": 0}
    monkeypatch.chdir(tmp_path)
    for f in agent.ALLOWED_FILES + ["CLAUDE.md", "fix_patterns.md", "agents/knowledge/pw_best_practices.md"]:
        (tmp_path / f).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / f).write_text("abc", encoding="utf-8")

    class R:
        def __init__(self, v): self.v = v
        def json(self): return self.v

    def gh(path, **k):
        return R(list(pulls) if path == "pulls" else [] if "matching-refs" in path else {"head_sha": "aaa"})

    def ask(system, user):
        done["claude"] += 1
        return json.loads(json.dumps(reply))

    monkeypatch.setattr(agent, "get_failures", lambda run_id: failures)
    monkeypatch.setattr(agent, "gh", gh)
    monkeypatch.setattr(agent, "ask_claude", ask)
    monkeypatch.setattr(agent, "git", lambda *a: done["git"].append(a) or head)
    monkeypatch.setattr(agent, "open_pull_request", lambda *a: done.__setitem__("pr", done["pr"] + 1))
    monkeypatch.setattr(agent.subprocess, "run", lambda *a, **k: type("P", (), {"returncode": 0, "stdout": ""})())
    monkeypatch.delenv("GITHUB_STEP_SUMMARY", raising=False)
    agent.run_agent("53")
    return done


FIX = {"pr_title": "one colon", "edits": [{"file": "app/page.tsx", "old": "abc", "new": "abd"}]}


def test_fix_goes_to_a_branch_never_to_main(monkeypatch, tmp_path):
    done = _run(monkeypatch, tmp_path, agent.extract_failures(LOG), reply=FIX)
    push = [a for a in done["git"] if a[0] == "push"]
    assert done["claude"] == 1 and done["pr"] == 1 and len(push) == 1
    assert push[0][2].startswith("HEAD:refs/heads/agent/fix-53-")
    assert (tmp_path / "app/page.tsx").read_text(encoding="utf-8") == "abd"


@pytest.mark.parametrize("kw", [
    {"failures": ""},
    {"failures": None, "head": "bbb"},
    {"failures": None, "pulls": [{"html_url": "u", "head": {"ref": "agent/fix-1"}}]},
])
def test_no_paid_call(monkeypatch, tmp_path, kw):
    if kw["failures"] is None:
        kw = {**kw, "failures": agent.extract_failures(LOG)}
    done = _run(monkeypatch, tmp_path, reply=FIX, **kw)
    assert done["claude"] == 0 and done["pr"] == 0


def test_no_edits_means_no_branch(monkeypatch, tmp_path):
    done = _run(monkeypatch, tmp_path, agent.extract_failures(LOG), reply={"edits": [], "root_cause": "network"})
    assert done["claude"] == 1 and done["pr"] == 0 and not [a for a in done["git"] if a[0] == "push"]
