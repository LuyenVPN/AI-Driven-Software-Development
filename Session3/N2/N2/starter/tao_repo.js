// Bài N2 - dựng repo todo-n2 ở trạng thái trước khi giao việc, để thử các lệnh (chạy trong N2/starter):  node tao_repo.js
// Dựng lại từ đầu:  node tao_repo.js --lam-lai
'use strict';
const path = require('path');
const M = require(path.join(__dirname, '..', '..', 'cong_cu', 'du_an_mau.js'));

M.taoRepo(path.join(__dirname, '..', 'todo-n2'), [M.COMMIT_GOC], { 'ban_luu.txt': M.BAN_LUU });
