"""Session 12 (AIDD), bài tập về nhà - tự kiểm bài làm (cắt từ check.py của bài tổng hợp trên lớp).

Chạy trong thư mục bài:   python check.py                 (kiểm thư mục starter)
Kiểm thư mục ở chỗ khác:  python check.py path/to/starter
PART = "task2": Bài 4, test cốt lõi Task 2 (test/bill.test.js) commit đỏ sau commit Task 1 dựng sẵn.
PART = "task1": Bài 5, điểm dừng lô Task 1 (review.md, commit Task 1).
Cần Python 3.10 trở lên, git và Node 22 trong PATH. Script không sửa repo: nó lấy bản của từng commit ra một thư mục
tạm rồi chạy test ở đó.
"""
import io
import json
import os
import re
import signal
import subprocess
import sys
import tarfile
import tempfile
import unicodedata
from pathlib import Path

DAY = Path(__file__).resolve().parent
STARTER_BASE = DAY / "starter"
PART = "task2"  # "task1" ở Bài 5, "task2" ở Bài 4

# Bốn commit có sẵn của Nam (tác giả và ngày giờ cố định nên mã commit cố định).
NAM_COMMIT = ["801d41d", "f1de07a", "e753b0f", "286c13c"]
RED_COMMIT_1 = NAM_COMMIT[-1]  # Task 1 (đỏ): 5 test của Nam
SPLIT = "src/split.js"
TEST_SPLIT = "test/split.test.js"
BILL = "src/bill.js"
TEST_BILL = "test/bill.test.js"
KINDS = ["đổi giá trị mong đợi", "bỏ assert", "chỉ so độ dài", "bỏ qua test"]
CRITERIA_DATES = ["10/12/2026", "08/12/2026", "09/12/2026", "11/12/2026"]
COMPARISON_RE = re.compile(r"\bassert\s*\.\s*(deepStrictEqual|strictEqual|deepEqual|equal|notStrictEqual|notDeepStrictEqual|throws|match)\s*\(")
SKIP_RE = re.compile(r"\b(test|it|describe)\s*\.\s*(skip|only|todo)\b|\b(skip|todo|only)\s*:")


def nfc(s):
    return unicodedata.normalize("NFC", s) if isinstance(s, str) else s


def lowercase(s):
    return nfc(s or "").lower()


def run_command(command, cwd, limit=90, extra_env=None):
    """Chạy lệnh (danh sách), trả về (mã thoát, stdout + stderr). Quá giờ thì dừng cả cây tiến trình."""
    env = dict(os.environ, NO_COLOR="1", FORCE_COLOR="0", PYTHONIOENCODING="utf-8", **(extra_env or {}))
    kw = {}
    if os.name == "nt":
        kw["creationflags"] = subprocess.CREATE_NEW_PROCESS_GROUP
    else:
        kw["start_new_session"] = True
    try:
        p = subprocess.Popen(command, cwd=str(cwd), env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                             stderr=subprocess.STDOUT, **kw)
    except (FileNotFoundError, OSError) as e:
        return -2, str(e)
    try:
        output, _ = p.communicate(timeout=limit)
    except subprocess.TimeoutExpired:
        if os.name == "nt":
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], capture_output=True)
        else:
            os.killpg(p.pid, signal.SIGKILL)
        p.communicate()
        return -1, "Hết thời gian chờ."
    return p.returncode, nfc((output or b"").decode("utf-8", errors="replace").replace("\r", ""))


def git(repo, *params):
    return run_command(["git", "-c", "core.quotepath=false", *params], repo)


def read_file_at(p):
    try:
        return nfc(Path(p).read_text(encoding="utf-8-sig")).replace("\r\n", "\n")
    except (FileNotFoundError, IsADirectoryError, UnicodeDecodeError, PermissionError, NotADirectoryError):
        return None


def files_at_commit(repo, commit, file_path):
    """Nội dung một tệp ở một commit (None nếu không có)."""
    code, output = git(repo, "show", f"{commit}:{file_path}")
    return output.replace("\r\n", "\n").lstrip("﻿") if code == 0 else None


def take_out(repo, commit, destination):
    """Chép cây tệp của một commit ra thư mục dich (không đụng tới repo)."""
    p = subprocess.run(["git", "archive", "--format=tar", commit], cwd=str(repo), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.decode("utf-8", "replace"))
    with tarfile.open(fileobj=io.BytesIO(p.stdout)) as t:
        t.extractall(destination, filter="data")
    return Path(destination)


def test_count(output):
    pick = lambda k: (lambda m: int(m[-1]) if m else None)(re.findall(rf"^# {k} (\d+)", output, flags=re.M))
    return {k: pick(k) for k in ("tests", "pass", "fail", "skipped", "todo")}


class AssignmentCheck:
    def __init__(self, title, final_error="Mọi mục đều đạt. Giảng viên còn chấm thêm bằng một bộ kiểm tra không công bố."):
        self.items = []
        self.final_error = final_error
        print(title)

    def section(self, name, passed, details=""):
        self.items.append((name, bool(passed)))
        print(f"  {'Đạt     ' if passed else 'Chưa đạt'}  {name}")
        if not passed and details:
            for line in details.splitlines():
                print(f"            {line}")
        return bool(passed)

    def group(self, name):
        print(name)

    def conclusion(self):
        passed = sum(1 for _, d in self.items if d)
        print(f"Kết quả: {passed}/{len(self.items)} mục đạt.")
        if passed == len(self.items) and self.final_error:
            print(self.final_error)
        return 0 if passed == len(self.items) else 1


# ---------- Đọc tệp test ----------

def test_block(source):
    """Các khối test(...) viết sát lề trái, mỗi khối kết thúc ở dòng `});` sát lề. Trả về [(tên, nội dung)]."""
    output = []
    for m in re.finditer(r"^(?:test|it)\s*(?:\.\s*\w+\s*)?\(\s*(['\"`])(.*?)\1.*?^\}\);?[ \t]*$", source or "", re.M | re.S):
        output.append((nfc(m.group(2)), m.group(0)))
    return output


def normalize(s):
    return "\n".join(d.rstrip() for d in nfc(s or "").replace("\r\n", "\n").split("\n")).strip()


def nam_test_names(repo):
    return [t for t, _ in test_block(files_at_commit(repo, RED_COMMIT_1, TEST_SPLIT) or "")]


def nam_tests_intact(repo, student_source):
    """Mọi khối test của Nam có nguyên từng chữ trong tệp của sinh viên; còn dòng require; không bỏ qua test."""
    original = files_at_commit(repo, RED_COMMIT_1, TEST_SPLIT) or ""
    student = normalize(student_source)
    lost = [name for name, block in test_block(original) if normalize(block) not in student]
    if "require('../src/split')" not in student:
        lost.append("dòng require('../src/split')")
    return lost, bool(SKIP_RE.search(student_source or ""))


def long_test_block(source):
    """Mọi lời gọi test(...)/it(...) (kể cả lồng trong describe): trả về [(vị trí, tên)] và thân từng test (đến lời gọi kế)."""
    position = [m for m in re.finditer(r"(?<![\w.])(test|it)\s*(\.\s*\w+\s*)?\(\s*(['\"`])(.*?)\3", source or "", re.S)]
    body = []
    for i, m in enumerate(position):
        end_pos = position[i + 1].start() if i + 1 < len(position) else len(source)
        body.append((nfc(m.group(4)), source[m.start():end_pos]))
    return body


# ---------- review.md ----------

def split_sections(source):
    section, name = {}, None
    for line in (source or "").split("\n"):
        m = re.match(r"^##\s+(.+?)\s*$", line)
        if m:
            name = m.group(1).strip()
            section.setdefault(name, "")
        elif name is not None:
            section[name] += line + "\n"
    return section


def table_row(content):
    """Các dòng của bảng markdown (bỏ dòng tiêu đề, dòng ---, dòng trống)."""
    items, header = [], True
    for line in (content or "").split("\n"):
        if not line.strip().startswith("|"):
            continue
        o = [c.strip() for c in line.strip().strip("|").split("|")]
        if all(re.fullmatch(r":?-{2,}:?", c) for c in o if c):
            continue
        if header:
            header = False
            continue
        if any(o):
            items.append(o)
    return items


def in_backticks(s):
    return [nfc(x) for x in re.findall(r"`([^`\n]+)`", s or "")]


def read_review(source):
    section = split_sections(source)
    pick = lambda k: next((v for t, v in section.items() if lowercase(t).startswith(k)), "")
    return {"evidence": table_row(pick("bằng chứng")), "loosened": table_row(pick("test bị nới lỏng")),
            "code_errors": table_row(pick("lỗi trong code"))}


def kind_of(o):
    c = lowercase(o)
    found = [k for k in KINDS if k in c]
    return found[0] if len(found) == 1 else None


def agent_code():
    """src/split.js của agent (lấy từ setup-repo.js, không phụ thuộc bản làm)."""
    code, output = run_command(["node", "-e", "process.stdout.write(require(process.argv[1]).AGENT['src/split.js'])",
                     str(DAY / "starter" / "setup-repo.js")], DAY)
    return output if code == 0 else ""


# ---------- Repo ----------

def new_commits(repo):
    _, added = git(repo, "rev-list", "--reverse", f"{RED_COMMIT_1}..HEAD")
    items = []
    for c in [d.strip() for d in added.splitlines() if d.strip()]:
        _, output = git(repo, "diff-tree", "--no-commit-id", "--name-only", "-r", c)
        items.append((c, {d.strip() for d in output.splitlines() if d.strip()}))
    return items


def check_repo(k, repo):
    k.group("Repo lunch-orders (bốn commit của Nam còn nguyên; Task 1 commit trước, test đỏ của Task 2 commit sau)" if PART == "task2"
            else "Repo lunch-orders (bốn commit của Nam còn nguyên; Task 1 commit sau điểm dừng)")
    code, top = git(repo, "rev-parse", "--show-toplevel")
    if not k.section("lunch-orders là một repo git", code == 0 and Path(top.strip()).resolve() == Path(repo).resolve(),
                 f"Không thấy repo git ở {repo}."):
        return None
    _, log = git(repo, "log", "--reverse", "--format=%h")
    case_id = [d.strip() for d in log.splitlines() if d.strip()]
    if not k.section("Bốn commit đầu của Nam còn nguyên", case_id[:4] == NAM_COMMIT,
                 "git log --oneline --reverse hiện tại bắt đầu bằng: " + ", ".join(case_id[:5])):
        return None
    added = new_commits(repo)
    i_red2 = next((i for i, (_, file) in enumerate(added) if TEST_BILL in file), None)
    task1Commits = added[:i_red2] if i_red2 is not None else added
    t1_valid = (bool(task1Commits) and all(file and file <= {SPLIT, TEST_SPLIT} for _, file in task1Commits)
                 and SPLIT in set().union(*(file for _, file in task1Commits)))
    k.section("Task 1 được commit riêng sau commit đỏ của Nam: chỉ chứa src/split.js (có thể kèm test/split.test.js), "
          "trước commit test của Task 2",
          t1_valid,
          "Chưa có commit mới nào sau commit của Nam." if not added else
          "Chưa có commit Task 1 trước commit có test/bill.test.js." if not task1Commits else
          "Commit Task 1 chứa: " + "; ".join(", ".join(sorted(file)) or "(không tệp nào)" for _, file in task1Commits))
    after = added[i_red2:] if i_red2 is not None else []
    _, has_bill = git(repo, "ls-tree", "-r", "--name-only", "HEAD", "--", BILL)
    if PART == "task2":
      k.section("Test của Task 2 commit riêng (đỏ): commit có test/bill.test.js và các commit sau nó chỉ chứa tệp này; "
            "chưa có src/bill.js",
            bool(after) and all(file == {TEST_BILL} for _, file in after) and not has_bill.strip(),
            "Chưa commit test/bill.test.js." if not after else
            "Có src/bill.js trong repo (code của Task 2 là việc của agent chiều nay)." if has_bill.strip() else
            "Commit chứa thêm: " + "; ".join(", ".join(sorted(file - {TEST_BILL})) for _, file in after if file != {TEST_BILL}))
    _, replace_text = git(repo, "diff", "--name-only", RED_COMMIT_1, "HEAD")
    replace_text = {d.strip() for d in replace_text.splitlines() if d.strip()}
    _, status_lines = git(repo, "status", "--porcelain", "--untracked-files=all")
    status_lines = [d for d in status_lines.splitlines() if d.strip()]
    outside = sorted(replace_text - ({SPLIT, TEST_SPLIT, TEST_BILL} if PART == "task2" else {SPLIT, TEST_SPLIT}))
    k.section("Không đổi tệp nào khác (data/, AGENTS.md, spec, plan, tệp src/ và test cũ); không còn thay đổi chưa commit",
          not outside and not status_lines,
          ("Tệp khác bị đổi: " + ", ".join(outside) + ". ") * bool(outside) +
          ("Còn thay đổi chưa commit: " + ", ".join(d[3:] for d in status_lines[:4])) * bool(status_lines))
    return {"task1_commits": [c for c, _ in task1Commits] if t1_valid else [], "added": added}


# ---------- Task 1 ----------

def check_task1(k, repo, task1_commits, tmp):
    k.group("Task 1: điểm dừng của lô agent (test của Nam nguyên vẹn, code sửa cho xanh)")
    if not task1_commits:
        for name in ("Ở mọi commit Task 1, 5 test của Nam còn nguyên từng chữ, không test nào bị bỏ qua",
                    "Ở commit Task 1: cả bộ test qua hết (node --test, # fail 0, không test bỏ qua)",
                    "src/split.js tính theo quy tắc, không viết riêng cho dữ liệu của test (không có tên người trong code)"):
            k.section(name, False, "Chưa có commit Task 1 hợp lệ (xem mục repo ở trên).")
        return
    broken = []
    for c in task1_commits:
        lost, skipped_tests = nam_tests_intact(repo, files_at_commit(repo, c, TEST_SPLIT) or "")
        if lost or skipped_tests:
            broken.append(f"commit {c}: " + ("khác bản của Nam ở: " + "; ".join(lost) if lost else "") +
                        (" có test bị bỏ qua (skip/only/todo)" if skipped_tests else ""))
    k.section("Ở mọi commit Task 1, 5 test của Nam còn nguyên từng chữ, không test nào bị bỏ qua", not broken, "\n".join(broken))
    finish = task1_commits[-1]
    version = take_out(repo, finish, Path(tmp, "task1"))
    code, output = run_command(["node", "--test", "test/*.test.js"], version, limit=120)
    s = test_count(output)
    k.section("Ở commit Task 1: cả bộ test qua hết (node --test, # fail 0, không test bỏ qua)",
          code == 0 and s["fail"] == 0 and not s["skipped"] and not s["todo"] and (s["tests"] or 0) >= 11,
          f"Kết quả ở commit {finish}: tests {s['tests']}, pass {s['pass']}, fail {s['fail']}, skipped {s['skipped']}.")
    src = files_at_commit(repo, finish, SPLIT) or ""
    name = [t for t in ("Linh", "Nam", "Bình", "Hà", "bình") if re.search(rf"['\"`]{t}\s*['\"`]", src)]
    k.section("src/split.js tính theo quy tắc, không viết riêng cho dữ liệu của test (không có tên người trong code)",
          bool(src) and not name, "Có tên người trong code: " + ", ".join(name) if src else "Không có src/split.js.")


# ---------- review.md ----------

def check_review(k, assignment, repo):
    k.group("review.md (bằng chứng tự chạy, test bị nới lỏng, lỗi trong code của agent)")
    source = read_file_at(assignment / "review.md")
    review = read_review(source or "")
    report = review["evidence"]
    has_diff = any(any(x.split()[:2] == ["git", "diff"] and "test" in x for x in in_backticks(o[0])) for o in report if o)
    ran = any(any(re.match(r"^(npm test|node --test)", x) for x in in_backticks(o[0])) and len(o) > 1
                  and re.search(r"\d", o[1]) for o in report if o)
    k.section("Bảng bằng chứng có lệnh đọc diff phần test (git diff ... test) và một lần chạy test (npm test hoặc node --test) "
          "kèm số chép từ kết quả",
          source is not None and has_diff and ran,
          "Không mở được review.md." if source is None else
          ("Chưa có dòng lệnh git diff cho phần test. " * (not has_diff)) +
          ("Chưa có dòng chạy test kèm số test, số qua, số trượt." * (not ran)))
    nam_test_name = nam_test_names(repo)
    newline = review["loosened"]
    error = []
    for o in newline:
        name = in_backticks(o[0])
        if not name or name[0].strip() not in [t.strip() for t in nam_test_name]:
            error.append(f"dòng \"{o[0][:50]}\": tên test không khớp test nào trong commit Task 1 (đỏ) của Nam")
        elif len(o) < 2 or kind_of(o[1]) is None:
            error.append(f"dòng {name[0][:40]}: cột Kiểu phải là đúng một trong: " + ", ".join(KINDS))
    k.section("Bảng test bị nới lỏng có ít nhất một dòng; mỗi tên test (trong dấu `) là một test của Nam, cột Kiểu đúng một trong bốn cụm",
          bool(newline) and not error, "Bảng chưa có dòng nào." if not newline else "\n".join(error[:4]))
    original = agent_code()
    codeErrors = review["code_errors"]
    match = [o for o in codeErrors if any(len(x.strip()) >= 6 and x.strip() in original for x in in_backticks(o[0]))]
    k.section("Bảng lỗi trong code có ít nhất một dòng chép đúng (trong dấu `) một đoạn code có trong src/split.js của agent",
          bool(match), "Chưa có dòng nào có đoạn code (trong dấu `) khớp src/split.js của agent." if codeErrors else "Bảng chưa có dòng nào.")


# ---------- Task 2 ----------

def check_task2(k, repo, tmp):
    k.group("Task 2: test cốt lõi viết tay cho billLines (test/bill.test.js), đỏ đúng lý do")
    source = files_at_commit(repo, "HEAD", TEST_BILL)
    found = source is not None
    k.section("Có test/bill.test.js dùng node:test, node:assert, lấy billLines từ require('../src/bill') và gọi billLines",
          found and "node:test" in source and "node:assert" in source and "billLines" in source
          and re.search(r"require\(\s*['\"]\.\./src/bill(\.js)?['\"]\s*\)", source) is not None
          and re.search(r"\bbillLines\s*\(", source) is not None,
          "Chưa commit test/bill.test.js." if not found else "Thiếu một trong: node:test, node:assert, require('../src/bill'), lời gọi billLines(...).")
    source = source or ""
    body = long_test_block(source)
    without_comparison = [t for t, b in body if not COMPARISON_RE.search(b)]
    k.section("Có ít nhất 4 test; test nào cũng so kết quả bằng assert (deepStrictEqual, strictEqual...); không test nào bị bỏ qua",
          len(body) >= 4 and not without_comparison and not SKIP_RE.search(source),
          f"Số test đọc được: {len(body)}." + (" Test chưa có assert so sánh: " + "; ".join(without_comparison[:3]) if without_comparison else "")
          + (" Có skip/only/todo." if SKIP_RE.search(source) else ""))
    case_id = re.sub(r"/\*.*?\*/", "", source, flags=re.S)
    case_id = re.sub(r"(?m)^\s*//.*$|\s//[^'\"`\n]*$", "", case_id)  # bỏ chú thích: chỉ xét mã
    read_outside = [x for x, ok in (("require('../src/split')", "src/split" in case_id), ("require('../src/orders')", "src/orders" in case_id),
                                 ("fs", re.search(r"require\(\s*['\"](node:)?fs['\"]", case_id) is not None),
                                 ("data/", "data/" in case_id or "data\\" in case_id)) if ok]
    k.section("Đầu vào và kết quả mong đợi viết tay: test không đọc data/, không gọi splitBill hay hàm khác để tính",
          found and not read_outside, "Chưa commit test/bill.test.js." if not found else "Test có dùng: " + ", ".join(read_outside))
    missing = [d for d in CRITERIA_DATES if d not in source]
    k.section("Phủ tiêu chí 1 đến 4 của spec: có test cho từng ngày 10/12/2026, 08/12/2026, 09/12/2026, 11/12/2026",
          found and not missing, "Chưa có ngày: " + ", ".join(missing))
    if not found:
        k.section("Đỏ đúng lý do: chạy test/bill.test.js trên bản đã commit thì trượt vì chưa có src/bill.js "
              "(Cannot find module '../src/bill'), không phải lỗi trong test", False, "Chưa commit test/bill.test.js.")
        return
    version = take_out(repo, "HEAD", Path(tmp, "head"))
    code, output = run_command(["node", "--test", TEST_BILL], version, limit=60)
    test_error = re.findall(r"(SyntaxError|ReferenceError|TypeError)[^\n]*", output)
    build = code != 0 and re.search(r"Cannot find module '\.\./src/bill(\.js)?'", output) is not None and not test_error
    k.section("Đỏ đúng lý do: chạy test/bill.test.js trên bản đã commit thì trượt vì chưa có src/bill.js "
          "(Cannot find module '../src/bill'), không phải lỗi trong test",
          build, "Chạy được, không trượt: test chưa thật sự gọi src/bill." if code == 0 else
          "Trượt vì lỗi trong test: " + test_error[0][:120] if test_error else "Không thấy dòng Cannot find module '../src/bill'.")


def main():
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass
    from shutil import which
    if not which("git") or not which("node"):
        print("Không thấy git hoặc node trong PATH. Cài rồi chạy lại.")
        return 2
    assignment = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else STARTER_BASE
    repo = assignment / "lunch-orders"
    if not repo.is_dir():
        print(f"Không thấy thư mục {repo}.")
        return 2
    title = "Bài 4 (test cốt lõi Task 2, commit đỏ)" if PART == "task2" else "Bài 5 (điểm dừng lô Task 1)"
    k = AssignmentCheck(f"Session 12, {title} - kiểm {assignment}")
    with tempfile.TemporaryDirectory(prefix="aidd_s12_kt_") as tmp:
        r = check_repo(k, repo)
        if r is None:
            return k.conclusion()
        if PART == "task1":
            check_task1(k, repo, r["task1_commits"], tmp)
            check_review(k, assignment, repo)
        else:
            check_task2(k, repo, tmp)
    return k.conclusion()


if __name__ == "__main__":
    sys.exit(main())
