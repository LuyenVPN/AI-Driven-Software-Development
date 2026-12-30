// So sánh và xếp danh sách việc.

// Hạn sớm trước; cùng hạn thì số việc nhỏ trước.
function compareByDue(a, b) {
  return (a.due_date || '').localeCompare(b.due_date || '') || a.id - b.id;
}

// "due_date" -> { key: "due_date", desc: false }; "-due_date" -> desc true; "title"; giá trị khác -> null.
function parseSort(value) {
  const v = String(value).trim().toLowerCase();
  if (v === 'due_date') return { key: 'due_date', desc: false };
  if (v === '-due_date') return { key: 'due_date', desc: true };
  if (v === 'title') return { key: 'title', desc: false };
  return null;
}

// Tên theo thứ tự chữ cái; cùng tên thì số việc nhỏ trước.
function compareByTitle(a, b) {
  if (a.title === b.title) return a.id - b.id;
  return a.title < b.title ? -1 : 1;
}

module.exports = { compareByDue, parseSort, compareByTitle };
