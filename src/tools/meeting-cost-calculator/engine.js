export const MEETING_HISTORY_KEY = 'simple-online-tools:meeting-cost-history:v1';
export const MAX_HISTORY_ITEMS = 50;

function finiteNonNegative(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

export function calculateMeetingCosts({
  participants = [],
  durationMinutes = 0,
  prepMinutes = 0,
  followupMinutes = 0,
  overheadPercent = 0,
  additionalExpenses = 0
} = {}) {
  const safeParticipants = Array.isArray(participants) ? participants : [];
  const participantCount = safeParticipants.reduce((sum, person) => {
    const count = Math.floor(finiteNonNegative(person?.count, 1));
    return sum + Math.max(1, count);
  }, 0);
  const combinedHourlyRate = safeParticipants.reduce((sum, person) => {
    const count = Math.max(1, Math.floor(finiteNonNegative(person?.count, 1)));
    return sum + finiteNonNegative(person?.hourlyRate) * count;
  }, 0);

  const meetingMinutes = finiteNonNegative(durationMinutes);
  const preparationMinutes = finiteNonNegative(prepMinutes);
  const followUpMinutes = finiteNonNegative(followupMinutes);
  const extraMinutes = preparationMinutes + followUpMinutes;
  const meetingTimeCost = combinedHourlyRate * meetingMinutes / 60;
  const extraTimeCost = combinedHourlyRate * extraMinutes / 60;
  const baseStaffTimeCost = meetingTimeCost + extraTimeCost;
  const safeOverheadPercent = finiteNonNegative(overheadPercent);
  const overheadCost = baseStaffTimeCost * safeOverheadPercent / 100;
  const safeAdditionalExpenses = finiteNonNegative(additionalExpenses);
  const staffTimeCost = baseStaffTimeCost + overheadCost;
  const totalCost = staffTimeCost + safeAdditionalExpenses;

  return {
    participantCount,
    combinedHourlyRate,
    costPerMinute: combinedHourlyRate / 60,
    meetingTimeCost,
    extraTimeCost,
    baseStaffTimeCost,
    overheadPercent: safeOverheadPercent,
    overheadCost,
    additionalExpenses: safeAdditionalExpenses,
    staffTimeCost,
    totalCost,
    durationMinutes: meetingMinutes,
    extraMinutes
  };
}

export function calculateRecurringProjection(perMeetingCost, occurrencesPerWeek, weeksPerYear) {
  const cost = finiteNonNegative(perMeetingCost);
  const occurrences = finiteNonNegative(occurrencesPerWeek);
  const weeks = finiteNonNegative(weeksPerYear);
  const weeklyCost = cost * occurrences;
  const annualCost = weeklyCost * weeks;
  return {
    occurrencesPerWeek: occurrences,
    weeksPerYear: weeks,
    perMeetingCost: cost,
    weeklyCost,
    monthlyAverageCost: annualCost / 12,
    annualCost
  };
}

export function calculateMeetingROI(totalCost, estimatedValue) {
  const cost = finiteNonNegative(totalCost);
  if (estimatedValue === null || estimatedValue === undefined || estimatedValue === '') return null;
  const value = Number(estimatedValue);
  if (!Number.isFinite(value) || value < 0 || cost <= 0) return null;
  const netValue = value - cost;
  return {
    estimatedValue: value,
    totalCost: cost,
    netValue,
    roiPercent: netValue / cost * 100
  };
}

export function readMeetingHistory(storage) {
  try {
    const targetStorage = storage === undefined ? globalThis.localStorage : storage;
    const raw = targetStorage?.getItem(MEETING_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(item => item && typeof item === 'object' && Number.isFinite(Number(item.totalCost)))
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

export function writeMeetingHistory(history, storage) {
  try {
    const targetStorage = storage === undefined ? globalThis.localStorage : storage;
    if (!targetStorage || typeof targetStorage.setItem !== 'function') return false;
    const safeHistory = Array.isArray(history) ? history.slice(0, MAX_HISTORY_ITEMS) : [];
    targetStorage.setItem(MEETING_HISTORY_KEY, JSON.stringify(safeHistory));
    return true;
  } catch {
    return false;
  }
}

function csvCell(value) {
  let text = String(value ?? '');
  if (/^[\s]*[=+@-]/.test(text) || /^[\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function buildMeetingHistoryCsv(history = []) {
  const headers = [
    'Date',
    'Meeting',
    'Currency',
    'Duration (minutes)',
    'Participants',
    'Preparation minutes per person',
    'Follow-up minutes per person',
    'Overhead (%)',
    'Combined hourly rate',
    'Meeting time cost',
    'Preparation and follow-up cost',
    'Overhead cost',
    'Additional expenses',
    'Total cost',
    'Estimated value',
    'Net value',
    'ROI (%)'
  ];
  const rows = (Array.isArray(history) ? history : []).map(item => {
    const participants = Array.isArray(item.participants)
      ? item.participants.map(person => {
          const count = Math.max(1, Math.floor(finiteNonNegative(person.count, 1)));
          return count + ' × ' + String(person.name ?? 'Participant') + ' (' + finiteNonNegative(person.hourlyRate) + '/hour)';
        }).join('; ')
      : '';
    const roi = calculateMeetingROI(item.totalCost, item.estimatedValue);
    return [
      item.savedAt,
      item.title,
      item.currency,
      item.durationMinutes,
      participants,
      item.prepMinutes ?? '',
      item.followupMinutes ?? '',
      item.overheadPercent ?? '',
      item.combinedHourlyRate,
      item.meetingTimeCost,
      item.extraTimeCost,
      item.overheadCost,
      item.additionalExpenses,
      item.totalCost,
      item.estimatedValue ?? '',
      roi?.netValue ?? '',
      roi?.roiPercent ?? ''
    ];
  });
  return [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n');
}
