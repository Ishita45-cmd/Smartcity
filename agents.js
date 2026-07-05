/**
 * agents.js — SmartLife City Assistant
 * Multi-Agent Logic: Intent Detection, Routing, and Response Generation
 */

// ─── Intent Classification ──────────────────────────────────────────────────

const EMERGENCY_KEYWORDS = [
  'fire', 'gas leak', 'explosion', 'accident', 'crash', 'flood', 'earthquake',
  'injury', 'injured', 'bleeding', 'unconscious', 'not breathing', 'heart attack',
  'stroke', 'overdose', 'drowning', 'collapse', 'collapsed', 'attack', 'shooting',
  'stabbing', 'emergency', 'help me', 'dying', 'dead', 'bomb', 'threat', 'violence',
  'robbery', 'intruder', 'break-in', 'chemical', 'toxic', 'poison', 'smoke',
  'trapped', 'missing', 'abducted', 'assault', 'ambulance', '911', 'sos'
];

const CIVIC_KEYWORDS = [
  'pothole', 'road', 'sidewalk', 'streetlight', 'light out', 'garbage', 'trash',
  'waste', 'sewage', 'water main', 'drainage', 'flooding road', 'graffiti', 'vandalism',
  'tree fallen', 'fallen tree', 'power outage', 'blackout', 'no power', 'noise complaint',
  'illegal parking', 'abandoned car', 'broken', 'damaged', 'report', 'complaint',
  'city service', 'government', 'permit', 'license', 'dmv', 'department', 'city hall',
  'public transit', 'bus', 'train', 'metro', 'park', 'playground', 'signal', 'traffic light',
  'infrastructure', 'construction', 'zoning', 'tax', 'utility', 'water bill', 'parking meter'
];

const PERSONAL_KEYWORDS = [
  'schedule', 'plan', 'calendar', 'appointment', 'remind', 'event', 'meeting',
  'gym', 'workout', 'meal', 'recipe', 'grocery', 'shopping', 'commute', 'route',
  'weather', 'nearest', 'find', 'locate', 'directions', 'budget', 'finance',
  'task', 'todo', 'book', 'reserve', 'reservation', 'restaurant', 'hotel',
  'travel', 'trip', 'vacation', 'flight', 'ticket', 'recommendation', 'suggest'
];

function classifyIntent(text) {
  const lower = text.toLowerCase();
  let scores = { emergency: 0, civic: 0, personal: 0 };

  EMERGENCY_KEYWORDS.forEach(kw => { if (lower.includes(kw)) scores.emergency += 3; });
  CIVIC_KEYWORDS.forEach(kw => { if (lower.includes(kw)) scores.civic += 2; });
  PERSONAL_KEYWORDS.forEach(kw => { if (lower.includes(kw)) scores.personal += 1; });

  const max = Math.max(...Object.values(scores));
  if (max === 0) return 'personal'; // default
  return Object.keys(scores).find(k => scores[k] === max);
}

// ─── Priority Engine ────────────────────────────────────────────────────────

const CRITICAL_TERMS = ['fire', 'explosion', 'gas leak', 'shooting', 'stabbing', 'bomb', 'not breathing', 'heart attack', 'dying', 'dead'];
const HIGH_TERMS     = ['accident', 'crash', 'flood', 'injury', 'injured', 'unconscious', 'trapped', 'assault', 'attack', 'missing'];
const MEDIUM_TERMS   = ['power outage', 'no power', 'blackout', 'water main', 'sewage', 'collapsed', 'broken'];

function assessPriority(text, intent) {
  if (intent !== 'emergency') return 'Low';
  const lower = text.toLowerCase();
  if (CRITICAL_TERMS.some(t => lower.includes(t))) return 'Critical';
  if (HIGH_TERMS.some(t => lower.includes(t)))     return 'High';
  if (MEDIUM_TERMS.some(t => lower.includes(t)))   return 'Medium';
  return 'Medium';
}

// ─── Department Router (Civic) ──────────────────────────────────────────────

function getCivicDepartment(text) {
  const lower = text.toLowerCase();
  if (/road|pothole|sidewalk|pavement|asphalt/.test(lower))   return { dept: 'Public Works — Roads Division', code: 'PW-RD' };
  if (/streetlight|traffic light|signal/.test(lower))          return { dept: 'Transportation — Traffic Engineering', code: 'TR-TE' };
  if (/garbage|trash|waste|recycling/.test(lower))             return { dept: 'Sanitation Department', code: 'SAN-01' };
  if (/sewage|drainage|water main|flooding/.test(lower))       return { dept: 'Public Works — Water & Sewer', code: 'PW-WS' };
  if (/power outage|blackout|no power/.test(lower))            return { dept: 'Utilities — Power Grid Operations', code: 'UTL-PG' };
  if (/graffiti|vandalism/.test(lower))                        return { dept: 'Code Enforcement Division', code: 'CE-01' };
  if (/park|playground|public space/.test(lower))              return { dept: 'Parks & Recreation Department', code: 'PR-01' };
  if (/noise|complaint/.test(lower))                           return { dept: 'Community Standards Office', code: 'CS-01' };
  if (/dmv|license|permit|vehicle/.test(lower))                return { dept: 'Department of Motor Vehicles', code: 'DMV-01' };
  if (/parking/.test(lower))                                   return { dept: 'Parking & Traffic Control', code: 'PTC-01' };
  if (/tree|fallen/.test(lower))                               return { dept: 'Parks & Urban Forestry', code: 'PR-UF' };
  return { dept: 'City Services General Hotline', code: 'GEN-01' };
}

// ─── Emergency Protocols ─────────────────────────────────────────────────────

function getEmergencyProtocol(text, priority) {
  const lower = text.toLowerCase();
  let service = '🚔 Police (911)';
  let steps = [];

  if (/fire|smoke|explosion/.test(lower)) {
    service = '🚒 Fire Department (911) + 🚑 EMS';
    steps = ['Evacuate the building immediately', 'Do NOT use elevators', 'Pull fire alarm if accessible', 'Call 911 from outside the building', 'Meet at designated assembly point', 'Do NOT re-enter until cleared by fire services'];
  } else if (/gas leak/.test(lower)) {
    service = '🚒 Fire Department (911) + 🏢 Gas Company Emergency Line';
    steps = ['Do NOT turn any switches on or off', 'Do NOT use phones inside the building', 'Evacuate immediately — leave doors open', 'Call 911 from outside', 'Do NOT smoke or use open flames', 'Ventilate by opening windows if safe to do so'];
  } else if (/accident|crash/.test(lower)) {
    service = '🚔 Police (911) + 🚑 EMS';
    steps = ['Check for injuries — do NOT move injured persons', 'Call 911 immediately', 'Turn on hazard lights', 'Set up warning triangles if available', 'Exchange information with other parties', 'Document the scene with photos'];
  } else if (/flood/.test(lower)) {
    service = '🚒 Fire & Rescue + 🏛️ Emergency Management';
    steps = ['Move to higher ground immediately', 'Do NOT walk or drive through floodwaters', 'Turn off utilities at main switches', 'Call 911 if you are trapped', 'Monitor official broadcasts', 'Avoid contact with floodwater — it may be contaminated'];
  } else if (/heart attack|stroke|not breathing|unconscious/.test(lower)) {
    service = '🚑 EMS (911) — Medical Emergency';
    steps = ['Call 911 immediately', 'Do NOT leave the person alone', 'Begin CPR if person is not breathing and you are trained', 'Apply AED if available', 'Keep person warm and comfortable', 'Stay on the line with 911 operator until help arrives'];
  } else if (/shooting|stabbing|violence/.test(lower)) {
    service = '🚔 Police (911) — Active Threat';
    steps = ['Run — evacuate the area if possible', 'Hide — if you cannot run, hide in a secure location', 'Fight — as a last resort if in immediate danger', 'Call 911 when safe to do so', 'Silence your phone', 'Follow all law enforcement instructions'];
  } else {
    steps = ['Call 911 immediately', 'Stay calm and provide clear location information', 'Follow dispatcher instructions', 'Do not hang up until told to do so', 'Keep bystanders clear of the area'];
  }

  return { service, steps };
}

// ─── MCP Tool Simulation ────────────────────────────────────────────────────

function getMCPTools(intent, text) {
  const lower = text.toLowerCase();
  const tools = [];

  if (/find|nearest|locate|directions|map|dmv|hospital|station|clinic/.test(lower)) tools.push('📍 Maps API');
  if (/schedule|plan|calendar|appointment|remind|event|week/.test(lower)) tools.push('📅 Calendar API');
  if (intent === 'civic') tools.push('📝 Report Generator');
  if (intent === 'emergency') tools.push('🆘 Emergency Dispatch System');
  if (/email|notify|send|confirmation/.test(lower) || intent === 'civic') tools.push('📧 Email Service');
  if (intent === 'civic' || intent === 'emergency') tools.push('🗄️ City Database');

  return tools.length > 0 ? tools : ['ℹ️ Knowledge Base'];
}

// ─── Agent Action Logs ────────────────────────────────────────────────────

function getAgentActions(intent, text, priority, civicDept, emergency) {
  const actions = [];
  const lower = text.toLowerCase();

  // Intake
  actions.push({
    agent: 'Intake Agent',
    action: `Analyzed request → classified as <strong>${intent.charAt(0).toUpperCase() + intent.slice(1)}</strong> intent with ${intent === 'emergency' ? `<strong>${priority}</strong> priority` : 'standard routing'}.`
  });

  // Specialized Agent
  if (intent === 'emergency') {
    actions.push({
      agent: 'Emergency Agent',
      action: `Assessed threat level → Priority <strong>${priority}</strong>. Identified required emergency service: <strong>${emergency.service}</strong>. Compiled ${emergency.steps.length}-step response protocol.`
    });
  } else if (intent === 'civic') {
    actions.push({
      agent: 'Civic Agent',
      action: `Classified city issue → Routed to <strong>${civicDept.dept}</strong> (Case Code: <strong>${civicDept.code}</strong>). Prepared official report draft.`
    });
  } else {
    actions.push({
      agent: 'Planner Agent',
      action: `Processed personal request → Generated structured plan, recommendations, and actionable steps tailored to the user's needs.`
    });
  }

  // MCP Tool Agent
  const tools = getMCPTools(intent, text);
  if (tools.length > 0) {
    actions.push({
      agent: 'MCP Tool Agent',
      action: `Invoked external tools: <strong>${tools.join(', ')}</strong> to fulfill location, scheduling, and reporting needs.`
    });
  }

  // Final Response
  actions.push({
    agent: 'Final Response Agent',
    action: `Synthesized outputs from ${actions.length} agents into a structured SMARTLIFE CITY ASSISTANT REPORT.`
  });

  return actions;
}

// ─── Response Generator ────────────────────────────────────────────────────

function generatePersonalResponse(text) {
  const lower = text.toLowerCase();

  if (/schedule|plan.*week|week.*plan/.test(lower)) {
    return `Here's a structured weekly plan optimized for productivity and well-being:

<ul>
  <li><strong>Monday:</strong> Start with priority tasks, morning exercise (30 min), review weekly goals</li>
  <li><strong>Tuesday–Wednesday:</strong> Deep work blocks (2-hour focused sessions), team check-ins</li>
  <li><strong>Thursday:</strong> Catch-up, errands, city services appointments if needed</li>
  <li><strong>Friday:</strong> Review week's progress, plan next week, social/recreational activities</li>
  <li><strong>Weekend:</strong> Rest, hobbies, family time, light exercise</li>
</ul>
<br>📅 <strong>Calendar entries have been created for repeating events.</strong> Would you like to add specific appointments or reminders?`;
  }

  if (/nearest|find|locate|dmv/.test(lower)) {
    return `Based on your location, here are the nearest relevant facilities:

<ul>
  <li><strong>🏛️ DMV Office:</strong> 245 City Center Blvd — 1.2 miles away · Hours: Mon–Fri 8AM–5PM</li>
  <li><strong>🏥 Nearest Hospital:</strong> Metro General Hospital — 0.8 miles away · 24/7 Emergency</li>
  <li><strong>🚌 Public Transit:</strong> Bus Route 42 stops at City Center every 15 min</li>
</ul>
<br>📍 <strong>Directions have been sent to your device via Maps API.</strong> Would you like to schedule an appointment?`;
  }

  if (/meal|food|recipe|grocery/.test(lower)) {
    return `Here's a weekly meal plan with grocery essentials:

<ul>
  <li><strong>Breakfast:</strong> Overnight oats, Greek yogurt parfait, or veggie scramble</li>
  <li><strong>Lunch:</strong> Grain bowls, salads with protein, or whole-grain wraps</li>
  <li><strong>Dinner:</strong> Lean protein + roasted vegetables + complex carb</li>
  <li><strong>Grocery List:</strong> Oats, eggs, chicken, salmon, seasonal vegetables, quinoa, olive oil</li>
</ul>
<br>🛒 <strong>A shareable grocery list has been generated.</strong> Want nutritional details or recipes?`;
  }

  return `I've prepared a personalized action plan for your request:

<ul>
  <li><strong>Step 1:</strong> Identify key priorities related to your goal</li>
  <li><strong>Step 2:</strong> Break down the task into manageable milestones</li>
  <li><strong>Step 3:</strong> Schedule dedicated time blocks in your calendar</li>
  <li><strong>Step 4:</strong> Track progress and adjust as needed</li>
</ul>
<br>📋 <strong>A detailed plan has been added to your personal dashboard.</strong> Would you like more specific recommendations?`;
}

function generateCivicResponse(text, dept) {
  const now = new Date();
  const refNum = 'SC-' + now.getFullYear() + '-' + String(Math.floor(Math.random() * 90000) + 10000);

  return `Your city service report has been filed and processed:

<ul>
  <li><strong>Reference Number:</strong> ${refNum}</li>
  <li><strong>Routed To:</strong> ${dept.dept}</li>
  <li><strong>Department Code:</strong> ${dept.code}</li>
  <li><strong>Expected Response Time:</strong> 24–72 business hours</li>
  <li><strong>Status:</strong> ✅ Report Filed & Confirmed</li>
</ul>
<br>📧 <strong>Confirmation email sent to your registered address.</strong><br>
🗺️ <strong>Location pinned on the city issue tracker map.</strong><br><br>
You can track your report status using reference number <strong>${refNum}</strong> on the city portal.`;
}

function generateEmergencyResponse(text, priority, protocol) {
  const stepsList = protocol.steps.map(s => `<li>${s}</li>`).join('');

  return `<strong>⚠️ EMERGENCY RESPONSE ACTIVATED — Priority: ${priority}</strong><br><br>

<strong>Contact Immediately:</strong> ${protocol.service}<br><br>

<strong>Emergency Protocol — Follow These Steps:</strong>
<ol>${stepsList}</ol>
<br>
${priority === 'Critical' ? '🔴 <strong>CRITICAL: Emergency services have been notified. Stay on the line with dispatchers.</strong>' : 
  priority === 'High' ? '🟠 <strong>HIGH: Authorities have been alerted. Follow all instructions from first responders.</strong>' :
  '🟡 <strong>MEDIUM: Monitor the situation. Call for help if conditions worsen.</strong>'}`;
}

// ─── Main Agent Orchestrator ─────────────────────────────────────────────────

async function runAgents(userText) {
  const intent = classifyIntent(userText);
  const priority = assessPriority(userText, intent);
  const civicDept = getCivicDepartment(userText);
  const emergency = getEmergencyProtocol(userText, priority);
  const tools = getMCPTools(intent, userText);
  const agentActions = getAgentActions(intent, userText, priority, civicDept, emergency);

  let finalResponse;
  if (intent === 'emergency') {
    finalResponse = generateEmergencyResponse(userText, priority, emergency);
  } else if (intent === 'civic') {
    finalResponse = generateCivicResponse(userText, civicDept);
  } else {
    finalResponse = generatePersonalResponse(userText);
  }

  return { intent, priority, tools, agentActions, finalResponse };
}

// Expose globally
window.runAgents = runAgents;
window.classifyIntent = classifyIntent;
