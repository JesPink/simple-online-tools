import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMeetingCosts,
  calculateRecurringProjection,
  calculateMeetingROI,
  buildMeetingHistoryCsv,
  readMeetingHistory,
  writeMeetingHistory,
  MEETING_HISTORY_KEY
} from '../src/tools/meeting-cost-calculator/engine.js';

test('calculates attendee groups, meeting time, preparation, overhead, and expenses', () => {
  const result = calculateMeetingCosts({
    participants: [
      { name: 'Manager', hourlyRate: 60, count: 2 },
      { name: 'Designer', hourlyRate: 30, count: 3 }
    ],
    durationMinutes: 60,
    prepMinutes: 10,
    followupMinutes: 5,
    overheadPercent: 20,
    additionalExpenses: 25
  });

  assert.equal(result.participantCount, 5);
  assert.equal(result.combinedHourlyRate, 210);
  assert.equal(result.meetingTimeCost, 210);
  assert.equal(result.extraTimeCost, 52.5);
  assert.equal(result.overheadCost, 52.5);
  assert.equal(result.additionalExpenses, 25);
  assert.equal(result.totalCost, 340);
});

test('supports zero-rate participants and zero duration without NaN', () => {
  const result = calculateMeetingCosts({
    participants: [{ hourlyRate: 0, count: 2 }],
    durationMinutes: 0
  });
  assert.equal(result.participantCount, 2);
  assert.equal(result.combinedHourlyRate, 0);
  assert.equal(result.totalCost, 0);
  assert.ok(Number.isFinite(result.totalCost));
});

test('ignores invalid negative and non-finite numeric inputs safely', () => {
  const result = calculateMeetingCosts({
    participants: [{ hourlyRate: -10, count: 1 }, { hourlyRate: Infinity, count: 2 }],
    durationMinutes: -30,
    prepMinutes: -5,
    overheadPercent: -20,
    additionalExpenses: -10
  });
  assert.equal(result.combinedHourlyRate, 0);
  assert.equal(result.totalCost, 0);
});

test('converts annual salary to hourly rate using a configurable annual-hours divisor', () => {
  const annualSalary = 104000;
  const annualHours = 2080;
  const hourlyRate = annualSalary / annualHours;
  assert.equal(hourlyRate, 50);
  assert.equal(calculateMeetingCosts({
    participants: [{ hourlyRate, count: 2 }],
    durationMinutes: 60
  }).totalCost, 100);
});

test('projects weekly, monthly-average, and annual recurring costs', () => {
  const result = calculateRecurringProjection(100, 2, 52);
  assert.equal(result.perMeetingCost, 100);
  assert.equal(result.weeklyCost, 200);
  assert.equal(result.annualCost, 10400);
  assert.equal(result.monthlyAverageCost, 10400 / 12);
});

test('calculates ROI only when the user supplies a valid value and cost is positive', () => {
  assert.deepEqual(calculateMeetingROI(100, 500), {
    estimatedValue: 500,
    totalCost: 100,
    netValue: 400,
    roiPercent: 400
  });
  assert.equal(calculateMeetingROI(0, 500), null);
  assert.equal(calculateMeetingROI(100, ''), null);
  assert.equal(calculateMeetingROI(100, -1), null);
});

test('stores and reads meeting history with malformed storage handled safely', () => {
  const data = new Map();
  const storage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value)
  };
  const history = [{ title: 'Weekly sync', totalCost: 125, currency: 'USD' }];
  assert.equal(writeMeetingHistory(history, storage), true);
  assert.equal(data.has(MEETING_HISTORY_KEY), true);
  assert.deepEqual(readMeetingHistory(storage), history);

  const brokenStorage = { getItem: () => '{broken', setItem: () => {} };
  assert.deepEqual(readMeetingHistory(brokenStorage), []);
});

test('exports CSV with quoted cells and spreadsheet-formula injection protection', () => {
  const csv = buildMeetingHistoryCsv([{
    savedAt: '2026-11-30T10:00:00.000Z',
    title: '=HYPERLINK("https://example.com","click")',
    currency: 'USD',
    durationMinutes: 30,
    prepMinutes: 10,
    followupMinutes: 5,
    overheadPercent: 20,
    participants: [{ name: 'Alex, "A"', hourlyRate: 60, count: 2 }],
    combinedHourlyRate: 120,
    meetingTimeCost: 60,
    extraTimeCost: 0,
    overheadCost: 0,
    additionalExpenses: 0,
    totalCost: 60,
    estimatedValue: 100
  }]);
  assert.match(csv, /"'=HYPERLINK/);
  assert.match(csv, /Alex, ""A""/);
  assert.match(csv, /ROI \(%\)/);
  assert.match(csv, /Preparation minutes per person/);
  assert.match(csv, /Follow-up minutes per person/);
  assert.match(csv, /Overhead \\(%\\)/);
});

test('handles unavailable default browser storage without throwing', () => {
  assert.deepEqual(readMeetingHistory(), []);
  assert.equal(writeMeetingHistory([]), typeof globalThis.localStorage === 'undefined' ? false : true);
});
