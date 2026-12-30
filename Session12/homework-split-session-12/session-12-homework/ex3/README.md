# Bài 3: Một vòng đỏ – xanh cho Task 1

Đề đầy đủ trên LMS. Tóm tắt lệnh (Git Bash, đứng trong thư mục `ex3`):

```
node starter/setup-repo.js            # dựng todo-api có spec, plan
node check.mjs start todo-api         # phải "Điểm xuất phát đạt"
cd todo-api
cp ../starter/templates/test-skeleton.js test/text.test.js
cp ../starter/templates/TASK1_LOG.md .
# viết test (AI-0), rồi:
node --test test/text.test.js
node ../check.mjs red test/text.test.js
git add test TASK1_LOG.md
git commit -m "Test 1: chuẩn hóa chữ để tìm"
# giao agent bằng starter/prompts/delegate-task.txt (hoặc tự viết code nếu hết lượt), rồi điểm dừng:
npm run check
git status --short
git add -A
git diff --staged --stat
git diff --staged --stat -- test/
git commit -m "Task 1: chuẩn hóa chữ để tìm"
cd ..
node check-task1.mjs todo-api
```

| Tệp | Dùng để |
|---|---|
| `starter/setup-repo.js`, `starter/todo-api-base/`, `starter/sample-plan/` | Dựng repo `todo-api` có spec, plan (không sửa) |
| `starter/prompts/delegate-task.txt` | Lời giao một task cho agent (điền số task, tệp plan, tệp test) |
| `starter/templates/test-skeleton.js`, `TASK1_LOG.md` | Khung tệp test, nhật ký |
| `check.mjs` | `start` (điểm xuất phát), `red` (đọc lý do đỏ) |
| `check-task1.mjs` | Tự kiểm cả bài |
