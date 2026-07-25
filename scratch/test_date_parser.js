const DB = require('better-sqlite3');
const db = new DB('data/db.sqlite');

function parseLogDate(createdAtStr) {
  if (!createdAtStr) return { dateStr: '', monthStr: '', dateObj: null };

  let dateObj = new Date(createdAtStr);

  if (isNaN(dateObj.getTime())) {
    const match = String(createdAtStr).trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (match) {
      const day = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1;
      const year = parseInt(match[3], 10);
      dateObj = new Date(year, month, day);
    }
  }

  if (!dateObj || isNaN(dateObj.getTime())) {
    const cleanStr = String(createdAtStr).split('T')[0].split(' ')[0];
    return { dateStr: cleanStr, monthStr: cleanStr.substring(0, 7), dateObj: null };
  }

  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');

  const dateStr = `${year}-${month}-${day}`;
  const monthStr = `${year}-${month}`;

  return { dateStr, monthStr, dateObj };
}

const rows = db.prepare('SELECT id, clientName, createdAt FROM provisioning_logs').all();
console.log(`Testing date parsing on ${rows.length} rows...`);

let successCount = 0;
let todayCount = 0;

const now = new Date();
const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
console.log('Today local dateStr:', todayStr);

rows.forEach(r => {
  const { dateStr, monthStr, dateObj } = parseLogDate(r.createdAt);
  if (dateStr && dateStr.length === 10) {
    successCount++;
  } else {
    console.error(`Failed row ${r.id}: createdAt="${r.createdAt}" => parsed dateStr="${dateStr}"`);
  }

  if (dateStr === todayStr) {
    todayCount++;
  }
});

console.log(`Successfully parsed ${successCount}/${rows.length} dates.`);
console.log(`Found ${todayCount} accounts matching today (${todayStr}).`);
