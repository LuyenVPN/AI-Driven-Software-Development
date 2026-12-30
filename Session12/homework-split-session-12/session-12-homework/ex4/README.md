# Bài 4: Test cốt lõi cho Task 2 của lệnh chia tiền cơm

Đề đầy đủ trên LMS. Tóm tắt lệnh (đứng trong thư mục `ex4`):

```
cd starter
node setup-repo.js                    # dựng lunch-orders: 4 commit của Nam + commit Task 1 đã qua điểm dừng
cd lunch-orders
npm test                              # 11 test qua
# đọc docs/specs/lunch-split.md (R5, tiêu chí 1 đến 4), docs/plans/lunch-split.md (Task 2), data/days.json
# viết test/bill.test.js (AI-0), rồi:
node --test test/bill.test.js         # phải trượt vì Cannot find module '../src/bill'
git add test/bill.test.js
git commit -m "Task 2 (đỏ): test billLines"
cd ../..
python check.py
```

Làm lại từ đầu: `node setup-repo.js --rebuild` (mất mọi thay đổi trong `lunch-orders`). Không sửa `setup-repo.js`, `lunch-orders-base.js`, `check.py`.
