// Khung một tệp test chạy bằng node --test (buổi 11, bài 02: tên nói một hành vi, lời gọi hàm, kết quả mong đợi viết tay).
// Chép thành todo-api/test/<tên>.test.js rồi thay các chỗ có dấu <...>. Tên tệp test phải kết thúc bằng .test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
// Tên hàm và tệp lấy từ mục Interfaces (dòng Produces) và Files của task trong plan.
const { functionName } = require('../src/utils/<tệp>');
// Cần dữ liệu thật thì đọc (chỉ đọc, không sửa):  const tasks = require('../data/tasks.json');
// Cần gọi cả API (route) thì dùng startApp trong test/helpers.js, như test/tasks.test.js.

// Mỗi test canh một hành vi; kết quả mong đợi chép từ một tiêu chí của spec (ghi số tiêu chí trong tên).
test('<tên hàm>: <hành vi> (tiêu chí <số>)', () => {
  assert.deepStrictEqual(functionName(/* đầu vào */), /* kết quả mong đợi viết tay */);
});

// Các lệnh so sánh hay dùng:
//   assert.equal(actual, expected)            so hai giá trị đơn (chuỗi, số, true/false, null)
//   assert.deepStrictEqual(actual, expected)  so cả mảng hay object, từng phần tử
//   assert.ok(condition)                     điều kiện phải đúng, ví dụ assert.ok(compare(a, b) < 0)
