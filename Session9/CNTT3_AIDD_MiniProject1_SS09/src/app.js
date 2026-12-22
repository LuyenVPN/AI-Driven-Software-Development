// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả',
];

const { readData, writeData } = require('./store');
const { today, addDays, formatDate, daysBetween } = require('./dates');

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
// Chưa làm lệnh nào: lệnh nào cũng trả cách dùng, mã thoát 1.
function run(params) {
  const [command, ...args] = params;

  function normalize(value) {
    return String(value)
      .replace(/đ/gi, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  if (command === 'books') {
    const books = readData('books');
    const loans = readData('loans');
    const lines = books.map(book => {
      const borrowed = loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
      const available = book.copies - borrowed;
      return `${book.code} | ${book.name} | ${book.author} | còn ${available}/${book.copies}`;
    });
    return { code: 0, lines };
  }

  if (command === 'borrow') {
    const bookInput = args[0] ? args[0].trim() : '';
    const readerInput = args[1] ? args[1].trim() : '';
    if (!bookInput || !readerInput) {
      return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
    }

    const books = readData('books');
    const readers = readData('readers');
    const loans = readData('loans');
    const book = books.find(item => item.code.toUpperCase() === bookInput.toUpperCase());
    if (!book) return { code: 1, errors: [`Không có sách ${bookInput}`] };

    const reader = readers.find(item => item.code.toUpperCase() === readerInput.toUpperCase());
    if (!reader) return { code: 1, errors: [`Không có bạn đọc ${readerInput}`] };

    const activeLoans = loans.filter(loan => loan.reader === reader.code && loan.return_date === null);
    const now = today();
    if (activeLoans.some(loan => loan.due_date < now)) {
      return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
    }
    if (activeLoans.length >= 3) {
      return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
    }

    const borrowed = loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
    if (borrowed >= book.copies) {
      return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
    }

    const maxNumber = loans.reduce((max, loan) => Math.max(max, Number(loan.code.slice(2))), 0);
    const code = `PM${String(maxNumber + 1).padStart(3, '0')}`;
    const dueDate = addDays(now, 14);
    loans.push({
      code,
      book: book.code,
      reader: reader.code,
      borrow_date: now,
      due_date: dueDate,
      return_date: null,
    });
    writeData('loans', loans);
    return {
      code: 0,
      lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
    };
  }

  if (command === 'return') {
    const loanInput = args[0] ? args[0].trim() : '';
    if (!loanInput) {
      return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
    }

    const loans = readData('loans');
    const books = readData('books');
    const loan = loans.find(item => item.code.toUpperCase() === loanInput.toUpperCase());
    if (!loan) return { code: 1, errors: [`Không có phiếu ${loanInput}`] };
    if (loan.return_date !== null) {
      return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
    }

    const now = today();
    loan.return_date = now;
    writeData('loans', loans);
    const book = books.find(item => item.code === loan.book);
    let result = `Đã trả phiếu ${loan.code}: ${book.code} của ${loan.reader}`;
    if (loan.due_date < now) {
      result += ` (trễ ${daysBetween(loan.due_date, now)} ngày)`;
    }
    return { code: 0, lines: [result] };
  }

  if (command === 'overdue') {
    const loans = readData('loans');
    const now = today();
    const overdue = loans
      .filter(loan => loan.return_date === null && loan.due_date < now)
      .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
    if (!overdue.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };

    const lines = overdue.map(loan =>
      `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, now)} ngày`
    );
    return { code: 0, lines };
  }

  if (command === 'search') {
    const keywordInput = args.join(' ').trim();
    if (!keywordInput) {
      return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
    }

    const keyword = normalize(keywordInput);
    const books = readData('books');
    const loans = readData('loans');
    const matches = books.filter(book => {
      const fields = [book.code, book.name, book.author];
      return fields.some(field => normalize(field).includes(keyword));
    });
    if (!matches.length) {
      return { code: 1, errors: [`Không tìm thấy sách khớp từ khóa: ${keywordInput}`] };
    }

    const lines = matches.map(book => {
      const borrowed = loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
      return `${book.code} | ${book.name} | ${book.author} | còn ${book.copies - borrowed}/${book.copies}`;
    });
    return { code: 0, lines };
  }

  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
