// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Bản lưu báo cáo chung (Nam ghi trước khi giao việc) và báo cáo chạy lại sau khi agent làm, để chạy thử: node script.js
// Bản chạy lại được chép từ máy Windows nên mỗi dòng kết thúc bằng \r\n.
const savedSample = 'Báo cáo tuần đến 11/12/2026\nTổng số việc: 7\nĐã xong: 1\nQuá hạn: 4\nViệc trễ theo người:\n- Nam: 2\n- An: 1\n- Bình: 0\n- Hà: 0\n- Chưa giao: 1\nSắp đến hạn (thứ Bảy – thứ Hai):\n- Chuẩn bị demo · Bình · 14/12\n';
const currentSample = 'Báo cáo tuần đến 11/12/2026\r\nTổng số việc: 7\r\nĐã xong: 1\r\nQuá hạn: 4\r\nViệc trễ theo người:\r\n- Nam: 2\r\n- An: 1\r\n- Chưa giao: 1\r\nSắp đến hạn (thứ Bảy – thứ Hai):\r\n- Chuẩn bị demo · Bình · 14/12\r\n';
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N3. Hàm so với bản lưu =====
// compareReport(saved, current)
// Đầu vào: saved - nội dung bản lưu; current - báo cáo vừa chạy (chuỗi nhiều dòng).
// Đầu ra: { same, firstDiff, missing, extra } theo quy tắc trong đề.

function normalizeLines(text) {
  let normalized = String(text ?? '');
  if (normalized.startsWith('\uFEFF')) {
    normalized = normalized.slice(1);
  }
  normalized = normalized.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  while (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

function countLines(lines) {
  const counts = new Map();
  for (const line of lines) {
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  return counts;
}

function compareReport(saved, current) {
  const savedLines = normalizeLines(saved);
  const currentLines = normalizeLines(current);
  const maxLen = Math.max(savedLines.length, currentLines.length);

  let firstDiff = null;
  for (let i = 0; i < maxLen; i += 1) {
    const left = i < savedLines.length ? savedLines[i] : undefined;
    const right = i < currentLines.length ? currentLines[i] : undefined;
    if (left !== right) {
      firstDiff = i + 1;
      break;
    }
  }

  const same = firstDiff === null;

  const remainingCurrent = countLines(currentLines);
  const missing = [];
  for (const line of savedLines) {
    const count = remainingCurrent.get(line) ?? 0;
    if (count > 0) {
      remainingCurrent.set(line, count - 1);
    } else {
      missing.push(line);
    }
  }

  const remainingSaved = countLines(savedLines);
  const extra = [];
  for (const line of currentLines) {
    const count = remainingSaved.get(line) ?? 0;
    if (count > 0) {
      remainingSaved.set(line, count - 1);
    } else {
      extra.push(line);
    }
  }

  return { same, firstDiff, missing, extra };
}

module.exports = { savedSample, currentSample, compareReport };

if (require.main === module) {
  console.log(compareReport(savedSample, currentSample));
}