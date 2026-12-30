// Lists active bookings that overlap in the same room. Reads only, changes nothing.
import {db} from '../server/db.js';

const overlaps = db
  .prepare(
    `SELECT a.id AS firstId, b.id AS secondId, a.room_id AS roomId, a.date,
            a.start_time || '-' || a.end_time AS firstSlot, b.start_time || '-' || b.end_time AS secondSlot
     FROM bookings a
     JOIN bookings b ON a.room_id = b.room_id AND a.date = b.date AND a.id < b.id
       AND a.start_time < b.end_time AND a.end_time > b.start_time
     WHERE a.status = 'booked' AND b.status = 'booked'`,
  )
  .all();

console.table(overlaps);
console.log(`${overlaps.length} overlapping pair(s)`);
