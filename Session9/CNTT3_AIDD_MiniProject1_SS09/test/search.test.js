const test = require('node:test');
const assert = require('node:assert');
const { run } = require('../src/app');

test('search: tìm theo chủ đề và hiển thị số bản còn', () => {
  const result = run(['search', 'mang']);
  assert.deepStrictEqual(result, {
    code: 0,
    lines: ['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3'],
  });
});

test('search: tìm không dấu tên tác giả hoa thường', () => {
  const result = run(['search', 'HUNG']);
  assert.deepStrictEqual(result, {
    code: 0,
    lines: ['S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2'],
  });
});

test('search: không tìm thấy', () => {
  assert.deepStrictEqual(run(['search', 'xyz']), {
    code: 1,
    errors: ['Không tìm thấy sách khớp từ khóa: xyz'],
  });
});

test('search: thiếu từ khóa', () => {
  assert.deepStrictEqual(run(['search']), {
    code: 1,
    errors: ['Cách dùng: node src/app.js search <từ khóa>'],
  });
});

test('search: tìm theo mã sách', () => {
  assert.deepStrictEqual(run(['search', 's03']), {
    code: 0,
    lines: ['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3'],
  });
});

test('search: tìm tên tác giả có chữ Đ', () => {
  assert.deepStrictEqual(run(['search', 'do']), {
    code: 0,
    lines: ['S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1'],
  });
});

test('borrow: tham số toàn khoảng trắng trả cách dùng', () => {
  assert.deepStrictEqual(run(['borrow', '   ', 'BD01']), {
    code: 1,
    errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'],
  });
});

test('return: tham số toàn khoảng trắng trả cách dùng', () => {
  assert.deepStrictEqual(run(['return', '   ']), {
    code: 1,
    errors: ['Cách dùng: node src/app.js return <mã phiếu>'],
  });
});
