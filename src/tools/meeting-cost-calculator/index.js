import {
  calculateMeetingCosts,
  calculateRecurringProjection,
  calculateMeetingROI,
  readMeetingHistory,
  writeMeetingHistory,
  buildMeetingHistoryCsv,
  MEETING_HISTORY_KEY
} from './engine.js';

export function render() {
  return `
    <div class="meeting-cost-calculator-tool">
      <div class="tool-container">
        <div class="tool-interface">
          <div class="tool-main">
            <section class="form-section">
              <div class="section-title">Meeting Setup</div>
              <div class="form-group">
                <label for="meeting-title">Meeting name <span class="optional-label">(optional)</span></label>
                <input type="text" id="meeting-title" maxlength="100" placeholder="e.g., Weekly product review" />
              </div>
              <div class="form-group">
                <label for="currency-select">Currency</label>
                <select id="currency-select">
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                  <option value="JPY">JPY — Japanese Yen</option>
                  <option value="CAD">CAD — Canadian Dollar</option>
                  <option value="AUD">AUD — Australian Dollar</option>
                  <option value="CHF">CHF — Swiss Franc</option>
                  <option value="CNY">CNY — Chinese Yuan</option>
                  <option value="INR">INR — Indian Rupee</option>
                  <option value="BRL">BRL — Brazilian Real</option>
                  <option value="MXN">MXN — Mexican Peso</option>
                  <option value="SGD">SGD — Singapore Dollar</option>
                  <option value="HKD">HKD — Hong Kong Dollar</option>
                  <option value="NZD">NZD — New Zealand Dollar</option>
                  <option value="KRW">KRW — South Korean Won</option>
                  <option value="THB">THB — Thai Baht</option>
                  <option value="VND">VND — Vietnamese Dong</option>
                  <option value="ILS">ILS — Israeli New Shekel</option>
                  <option value="ZAR">ZAR — South African Rand</option>
                  <option value="AED">AED — UAE Dirham</option>
                  <option value="SAR">SAR — Saudi Riyal</option>
                  <option value="PHP">PHP — Philippine Peso</option>
                  <option value="IDR">IDR — Indonesian Rupiah</option>
                  <option value="MYR">MYR — Malaysian Ringgit</option>
                  <option value="PLN">PLN — Polish Zloty</option>
                  <option value="SEK">SEK — Swedish Krona</option>
                  <option value="NOK">NOK — Norwegian Krone</option>
                  <option value="DKK">DKK — Danish Krone</option>
                  <option value="TRY">TRY — Turkish Lira</option>
                  <option value="UAH">UAH — Ukrainian Hryvnia</option>
                  <option value="NGN">NGN — Nigerian Naira</option>
                  <option value="EGP">EGP — Egyptian Pound</option>
                </select>
                <small class="currency-help">Choose one currency for every rate and expense. This changes display formatting only; it does not convert amounts.</small>
              </div>

              <div class="section-title">Add Attendees or Role Groups</div>
              <div class="form-group">
                <label for="participant-name">Person or role</label>
                <input type="text" id="participant-name" maxlength="80" placeholder="e.g., Product manager" />
              </div>
              <div class="meeting-input-grid">
                <div class="form-group">
                  <label for="rate-basis">Pay basis</label>
                  <select id="rate-basis">
                    <option value="hourly">Hourly rate</option>
                    <option value="annual">Annual salary</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="hourly-rate" id="rate-input-label">Hourly rate (per person)</label>
                  <input type="number" id="hourly-rate" placeholder="e.g., 50" min="0" step="0.01" inputmode="decimal" />
                </div>
                <div class="form-group">
                  <label for="participant-count">Number of people</label>
                  <input type="number" id="participant-count" value="1" min="1" max="1000" step="1" inputmode="numeric" />
                </div>
              </div>
              <div class="form-group" id="annual-hours-group" hidden>
                <label for="annual-hours">Paid working hours per year</label>
                <input type="number" id="annual-hours" value="2080" min="1" max="8784" step="1" inputmode="numeric" />
                <small>Annual salary is divided by this value to estimate an hourly rate. Change it to match your organization's working schedule.</small>
              </div>
              <div class="form-actions">
                <button class="btn btn-primary" id="add-participant-btn" type="button">Add attendee group</button>
              </div>
              <div class="form-section participant-section" id="participants-section" hidden>
                <div class="section-title">Attendees and Rates</div>
                <div id="participants-list" aria-live="polite"></div>
              </div>

              <div class="section-title">Live Meeting Timer</div>
              <p class="section-help">Set attendee rates and cost assumptions before starting. These inputs lock during a timed meeting so its saved calculation uses one consistent set of values; reset the timer to change them.</p>
              <div class="meeting-controls">
                <div class="timer-display" aria-live="off">
                  <div class="timer-time" id="timer-display">00:00:00</div>
                  <div class="timer-cost" id="cost-display">$0</div>
                  <div class="timer-caption" id="timer-caption">Add attendees to estimate the meeting cost.</div>
                </div>
                <div class="form-actions meeting-timer-actions">
                  <button class="btn btn-primary" id="start-timer-btn" type="button">Start meeting</button>
                  <button class="btn btn-secondary" id="pause-timer-btn" type="button" disabled>Pause</button>
                  <button class="btn btn-secondary" id="finish-meeting-btn" type="button" disabled>Finish &amp; save</button>
                  <button class="btn btn-secondary" id="reset-timer-btn" type="button" disabled>Reset timer</button>
                </div>
              </div>
              <p class="meeting-status" id="meeting-status" role="status" aria-live="polite"></p>
            </section>

            <section class="form-section">
              <div class="section-title">Cost Assumptions</div>
              <p class="section-help">Optional inputs make the estimate more complete. Nothing is added unless you enter it.</p>
              <div class="meeting-input-grid">
                <div class="form-group">
                  <label for="prep-minutes">Preparation time per person (minutes)</label>
                  <input type="number" id="prep-minutes" value="0" min="0" max="1440" step="1" inputmode="numeric" />
                </div>
                <div class="form-group">
                  <label for="followup-minutes">Follow-up time per person (minutes)</label>
                  <input type="number" id="followup-minutes" value="0" min="0" max="1440" step="1" inputmode="numeric" />
                </div>
                <div class="form-group">
                  <label for="overhead-percent">Employer overhead (%)</label>
                  <input type="number" id="overhead-percent" value="0" min="0" max="1000" step="0.1" inputmode="decimal" />
                  <small>Optional percentage for benefits, payroll taxes, or other labor overhead. Default is 0%—no multiplier is assumed.</small>
                </div>
                <div class="form-group">
                  <label for="additional-expenses">Other expenses per meeting</label>
                  <input type="number" id="additional-expenses" value="0" min="0" step="0.01" inputmode="decimal" />
                  <small>For example, room, catering, or software costs, in the selected currency.</small>
                </div>
              </div>
            </section>

            <section class="form-section">
              <div class="section-title">Recurring Meeting Forecast</div>
              <p class="section-help">Estimate the cost of a repeating meeting before committing to a schedule. Forecasts use the planned duration below, not the live timer.</p>
              <div class="meeting-input-grid">
                <div class="form-group">
                  <label for="planned-duration">Planned meeting duration (minutes)</label>
                  <input type="number" id="planned-duration" value="60" min="1" max="10080" step="1" inputmode="numeric" />
                </div>
                <div class="form-group">
                  <label for="occurrences-per-week">Meetings per week</label>
                  <input type="number" id="occurrences-per-week" value="1" min="0" max="100" step="1" inputmode="numeric" />
                </div>
                <div class="form-group">
                  <label for="weeks-per-year">Weeks per year</label>
                  <input type="number" id="weeks-per-year" value="52" min="0" max="52" step="1" inputmode="numeric" />
                </div>
              </div>
            </section>

            <section class="form-section">
              <div class="section-title">Optional Meeting Value Estimate</div>
              <div class="form-group">
                <label for="estimated-value">Estimated value created by this meeting</label>
                <input type="number" id="estimated-value" min="0" step="0.01" inputmode="decimal" placeholder="Enter a value to calculate estimated ROI" />
                <small>Use your own estimate of financial value or avoided cost. The calculator does not invent or verify business benefits.</small>
              </div>
            </section>
          </div>

          <aside class="tool-results">
            <div class="section-title">Meeting Cost Analysis</div>
            <div class="results-content">
              <div id="results-container">
                <p class="placeholder-text">Add attendees to see meeting cost, cost per minute, and recurring projections.</p>
              </div>
              <div class="meeting-summary-actions">
                <button class="btn btn-secondary" id="copy-summary-btn" type="button" disabled>Copy cost summary</button>
              </div>
            </div>
            <section class="meeting-history-section">
              <div class="section-title">Saved Meeting History</div>
              <p class="section-help">Saved records include meeting names, attendee labels, pay rates, and costs. They stay in this browser on this device; clear history on shared devices.</p>
              <div id="history-container">
                <p class="placeholder-text">Finished meetings you save will appear here.</p>
              </div>
              <div class="form-actions history-actions">
                <button class="btn btn-secondary" id="export-history-btn" type="button" disabled>Export history CSV</button>
                <button class="btn btn-secondary" id="clear-history-btn" type="button" disabled>Clear history</button>
              </div>
            </section>
          </aside>
        </div>

        <div class="seo-content">
          <h2>Calculate the Cost of a Meeting in Real Time</h2>
          <p>Use this meeting cost calculator to estimate employee time costs before a meeting or watch the total increase while a meeting runs. Add individual attendees or role groups, enter hourly rates or annual salaries, and choose a currency. The live meeting cost timer tracks elapsed time, while the cost analysis shows the combined hourly rate, cost per minute, and estimated total.</p>
          <p>For a broader estimate, add preparation and follow-up time, an optional employer overhead percentage, and other meeting expenses. You can also forecast a recurring meeting's weekly, monthly-average, and annual cost, save completed meetings in your browser, and export the history as CSV.</p>

          <h2>Meeting Time Cost Calculator: Formula and Cost per Minute</h2>
          <p>The basic calculation multiplies the combined hourly cost of everyone attending by the meeting duration:</p>
          <p><strong>Combined hourly rate</strong> = the sum of each attendee group's hourly rate multiplied by its headcount.</p>
          <p><strong>Meeting time cost</strong> = combined hourly rate × meeting minutes ÷ 60.</p>
          <p><strong>Total estimated cost</strong> = meeting time cost + preparation and follow-up time + optional overhead + other expenses.</p>
          <p>For example, a meeting with two people at $60 per hour and three people at $30 per hour has a combined rate of $210 per hour. A 30-minute meeting costs $105 in attendee time before any optional preparation, overhead, or additional expenses.</p>

          <h2>Employee Meeting Cost Calculator: Hourly Rates or Annual Salaries</h2>
          <p>Enter an hourly rate for each person or role group, or switch the pay basis to annual salary. When you enter an annual salary, the calculator divides it by the paid working hours per year you specify. The default is 2,080 hours (40 hours per week × 52 weeks), but you can change the divisor to reflect a different work schedule.</p>
          <p>Use rates that represent the same currency selected in the calculator. Salary conversion is an arithmetic estimate, not payroll advice. It does not automatically add employer taxes, benefits, bonuses, paid leave, or overhead.</p>

          <h2>Include Preparation, Follow-Up, and Employer Overhead</h2>
          <p>Meeting work can extend beyond the time spent in the room. Add preparation minutes and follow-up minutes per attendee to include that staff time in the estimate. If you want to account for employer costs beyond base pay, enter an overhead percentage. The default is zero, so the calculator does not apply an unsupported multiplier.</p>
          <p>You can also enter a fixed amount for other expenses such as room hire, catering, or meeting software. These additional expenses are added once per meeting and use the selected currency.</p>

          <h2>Forecast Weekly, Monthly, and Annual Meeting Costs</h2>
          <p>Set a planned meeting duration, the number of occurrences per week, and the number of weeks per year. The calculator estimates the cost per meeting, weekly total, average monthly cost, and annual total using your current attendee rates and cost assumptions. The forecast is a scenario, not a prediction that the meeting will occur exactly as scheduled.</p>
          <p>For a recurring meeting, compare different durations or attendee groups to understand how schedule changes affect the projected cost. The calculator does not connect to calendars or automatically detect attendance.</p>
          <h3>Worked example: weekly meeting cost over a year</h3>
          <p>Suppose four employees each have an hourly rate of $50 and attend a 30-minute meeting twice a week for 48 weeks. Their combined hourly rate is $200, so each meeting costs $100 in attendee time. That is $200 per week and $9,600 per year ($200 × 2 meetings × 48 weeks), or an average of $800 per month ($9,600 ÷ 12). This example excludes preparation, follow-up, overhead, and other expenses; add those separately when they apply.</p>

          <h2>Meeting ROI Calculator: Estimate Value Against Cost</h2>
          <p>If you can estimate the financial value created or costs avoided by a meeting, enter that amount to compare it with the estimated meeting cost. The calculator reports net value (estimated value minus meeting cost) and estimated ROI:</p>
          <p><strong>Net value</strong> = estimated meeting value − total meeting cost.</p>
          <p><strong>Estimated ROI</strong> = (net value ÷ total meeting cost) × 100.</p>
          <p>ROI is only as reliable as the value and cost assumptions you enter. The calculator does not measure meeting quality, verify business outcomes, or decide whether a meeting should be held. A meeting can be worthwhile for non-financial reasons even when its estimated financial ROI is negative.</p>

          <h2>Meeting Cost Tracker: Save and Export History</h2>
          <p>Select Finish &amp; save when a timed meeting ends to store its date, duration, attendee groups, currency, and cost breakdown in this browser. You can export saved records as a CSV file for spreadsheet analysis or clear the local history at any time. History is stored locally on the current device and is not synchronized between browsers or devices.</p>

          <h2>How to Use the Live Meeting Cost Timer</h2>
          <ol>
            <li><strong>Set the meeting details:</strong> Add an optional meeting name and select the currency used for all rates and expenses.</li>
            <li><strong>Add attendees:</strong> Enter each person's or role group's hourly rate or annual salary, then set the number of people in that group.</li>
            <li><strong>Review cost assumptions:</strong> Optionally add preparation time, follow-up time, employer overhead, or other expenses.</li>
            <li><strong>Start the timer:</strong> Select Start meeting when the meeting begins. The elapsed time and estimated cost update while it runs.</li>
            <li><strong>Pause or resume:</strong> Pause for a break and resume without losing the elapsed time already recorded.</li>
            <li><strong>Finish and save:</strong> Select Finish &amp; save to store the completed meeting in local browser history.</li>
            <li><strong>Review forecasts and export:</strong> Compare recurring costs, enter an estimated meeting value if useful, and export saved history as CSV.</li>
          </ol>

          <h2>Frequently Asked Questions</h2>
          <h3>How do you calculate the cost of a meeting?</h3>
          <p>Multiply each attendee's hourly rate by the meeting duration, then add the attendee groups together. Optional preparation, follow-up, employer overhead, and other expenses can be included separately.</p>
          <h3>Can I calculate meeting costs from employee salaries?</h3>
          <p>Yes. Choose Annual salary, enter the annual amount, and set the paid working hours per year used to convert it to an hourly rate. The default divisor is 2,080 hours.</p>
          <h3>Can I calculate the cost of a recurring meeting?</h3>
          <p>Yes. Enter a planned duration, meetings per week, and weeks per year to estimate per-meeting, weekly, average monthly, and annual costs.</p>
          <h3>Does the calculator include benefits and overhead?</h3>
          <p>Only if you enter an overhead percentage. The default is zero, and no automatic benefits or payroll multiplier is applied.</p>
          <h3>Can I calculate meeting ROI?</h3>
          <p>Yes. Enter your own estimate of the value created or costs avoided. The calculator compares that amount with meeting cost to show estimated net value and ROI; it does not verify the value input.</p>
          <h3>Where is meeting history stored?</h3>
          <p>Saved records include meeting titles, attendee or role names, pay rates, headcounts, duration, currency, and cost breakdowns. They stay in local browser storage on this device and are not uploaded to an account or synchronized to another device. Clear history when using a shared device, or export a CSV if you need a separate copy.</p>
          <h3>Does the currency selector convert exchange rates?</h3>
          <p>No. It changes number and currency formatting only. Enter all hourly rates and additional expenses in the currency you selected.</p>

          <h2>Use Meeting Costs to Support Better Planning</h2>
          <p>A cost estimate can make the time investment of a meeting easier to see, compare, and discuss. Use it alongside the meeting's purpose, attendees, decisions, and outcomes—not as a standalone measure of whether the meeting is valuable.</p>
        </div>
      </div>
    </div>
  `;
}

export async function init() {
  const $ = id => document.getElementById(id);
  const meetingTitleInput = $('meeting-title');
  const currencySelect = $('currency-select');
  const participantNameInput = $('participant-name');
  const rateBasisSelect = $('rate-basis');
  const rateInput = $('hourly-rate');
  const participantCountInput = $('participant-count');
  const annualHoursInput = $('annual-hours');
  const annualHoursGroup = $('annual-hours-group');
  const rateInputLabel = $('rate-input-label');
  const addParticipantBtn = $('add-participant-btn');
  const participantsSection = $('participants-section');
  const participantsList = $('participants-list');
  const startTimerBtn = $('start-timer-btn');
  const pauseTimerBtn = $('pause-timer-btn');
  const finishMeetingBtn = $('finish-meeting-btn');
  const resetTimerBtn = $('reset-timer-btn');
  const timerDisplay = $('timer-display');
  const costDisplay = $('cost-display');
  const timerCaption = $('timer-caption');
  const resultsContainer = $('results-container');
  const meetingStatus = $('meeting-status');
  const copySummaryBtn = $('copy-summary-btn');
  const historyContainer = $('history-container');
  const exportHistoryBtn = $('export-history-btn');
  const clearHistoryBtn = $('clear-history-btn');

  let participants = [];
  let participantSequence = 0;
  let timerInterval = null;
  let startedAt = null;
  let elapsedMilliseconds = 0;
  let hasStarted = false;
  let isRunning = false;
  let isPaused = false;
  let isFinished = false;
  let history = readMeetingHistory();

  const numberValue = (id, fallback = 0) => {
    const input = $(id);
    if (!input || input.value.trim() === '') return fallback;
    const value = Number(input.value);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  };

  function formatCurrency(amount, currencyOverride = currencySelect.value || 'USD') {
    const currency = currencyOverride || 'USD';
    try {
      return new Intl.NumberFormat(globalThis.navigator?.language || 'en-US', {
        style: 'currency',
        currency
      }).format(Number.isFinite(amount) ? amount : 0);
    } catch {
      return Number(amount || 0).toFixed(2) + ' ' + currency;
    }
  }

  function formatTime(milliseconds) {
    const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    return [hours, minutes, remainder].map(value => String(value).padStart(2, '0')).join(':');
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]);
  }

  function getElapsedMilliseconds() {
    return isRunning && startedAt !== null
      ? elapsedMilliseconds + (Date.now() - startedAt)
      : elapsedMilliseconds;
  }

  function getAssumptions() {
    return {
      prepMinutes: numberValue('prep-minutes'),
      followupMinutes: numberValue('followup-minutes'),
      overheadPercent: numberValue('overhead-percent'),
      additionalExpenses: numberValue('additional-expenses')
    };
  }

  function calculateForDuration(durationMinutes) {
    return calculateMeetingCosts({
      participants,
      durationMinutes,
      ...getAssumptions()
    });
  }

  function updateRateInputMode() {
    const annual = rateBasisSelect.value === 'annual';
    rateInputLabel.textContent = annual ? 'Annual salary (per person)' : 'Hourly rate (per person)';
    rateInput.placeholder = annual ? 'e.g., 75000' : 'e.g., 50';
    rateInput.step = annual ? '1' : '0.01';
    annualHoursGroup.hidden = !annual;
  }

  function renderParticipants() {
    const locked = hasStarted;
    participantNameInput.disabled = locked;
    rateBasisSelect.disabled = locked;
    rateInput.disabled = locked;
    participantCountInput.disabled = locked;
    annualHoursInput.disabled = locked;
    addParticipantBtn.disabled = locked;

    if (participants.length === 0) {
      participantsSection.hidden = true;
      participantsList.innerHTML = '';
      return;
    }

    participantsSection.hidden = false;
    participantsList.innerHTML = participants.map(person => `
      <div class="participant-item">
        <div class="participant-info">
          <span class="participant-name">${escapeHtml(person.name)}</span>
          <span class="participant-rate">${person.count} ${person.count === 1 ? 'person' : 'people'} · ${formatCurrency(person.hourlyRate)}/hour per person</span>
          ${person.rateBasis === 'annual' ? '<span class="participant-rate">' + formatCurrency(person.sourceRate) + ' annual salary ÷ ' + person.annualHours + ' hours/year</span>' : ''}
        </div>
        <button class="btn btn-secondary remove-btn" type="button" data-id="${person.id}" ${locked ? 'disabled' : ''} aria-label="Remove ${escapeHtml(person.name)}">Remove</button>
      </div>
    `).join('');
  }

  function renderHistory() {
    if (history.length === 0) {
      historyContainer.innerHTML = '<p class="placeholder-text">Finished meetings you save will appear here.</p>';
    } else {
      historyContainer.innerHTML = history.map(item => `
        <article class="meeting-history-item">
          <div class="meeting-history-heading">
            <strong>${escapeHtml(item.title || 'Untitled meeting')}</strong>
            <span>${escapeHtml(new Date(item.savedAt).toLocaleString())}</span>
          </div>
          <div class="meeting-history-details">
            <span>${formatTime(Number(item.durationMinutes || 0) * 60000)} · ${Number(item.participantCount || 0)} attendees</span>
            <span>${formatCurrency(Number(item.totalCost || 0), item.currency || 'USD')}</span>
          </div>
        </article>
      `).join('');
    }
    exportHistoryBtn.disabled = history.length === 0;
    clearHistoryBtn.disabled = history.length === 0;
  }

  function updateResults() {
    if (participants.length === 0) {
      resultsContainer.innerHTML = '<p class="placeholder-text">Add attendees to see meeting cost, cost per minute, and recurring projections.</p>';
      costDisplay.textContent = formatCurrency(0);
      timerCaption.textContent = 'Add attendees to estimate the meeting cost.';
      copySummaryBtn.disabled = true;
      return;
    }

    const durationMinutes = hasStarted
      ? getElapsedMilliseconds() / 60000
      : numberValue('planned-duration', 60);
    const metrics = calculateForDuration(durationMinutes);
    const plannedDuration = numberValue('planned-duration', 60);
    const plannedMetrics = calculateForDuration(plannedDuration);
    const recurring = calculateRecurringProjection(
      plannedMetrics.totalCost,
      numberValue('occurrences-per-week', 1),
      numberValue('weeks-per-year', 52)
    );
    const estimatedValueInput = $('estimated-value');
    const roi = calculateMeetingROI(metrics.totalCost, estimatedValueInput.value);
    const isLiveEstimate = hasStarted;
    const costLabel = isFinished ? 'Final meeting cost' : isLiveEstimate ? 'Current meeting cost' : 'Estimated meeting cost';

    costDisplay.textContent = hasStarted ? formatCurrency(metrics.totalCost) : formatCurrency(0);
    timerCaption.textContent = isRunning
      ? 'Live estimate · updates every second'
      : isPaused ? 'Timer paused · cost is held at the paused duration'
      : isFinished ? 'Meeting finished · saved to local history'
      : 'Timer is ready · planned cost is shown in the analysis below';

    const projections = [15, 30, 60, 90, 120].map(minutes => {
      const projection = calculateForDuration(minutes);
      return `<div class="projection-item"><span>${minutes} min</span><strong>${formatCurrency(projection.totalCost)}</strong></div>`;
    }).join('');

    const roiHtml = roi
      ? `
        <div class="roi-panel">
          <h3>Estimated Meeting ROI</h3>
          <div class="roi-grid">
            <div><span>Value entered</span><strong>${formatCurrency(roi.estimatedValue)}</strong></div>
            <div><span>Net value</span><strong>${formatCurrency(roi.netValue)}</strong></div>
            <div><span>Estimated ROI</span><strong>${roi.roiPercent.toFixed(1)}%</strong></div>
          </div>
          <p>Based only on the value and cost assumptions entered. This is not a verified business outcome.</p>
        </div>`
      : `
        <div class="roi-panel">
          <h3>Estimated Meeting ROI</h3>
          <p>Enter an estimated meeting value to compare it with the ${isLiveEstimate ? 'current' : 'planned'} cost. ROI is not calculated when total cost is zero.</p>
        </div>`;

    resultsContainer.innerHTML = `
      <div class="cost-breakdown">
        <div class="cost-stat">
          <div class="stat-label">Attendees</div>
          <div class="stat-value">${metrics.participantCount}</div>
        </div>
        <div class="cost-stat">
          <div class="stat-label">Combined hourly rate</div>
          <div class="stat-value">${formatCurrency(metrics.combinedHourlyRate)}</div>
        </div>
        <div class="cost-stat">
          <div class="stat-label">Base labor cost per minute</div>
          <div class="stat-value">${formatCurrency(metrics.costPerMinute)}</div>
        </div>
        <div class="cost-stat primary">
          <div class="stat-label">${costLabel}</div>
          <div class="stat-value">${formatCurrency(metrics.totalCost)}</div>
        </div>
      </div>
      <div class="cost-detail-panel">
        <h3>Cost Breakdown</h3>
        <div class="projection-grid">
          <div class="projection-item"><span>Meeting time</span><strong>${formatCurrency(metrics.meetingTimeCost)}</strong></div>
          <div class="projection-item"><span>Prep and follow-up</span><strong>${formatCurrency(metrics.extraTimeCost)}</strong></div>
          <div class="projection-item"><span>Employer overhead (${metrics.overheadPercent}%)</span><strong>${formatCurrency(metrics.overheadCost)}</strong></div>
          <div class="projection-item"><span>Other expenses</span><strong>${formatCurrency(metrics.additionalExpenses)}</strong></div>
          <div class="projection-item total"><span>Total estimated cost</span><strong>${formatCurrency(metrics.totalCost)}</strong></div>
        </div>
      </div>
      <div class="projections">
        <h3>Duration Cost Projections</h3>
        <div class="projection-grid">${projections}</div>
      </div>
      <div class="recurring-panel">
        <h3>Recurring Meeting Forecast</h3>
        <p>Based on ${plannedDuration} minutes per meeting, ${recurring.occurrencesPerWeek} meetings per week, and ${recurring.weeksPerYear} weeks per year.</p>
        <div class="projection-grid">
          <div class="projection-item"><span>Per meeting</span><strong>${formatCurrency(recurring.perMeetingCost)}</strong></div>
          <div class="projection-item"><span>Per week</span><strong>${formatCurrency(recurring.weeklyCost)}</strong></div>
          <div class="projection-item"><span>Average per month</span><strong>${formatCurrency(recurring.monthlyAverageCost)}</strong></div>
          <div class="projection-item"><span>Per year</span><strong>${formatCurrency(recurring.annualCost)}</strong></div>
        </div>
      </div>
      ${roiHtml}
    `;
    copySummaryBtn.disabled = false;
  }

  function getCurrentSummary() {
    const durationMinutes = hasStarted
      ? getElapsedMilliseconds() / 60000
      : numberValue('planned-duration', 60);
    const metrics = calculateForDuration(durationMinutes);
    const roi = calculateMeetingROI(metrics.totalCost, $('estimated-value').value);
    const title = meetingTitleInput.value.trim() || 'Untitled meeting';
    const lines = [
      title,
      'Duration: ' + durationMinutes.toFixed(1) + ' minutes',
      'Attendees: ' + metrics.participantCount,
      'Combined hourly rate: ' + formatCurrency(metrics.combinedHourlyRate),
      'Meeting time cost: ' + formatCurrency(metrics.meetingTimeCost),
      'Preparation and follow-up: ' + formatCurrency(metrics.extraTimeCost),
      'Employer overhead: ' + formatCurrency(metrics.overheadCost),
      'Other expenses: ' + formatCurrency(metrics.additionalExpenses),
      'Total estimated cost: ' + formatCurrency(metrics.totalCost)
    ];
    if (roi) {
      lines.push('Estimated value: ' + formatCurrency(roi.estimatedValue));
      lines.push('Estimated net value: ' + formatCurrency(roi.netValue));
      lines.push('Estimated ROI: ' + roi.roiPercent.toFixed(1) + '%');
    }
    lines.push('Currency conversion: not performed');
    return lines.join('\n');
  }

  function updateTimerControls() {
    startTimerBtn.disabled = isRunning;
    pauseTimerBtn.disabled = !isRunning;
    finishMeetingBtn.disabled = !hasStarted || isFinished;
    resetTimerBtn.disabled = !hasStarted && !isFinished;
    startTimerBtn.textContent = isFinished ? 'Start new meeting' : isPaused ? 'Resume meeting' : 'Start meeting';
    renderParticipants();
    const sessionLocked = hasStarted;
    [meetingTitleInput, currencySelect, $('prep-minutes'), $('followup-minutes'), $('overhead-percent'), $('additional-expenses')].forEach(input => {
      input.disabled = sessionLocked;
    });
    $('estimated-value').disabled = isFinished;
  }

  function updateTimerDisplay() {
    const elapsed = getElapsedMilliseconds();
    timerDisplay.textContent = formatTime(elapsed);
    updateResults();
  }

  function startMeeting() {
    if (participants.length === 0) {
      meetingStatus.textContent = 'Add at least one attendee group before starting the timer.';
      participantNameInput.focus();
      return;
    }
    if (isFinished) {
      elapsedMilliseconds = 0;
      hasStarted = false;
      isFinished = false;
      isPaused = false;
    }
    if (isRunning) return;
    startedAt = Date.now();
    isRunning = true;
    isPaused = false;
    hasStarted = true;
    clearInterval(timerInterval);
    timerInterval = window.setInterval(updateTimerDisplay, 1000);
    meetingStatus.textContent = 'Meeting timer is running.';
    updateTimerControls();
    updateTimerDisplay();
  }

  function pauseMeeting() {
    if (!isRunning) return;
    elapsedMilliseconds = getElapsedMilliseconds();
    startedAt = null;
    isRunning = false;
    isPaused = true;
    clearInterval(timerInterval);
    timerInterval = null;
    meetingStatus.textContent = 'Meeting paused. Resume when ready.';
    updateTimerControls();
    updateTimerDisplay();
  }

  function resetMeeting() {
    clearInterval(timerInterval);
    timerInterval = null;
    startedAt = null;
    elapsedMilliseconds = 0;
    hasStarted = false;
    isRunning = false;
    isPaused = false;
    isFinished = false;
    meetingStatus.textContent = 'Timer reset. Your attendee list and saved history are unchanged.';
    timerDisplay.textContent = '00:00:00';
    updateTimerControls();
    updateTimerDisplay();
  }

  function finishMeeting() {
    if (!hasStarted || isFinished) return;
    elapsedMilliseconds = getElapsedMilliseconds();
    clearInterval(timerInterval);
    timerInterval = null;
    startedAt = null;
    isRunning = false;
    isPaused = false;
    isFinished = true;

    const durationMinutes = elapsedMilliseconds / 60000;
    const metrics = calculateForDuration(durationMinutes);
    const estimatedValueInput = $('estimated-value');
    const estimatedValue = estimatedValueInput.value.trim() === ''
      ? null
      : numberValue('estimated-value');
    const record = {
      id: globalThis.crypto?.randomUUID?.() || String(Date.now()) + '-' + history.length,
      savedAt: new Date().toISOString(),
      title: meetingTitleInput.value.trim() || 'Untitled meeting',
      currency: currencySelect.value,
      durationMinutes,
      participantCount: metrics.participantCount,
      prepMinutes: numberValue('prep-minutes'),
      followupMinutes: numberValue('followup-minutes'),
      participants: participants.map(person => ({
        name: person.name,
        hourlyRate: person.hourlyRate,
        count: person.count
      })),
      combinedHourlyRate: metrics.combinedHourlyRate,
      meetingTimeCost: metrics.meetingTimeCost,
      extraTimeCost: metrics.extraTimeCost,
      overheadPercent: metrics.overheadPercent,
      overheadCost: metrics.overheadCost,
      additionalExpenses: metrics.additionalExpenses,
      totalCost: metrics.totalCost,
      estimatedValue
    };
    history = [record, ...history].slice(0, 50);
    const saved = writeMeetingHistory(history);
    meetingStatus.textContent = saved
      ? 'Meeting finished and saved in this browser.'
      : 'Meeting finished, but browser storage is unavailable. Export the history before leaving this page.';
    window.simpleOnlineToolAnalytics?.trackComplete('finish_meeting');
    updateTimerControls();
    updateTimerDisplay();
    renderHistory();
  }

  function downloadHistoryCsv() {
    if (history.length === 0) return;
    const csv = buildMeetingHistoryCsv(history);
    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meeting-cost-history.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.simpleOnlineToolAnalytics?.trackAction('download');
  }

  async function copySummary() {
    const summary = getCurrentSummary();
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const temporary = document.createElement('textarea');
      temporary.value = summary;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.appendChild(temporary);
      temporary.select();
      const copied = document.execCommand('copy');
      temporary.remove();
      if (!copied) {
        meetingStatus.textContent = 'Copy is not available in this browser. Select and copy the summary manually.';
        return;
      }
    }
    meetingStatus.textContent = 'Meeting cost summary copied.';
    window.simpleOnlineToolAnalytics?.trackAction('copy');
  }

  function clearHistory() {
    if (!window.confirm('Clear all meeting history saved in this browser? This cannot be undone.')) return;
    try {
      localStorage.removeItem(MEETING_HISTORY_KEY);
      history = [];
      meetingStatus.textContent = 'Saved meeting history cleared from this browser.';
    } catch {
      meetingStatus.textContent = 'Browser storage could not be cleared. Your saved history is still available.';
    }
    renderHistory();
  }

  function addParticipant() {
    const name = participantNameInput.value.trim();
    const rawRate = rateInput.value.trim();
    const enteredRate = Number(rawRate);
    const count = Number(participantCountInput.value);
    const rateBasis = rateBasisSelect.value;
    const annualHours = Number(annualHoursInput.value);

    if (!name) {
      meetingStatus.textContent = 'Enter a person or role name.';
      participantNameInput.focus();
      return;
    }
    if (rawRate === '' || !Number.isFinite(enteredRate) || enteredRate < 0) {
      meetingStatus.textContent = 'Enter a valid non-negative pay rate or annual salary.';
      rateInput.focus();
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 1000) {
      meetingStatus.textContent = 'Enter a whole-number headcount between 1 and 1,000.';
      participantCountInput.focus();
      return;
    }
    if (rateBasis === 'annual' && (!Number.isInteger(annualHours) || annualHours < 1 || annualHours > 8784)) {
      meetingStatus.textContent = 'Enter paid working hours per year between 1 and 8,784.';
      annualHoursInput.focus();
      return;
    }

    const hourlyRate = rateBasis === 'annual' ? enteredRate / annualHours : enteredRate;
    if (!Number.isFinite(hourlyRate)) {
      meetingStatus.textContent = 'The hourly rate could not be calculated. Check the salary and annual hours.';
      return;
    }

    participantSequence += 1;
    participants.push({
      id: participantSequence,
      name,
      hourlyRate,
      count,
      rateBasis,
      sourceRate: enteredRate,
      annualHours: rateBasis === 'annual' ? annualHours : null
    });
    participantNameInput.value = '';
    rateInput.value = '';
    participantCountInput.value = '1';
    rateBasisSelect.value = 'hourly';
    updateRateInputMode();
    meetingStatus.textContent = name + ' added.';
    updateTimerControls();
    updateResults();
    participantNameInput.focus();
  }

  addParticipantBtn.addEventListener('click', addParticipant);
  participantsList.addEventListener('click', event => {
    const button = event.target.closest('.remove-btn');
    if (!button || hasStarted) return;
    const id = Number(button.dataset.id);
    participants = participants.filter(person => person.id !== id);
    meetingStatus.textContent = 'Attendee group removed.';
    updateTimerControls();
    updateResults();
  });
  rateBasisSelect.addEventListener('change', updateRateInputMode);
  participantNameInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') rateInput.focus();
  });
  rateInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') addParticipant();
  });
  startTimerBtn.addEventListener('click', startMeeting);
  pauseTimerBtn.addEventListener('click', pauseMeeting);
  finishMeetingBtn.addEventListener('click', finishMeeting);
  resetTimerBtn.addEventListener('click', resetMeeting);
  copySummaryBtn.addEventListener('click', copySummary);
  exportHistoryBtn.addEventListener('click', downloadHistoryCsv);
  clearHistoryBtn.addEventListener('click', clearHistory);

  const reactiveInputs = [
    'meeting-title', 'currency-select', 'prep-minutes', 'followup-minutes',
    'overhead-percent', 'additional-expenses', 'planned-duration',
    'occurrences-per-week', 'weeks-per-year', 'estimated-value'
  ];
  reactiveInputs.forEach(id => {
    $(id).addEventListener('input', updateResults);
    $(id).addEventListener('change', updateResults);
  });
  currencySelect.addEventListener('change', renderParticipants);

  updateRateInputMode();
  renderParticipants();
  renderHistory();
  updateTimerControls();
  updateResults();

  return function cleanup() {
    clearInterval(timerInterval);
    timerInterval = null;
  };
}
