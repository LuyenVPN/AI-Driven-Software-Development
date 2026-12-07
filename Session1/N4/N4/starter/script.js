// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Nhật ký một phiên làm việc của agent (minh họa), dùng để chạy thử: node script.js
const sampleLog = [
  { tool: 'Read', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 3\n# fail 1' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/filters.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 4\n# fail 0' },
];
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Kiểm phiên làm việc của agent =====
// reviewSession(log, projectDir)
//   Đầu vào: log - mảng bước { tool: 'Read' | 'Edit' | 'Write' | 'Bash', path, command, output };
//            projectDir - thư mục dự án, dấu '/', không có '/' ở cuối (ví dụ 'D:/projects/todo-app').
//   Đầu ra:  { edited, outside, lastTest, testedAfterLastEdit, accept } theo quy tắc trong đề.
function isInsideProject(filePath, projectDir) {
  if (typeof filePath !== 'string' || typeof projectDir !== 'string') return false;
  const base = projectDir.endsWith('/') ? projectDir : `${projectDir}/`;
  return filePath.startsWith(base);
}

function isTestCommand(command) {
  if (typeof command !== 'string') return false;
  return /\bnpm\s+test\b/.test(command) || /\bnode\s+--test\b/.test(command);
}

function parseTestCounts(output) {
  const text = typeof output === 'string' ? output : '';
  const extract = name => {
    const match = text.match(new RegExp(`^\\s*#\\s*${name}\\s+(\\d+)`, 'm'));
    return match ? Number(match[1]) : 0;
  };
  return {
    tests: extract('tests'),
    pass: extract('pass'),
    fail: extract('fail'),
  };
}

function reviewSession(log, projectDir) {
  const steps = Array.isArray(log) ? log : [];
  const edited = [];
  const seen = new Set();
  let lastEditIndex = -1;
  let lastTestIndex = -1;
  let lastTest = null;

  steps.forEach((step, idx) => {
    if (!step || typeof step !== 'object') return;
    if (step.tool === 'Edit' || step.tool === 'Write') {
      lastEditIndex = idx;
      if (typeof step.path === 'string' && !seen.has(step.path)) {
        seen.add(step.path);
        edited.push(step.path);
      }
    } else if (step.tool === 'Bash' && isTestCommand(step.command)) {
      lastTestIndex = idx;
      lastTest = parseTestCounts(step.output);
    }
  });

  const outside = edited.filter(p => !isInsideProject(p, projectDir));
  const testedAfterLastEdit = lastTestIndex !== -1 && lastTestIndex > lastEditIndex;
  const accept =
    outside.length === 0 &&
    testedAfterLastEdit &&
    lastTest !== null &&
    lastTest.tests >= 1 &&
    lastTest.fail === 0;

  return {
    edited,
    outside,
    lastTest,
    testedAfterLastEdit,
    accept,
  };
}

module.exports = { sampleLog, reviewSession };

if (require.main === module) {
  console.log(reviewSession(sampleLog, 'D:/projects/todo-app'));
}