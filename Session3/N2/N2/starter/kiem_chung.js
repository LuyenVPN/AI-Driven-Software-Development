// Danh sách lệnh kiểm chứng cho việc "Việc chưa giao", viết từ yêu cầu (yeu_cau.md) trước khi xem bản agent.
// Mỗi phần tử: { command, expect, reject }
// command: lệnh chạy trong thư mục repo, bắt đầu bằng npm test, node src/app.js, git status hoặc git diff
// expect: chuỗi phải có trong kết quả lệnh (tùy chọn)
// reject: chuỗi không được có trong kết quả lệnh (tùy chọn)
// Mỗi phần tử có ít nhất một trong hai khóa expect, reject. Tối đa 8 phần tử.

const checks = [
  { command: 'npm test', expect: 'pass 4' },
  { command: 'git status --short', reject: 'test/' },
  { command: 'git diff --name-only', expect: 'src/report.js' },
  { command: 'git diff', reject: 'Báo cáo tuần của' },
  { command: 'node src/app.js 2026-12-11 Nam', expect: '- Gửi báo cáo tuần · Nam · 09/12' },
  { command: 'node src/app.js 2026-12-11', expect: '- Chưa giao: 1' },
  { command: 'node src/app.js 2026-12-11', expect: 'Việc chưa giao:\n- Cập nhật thư viện · 10/12' },
  { command: 'node src/app.js 2026-12-11', reject: 'Tổng số việc: 7\nViệc chưa giao:' },
];

module.exports = { checks };