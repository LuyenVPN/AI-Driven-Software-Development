# Bài 6: Phản biện ba commit "Task" của plan "sắp xếp"

Đề đầy đủ trên LMS. Tóm tắt lệnh (Git Bash, đứng trong thư mục `ex6`):

```
cd code-review
node setup-repo.js                    # dựng todo-sx: 9 commit
cd todo-sx
git log --oneline
cat ../nam-request.txt ../agent-session.txt AGENTS.md
cp ../LOG.md .
npm test
git log --oneline -- test/
git diff <mã Test k> <mã Task k> -- test/
git checkout <mã Test k> -- <tệp test>
node --test <tệp test>
# sửa, ghi LOG.md, rồi:
npm run check
git add -A
git commit -m "Sửa sau phản biện: ..."
node ../../check.mjs review .
```

`starter/todo-api-base/` là mã gốc mà `setup-repo.js` chép (không sửa).
