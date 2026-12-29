import assert from 'node:assert/strict';
import test from 'node:test';
import {calendarDays,dateLabel,parseDate,shiftMonth} from '../src/features/drivers/driver-date-model.ts';

test('date-only values display dd/mm/yyyy without timezone conversion',()=>{
 assert.equal(dateLabel('2026-12-29'),'29/12/2026');
 assert.equal(dateLabel('2000-02-29'),'29/02/2000');
 for(const value of ['', '2025-02-29','2026-04-31','2026-13-01'])assert.equal(parseDate(value),null);
});
test('calendar has Monday-first complete weeks with leap days and stable ISO values',()=>{
 const days=calendarDays(2024,1);
 assert.equal(days.length,42);assert.equal(days[0].iso,'2024-01-29');assert.equal(days[3].iso,'2024-02-01');
 assert.equal(days.filter(day=>day.current).length,29);
 assert.equal(calendarDays(2026,11).filter(day=>day.current).length,31);
});
test('month navigation crosses years and stays inside the supported ISO year range',()=>{
 assert.deepEqual(shiftMonth(2026,11,1),{year:2027,month:0});
 assert.deepEqual(shiftMonth(2026,0,-1),{year:2025,month:11});
 assert.deepEqual(shiftMonth(1,0,-1),{year:1,month:0});
 assert.deepEqual(shiftMonth(9999,11,1),{year:9999,month:11});
});
