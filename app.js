/**
 * app.js — SmartLife City Assistant
 * UI Logic, State Management, and Interaction Handlers
 */

// ─── State ──────────────────────────────────────────────────────────────────

const state = {
  stats: { total: 0, civic: 0, emergency: 0, personal: 0 },
  history: [],
  isProcessing: false
};

// ─── DOM References ─────────────────────────────────────────────────────────

const $ = id => document.getElementById(id);
const messagesEl = $('messages');
const inputEl    = $('user-input');
const sendBtn    = $('send-btn');
const procBar    = $('processing-bar');
const procSteps  = $('processing-steps');

// ─── Tab Navigation ─────────────────────────────────────────────────────────

document.querySelectorAll('.nav-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    const tab = pill.dataset.tab;
    document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    pill.classList.add('active');
    $('tab-' + tab).classList.add('active');
  });
});

// ─── Auto-resize Textarea ───────────────────────────────────────────────────

inputEl.addEventListener('input', () => {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
});

inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSubmit();
  }
});

// ─── Quick Fill ─────────────────────────────────────────────────────────────

const QUICK_FILLS = {
  personal:  'Help me plan my week with a healthy schedule, gym sessions, and meal planning.',
  civic:     'There is a large pothole on Main Street near the intersection with 5th Avenue. It is causing damage to vehicles.',
  emergency: 'There is a gas leak at 123 Oak Street. I can smell gas strongly from outside the building.',
  pothole:   'There is a dangerous pothole on Elm Road that has been there for 2 weeks and is causing damage to cars.',
  gas:       'Emergency! Gas leak detected at my apartment building at 45 Riverside Drive. Strong smell on the 2nd floor.',
  schedule:  'Help me create a productive weekly schedule including work, exercise, and personal errands.',
  dmv:       'Find the nearest DMV office and help me schedule an appointment for a license renewal.'
};

function quickFill(type) {
  inputEl.value = QUICK_FILLS[type] || '';
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
  inputEl.focus();
  // Switch to chat tab if needed
  document.querySelector('[data-tab="chat"]').click();
}

window.quickFill = quickFill;

// ─── Agent Status Animation ──────────────────────────────────────────────────

const AGENT_IDS = ['agent-intake','agent-planner','agent-civic','agent-emergency','agent-mcp','agent-final'];

function setAgentStatus(agentId, status) {
  const card = $(agentId);
  if (!card) return;
  const badge = card.querySelector('.agent-badge');
  card.className = 'agent-card ' + status;
  badge.className = 'agent-badge ' + status;
  badge.textContent = status.charAt(0).toUpperCase() + status.slice(1);
}

function resetAllAgents() {
  AGENT_IDS.forEach(id => setAgentStatus(id, 'idle'));
}

// ─── Processing Steps Animation ─────────────────────────────────────────────

const PROC_STEPS = [
  { id: 'ps-intake',    label: '🔍 Intake Agent', agentId: 'agent-intake' },
  { id: 'ps-route',     label: '↗️ Routing Request', agentId: null },
  { id: 'ps-specialist',label: '⚙️ Specialist Agent', agentId: null },
  { id: 'ps-mcp',       label: '🛠️ MCP Tools', agentId: 'agent-mcp' },
  { id: 'ps-final',     label: '📋 Synthesizing Report', agentId: 'agent-final' }
];

function buildProcessingSteps(intent) {
  procSteps.innerHTML = '';
  PROC_STEPS.forEach((step, i) => {
    const el = document.createElement('div');
    el.className = 'proc-step' + (i === 0 ? ' active' : '');
    el.id = step.id;
    el.innerHTML = `<div class="proc-dot"></div>${step.label}`;
    procSteps.appendChild(el);

    // Update specialist label based on intent
    if (step.id === 'ps-specialist') {
      const icons = { emergency: '🚨 Emergency Agent', civic: '🏛️ Civic Agent', personal: '📅 Planner Agent' };
      el.querySelector('div + *') || (el.innerHTML = `<div class="proc-dot"></div>${icons[intent] || '⚙️ Specialist Agent'}`);
      el.innerHTML = `<div class="proc-dot"></div>${icons[intent] || '⚙️ Specialist Agent'}`;
    }
  });
}

async function animateProcessing(intent) {
  buildProcessingSteps(intent);
  procBar.style.display = 'block';

  const agentMap = {
    ps_intake:    { agentId: 'agent-intake',   delay: 400 },
    ps_route:     { agentId: null,              delay: 300 },
    ps_specialist:{ agentId: intent === 'emergency' ? 'agent-emergency' : intent === 'civic' ? 'agent-civic' : 'agent-planner', delay: 600 },
    ps_mcp:       { agentId: 'agent-mcp',       delay: 400 },
    ps_final:     { agentId: 'agent-final',     delay: 400 }
  };

  for (let i = 0; i < PROC_STEPS.length; i++) {
    const step = PROC_STEPS[i];
    const stepEl = $(step.id);
    if (!stepEl) continue;

    stepEl.classList.add('active');

    const mapKey = step.id.replace('ps-', 'ps_').replace('-', '_');
    const info = agentMap[step.id.replace('ps-', 'ps_').replace(/-/g, '_')];
    if (info && info.agentId) setAgentStatus(info.agentId, 'active');

    await sleep(info ? info.delay : 400);

    stepEl.classList.remove('active');
    stepEl.classList.add('done');
    if (info && info.agentId) setAgentStatus(info.agentId, 'done');
  }

  await sleep(200);
  procBar.style.display = 'none';
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ─── Message Rendering ───────────────────────────────────────────────────────

function removeWelcome() {
  const welcome = messagesEl.querySelector('.welcome-msg');
  if (welcome) welcome.remove();
}

function appendUserMessage(text) {
  removeWelcome();
  const el = document.createElement('div');
  el.className = 'msg-user';
  el.innerHTML = `<div class="bubble">${escHtml(text)}</div>`;
  messagesEl.appendChild(el);
  scrollToBottom();
}

function appendReport(data, originalText) {
  const { intent, priority, tools, agentActions, finalResponse } = data;

  const el = document.createElement('div');
  el.className = 'msg-assistant';

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const intentBadge = `<span class="intent-badge intent-${intent}">${
    intent === 'emergency' ? '🚨 Emergency' :
    intent === 'civic'     ? '🏛️ Civic' :
                             '👤 Personal'
  }</span>`;

  const priorityClass = `priority-${priority.toLowerCase()}`;
  const showPriority = intent === 'emergency';

  const agentActionsHtml = agentActions.map(a =>
    `<div class="agent-action-item"><div class="dot"></div><div><strong>${a.agent}:</strong> ${a.action}</div></div>`
  ).join('');

  const toolsHtml = tools.map(t => `<span class="tool-chip">${t}</span>`).join('');

  el.innerHTML = `
    <div class="report-card">
      <div class="report-header">
        <div class="report-title">
          <span>🏙️ SMARTLIFE CITY ASSISTANT REPORT</span>
        </div>
        <div class="report-meta">
          ${showPriority ? `<span class="priority-badge ${priorityClass}">⚡ ${priority}</span>` : ''}
          <span class="report-time">${timeStr}</span>
        </div>
      </div>
      <div class="report-body">
        <div class="report-section">
          <div class="report-label">Intent</div>
          <div class="report-value">${intentBadge}</div>
        </div>
        <div class="report-section">
          <div class="report-label">Agent Actions</div>
          <div class="report-value">
            <div class="agent-actions-list">${agentActionsHtml}</div>
          </div>
        </div>
        <div class="report-section">
          <div class="report-label">Tools Used</div>
          <div class="report-value"><div class="tools-used">${toolsHtml}</div></div>
        </div>
        ${showPriority ? `
        <div class="report-section">
          <div class="report-label">Priority Level</div>
          <div class="report-value"><span class="priority-badge ${priorityClass}">⚡ ${priority}</span></div>
        </div>` : ''}
        <div class="report-section">
          <div class="report-label">Final Response</div>
          <div class="final-response">${finalResponse}</div>
        </div>
        <div class="report-section">
          <div class="report-label">Status</div>
          <div class="report-value"><span class="status-completed">✅ Completed</span></div>
        </div>
      </div>
    </div>
  `;

  messagesEl.appendChild(el);
  scrollToBottom();
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── Stats & History ──────────────────────────────────────────────────────────

function updateStats(intent) {
  state.stats.total++;
  if (intent === 'civic')     state.stats.civic++;
  if (intent === 'emergency') state.stats.emergency++;
  if (intent === 'personal')  state.stats.personal++;

  $('stat-total').textContent     = state.stats.total;
  $('stat-civic-count').textContent     = state.stats.civic;
  $('stat-emergency-count').textContent = state.stats.emergency;
  $('stat-personal-count').textContent  = state.stats.personal;
}

function addToHistory(query, intent, priority) {
  const now = new Date();
  const entry = { query, intent, priority, time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
  state.history.unshift(entry);
  renderHistory();
}

function renderHistory() {
  const list = $('history-list');
  if (state.history.length === 0) {
    list.innerHTML = `<div class="history-empty"><div class="empty-icon">📭</div><p>No requests yet. Start a conversation!</p></div>`;
    return;
  }

  list.innerHTML = state.history.map((entry, i) => {
    const intentColor = entry.intent === 'emergency' ? 'var(--rose)' : entry.intent === 'civic' ? 'var(--indigo)' : 'var(--cyan)';
    const intentIcon  = entry.intent === 'emergency' ? '🚨' : entry.intent === 'civic' ? '🏛️' : '👤';
    const priorityHtml = entry.intent === 'emergency'
      ? `<span class="priority-badge priority-${entry.priority.toLowerCase()}" style="font-size:9px;padding:2px 7px;">⚡ ${entry.priority}</span>` : '';

    return `
      <div class="history-item" onclick="document.querySelector('[data-tab=\\'chat\\']').click()">
        <div class="history-left">
          <div class="history-query">${escHtml(entry.query)}</div>
          <div class="history-meta">
            <span class="history-time">${entry.time}</span>
            <span class="history-intent" style="background:${intentColor}22;color:${intentColor};border:1px solid ${intentColor}44;">${intentIcon} ${entry.intent}</span>
            ${priorityHtml}
          </div>
        </div>
        <div class="history-right">
          <span style="font-size:11px;color:var(--text-dim);">#${state.history.length - i}</span>
        </div>
      </div>`;
  }).join('');
}

function clearHistory() {
  state.history = [];
  renderHistory();
}

window.clearHistory = clearHistory;

// ─── Main Handler ─────────────────────────────────────────────────────────────

async function handleSubmit() {
  const text = inputEl.value.trim();
  if (!text || state.isProcessing) return;

  state.isProcessing = true;
  sendBtn.disabled = true;
  inputEl.disabled = true;
  inputEl.value = '';
  inputEl.style.height = 'auto';

  // Show user message
  appendUserMessage(text);
  resetAllAgents();

  // Detect intent first for animation
  const intent = classifyIntent(text);

  // Animate processing
  await animateProcessing(intent);

  // Run agents
  const result = await runAgents(text);

  // Display report
  appendReport(result, text);

  // Update stats & history
  updateStats(result.intent);
  addToHistory(text, result.intent, result.priority);

  // Cleanup
  resetAllAgents();
  state.isProcessing = false;
  sendBtn.disabled = false;
  inputEl.disabled = false;
  inputEl.focus();
}

window.handleSubmit = handleSubmit;

// ─── Init ────────────────────────────────────────────────────────────────────

inputEl.focus();
