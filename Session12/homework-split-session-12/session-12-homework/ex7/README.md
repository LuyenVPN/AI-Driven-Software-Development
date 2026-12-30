# Bài 7: Ba task đầu của plan "tìm kiếm và lọc" theo TDD

Đề đầy đủ trên LMS. Mỗi task một vòng sáu bước, hai commit ("Test k: ..." rồi "Task k: ..."), như Bài 3. Tóm tắt (Git Bash, đứng trong thư mục `ex7`):

```
node starter/setup-repo.js
node check.mjs start todo-api
cd todo-api
cp ../starter/templates/TDD_LOG.md .
# Task 1: test/text.test.js; Task 2: test/task-filter.test.js; Task 3: test/filter-tasks.test.js
# mỗi task: viết test, node ../check.mjs red <tệp>, commit Test k, giao agent (hội thoại mới), điểm dừng, commit Task k
cd ..
node check.mjs lab todo-api           # 23/23 mục đạt
```

| Tệp | Dùng để |
|---|---|
| `starter/` | Dựng repo, plan và spec mẫu, lời giao `prompts/delegate-task.txt`, `templates/TDD_LOG.md`, `templates/test-skeleton.js` |
| `check.mjs` | `start`, `red`, `lab` |
