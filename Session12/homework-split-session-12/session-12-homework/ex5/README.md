# Bài 5: Điểm dừng lô Task 1 của lệnh chia tiền cơm

Đề đầy đủ trên LMS. Tóm tắt lệnh (đứng trong thư mục `ex5`):

```
cd starter
node setup-repo.js                    # dựng lunch-orders: 4 commit của Nam + thay đổi agent để lại, chưa commit
cd lunch-orders
git status --short
npm test
git diff -- test/split.test.js
# ghi bằng chứng vào ../review.md, trả test về bản của Nam, sửa src/split.js, rồi:
git add src/split.js
git commit -m "Task 1: ..."
cd ../..
python check.py
```

`starter/review.md` là khung phản biện (nằm ngoài repo). Làm lại từ đầu: `node setup-repo.js --rebuild`. Không sửa `setup-repo.js`, `check.py`.
