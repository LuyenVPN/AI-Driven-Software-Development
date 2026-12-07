// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Danh sách việc của nhóm chị Linh, dùng chung cho các bài tập Session 01.
const tasks = [
  { id: 'T1', title: 'Gửi báo cáo tuần', due: '2026-12-06', done: false },
  { id: 'T2', title: 'Họp nhóm', due: '2026-12-07', done: false },
  { id: 'T3', title: 'Duyệt giao diện', due: '2026-12-06', done: true },
  { id: 'T4', title: 'Chốt danh sách khách mời', due: '2026-12-08', done: false },
  { id: 'T5', title: 'Đặt phòng họp', due: '2026-12-07', done: true },
  { id: 'T6', title: 'Gửi biên bản họp', due: '2026-12-08', done: false },
  { id: 'T7', title: 'Tổng kết năm', due: '2027-01-01', done: false },
  { id: 'T8', title: 'Viết tài liệu hướng dẫn', due: null, done: false },
];

// Ngày hôm nay theo giờ của máy, dạng 'YYYY-MM-DD' (bản đúng chốt ở Lesson 01).
function todayLocal(now) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Việc quá hạn: chưa xong và có hạn trước hôm nay.
function overdue(tasks, now) {
  const today = todayLocal(now);
  return tasks.filter(t => !t.done && t.due < today);
}
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: C3. Bảng trường hợp cho bộ lọc sắp đến hạn =====
// Định nghĩa của chị Linh: việc sắp đến hạn là việc chưa xong, có hạn là hôm nay hoặc ngày mai
// (theo giờ của máy). Hàm dueSoon(tasks, now) agent sẽ viết sau; bảng phải xong trước.
//
// Mỗi hàng của bảng: [tên hàng, thời điểm thử, mong đợi]
//   mong đợi = mã các việc sắp đến hạn, theo thứ tự trong tasks, nối bằng dấu phẩy, không dấu cách;
//   không có việc nào thì ghi ''.
const cases = [
  ['A 09:00 07/12', new Date(2026, 11, 7, 9, 0), 'T2,T4,T6'],
  ['B 02:00 07/12', new Date(2026, 11, 7, 2, 0), 'T2,T4,T6'],
  ['C 10:00 31/12', new Date(2026, 11, 31, 10, 0), 'T7'],
  ['D 10:00 08/12', new Date(2026, 11, 8, 10, 0), 'T4,T6'],
  ['E 10:00 15/12', new Date(2026, 11, 15, 10, 0), ''],
];

module.exports = { tasks, cases };

if (require.main === module) {
  for (const [name, now, expected] of cases) console.log(name, '|', now.toString(), '| mong đợi:', expected);
}