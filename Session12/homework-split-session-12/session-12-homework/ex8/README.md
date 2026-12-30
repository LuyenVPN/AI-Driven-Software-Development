# Bài 8: Test trường hợp biên bắt được code sai cố ý

Đề đầy đủ trên LMS. Tóm tắt lệnh (Git Bash, đứng trong thư mục `ex8`):

```
node starter/setup-after-task3.js     # dựng todo-api đã có Test 1 ... Task 3 (bản mẫu)
cd todo-api
npm run check                         # 23 test qua
# viết test/edge.test.js (ít nhất 3 test biên), rồi:
node --test test/edge.test.js
git add test
git commit -m "Test biên: trường hợp biên từ spec"
cd ..
node check.mjs advanced todo-api
# chép tên bản sai mỗi test bắt được vào TDD_LOG.md mục 4, rồi commit nhật ký
```

Đã làm Bài 7 đạt 23/23 thì dùng được repo `todo-api` của Bài 7 thay cho repo dựng sẵn (chép sang `ex8/todo-api`, kể cả thư mục `.git`).
