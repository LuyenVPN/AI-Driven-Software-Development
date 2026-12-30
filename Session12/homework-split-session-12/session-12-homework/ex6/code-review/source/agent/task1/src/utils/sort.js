// So sánh và xếp danh sách việc.

// Hạn sớm trước; cùng hạn thì số việc nhỏ trước.
function compareByDue(a, b) {
  return (a.due_date || '').localeCompare(b.due_date || '') || a.id - b.id;
}

module.exports = { compareByDue };
