import { createInitialDemoData } from './demoData';
import { generateIncidentCode } from '../utils/formatters';

const STORAGE_KEY = 'safegrid_demo_db_v1';
const SESSION_KEY = 'safegrid_demo_session_v1';
const CHANNEL_NAME = 'safegrid_demo_realtime';

const listeners = new Set();
let channel = null;

if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = (event) => {
    listeners.forEach((cb) => cb(event.data));
  };
}

function emitEvent(event) {
  listeners.forEach((cb) => cb(event));
  if (channel) {
    try {
      channel.postMessage(event);
    } catch {
      // Ignore postMessage issues
    }
  }
}

export function subscribeDemoEvents(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function readDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialDemoData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialDemoData();
  }
}

function writeDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDemoDatabase() {
  const fresh = createInitialDemoData();
  writeDb(fresh);
  emitEvent({ table: 'incidents', type: 'RESET' });
  emitEvent({ table: 'notifications', type: 'RESET' });
  return fresh;
}

export function getDemoSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveDemoSession(user) {
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    const { password: _ignored, ...safeUser } = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  }
  return null;
}

export function demoSignIn(email, password) {
  const db = readDb();
  const normalized = String(email || '').trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user || user.password !== password) {
    throw new Error('Invalid email or password. Try the demo credentials shown below.');
  }
  return saveDemoSession(user);
}

export function demoSignUp({ fullName, email, phone, password }) {
  const db = readDb();
  const normalized = String(email || '').trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('An account with this email already exists in Demo Mode.');
  }
  const newUser = {
    id: `demo-user-${Date.now()}`,
    full_name: fullName.trim(),
    email: normalized,
    phone: phone?.trim() || '',
    password,
    role: 'citizen', // Always citizen on public signup
    created_at: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeDb(db);
  return saveDemoSession(newUser);
}

export function demoSignOut() {
  saveDemoSession(null);
}

export function demoUpdateProfile(userId, updates) {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('Profile not found.');
  // Never allow client-side role escalation
  const safeUpdates = {
    full_name: updates.full_name?.trim() || db.users[idx].full_name,
    phone: updates.phone?.trim() ?? db.users[idx].phone,
    updated_at: new Date().toISOString(),
  };
  db.users[idx] = { ...db.users[idx], ...safeUpdates };
  writeDb(db);
  const { password: _ignored, ...safeUser } = db.users[idx];
  saveDemoSession(safeUser);
  return safeUser;
}

export function demoListIncidents({ userId, role }) {
  const db = readDb();
  const list =
    role === 'responder'
      ? db.incidents
      : db.incidents.filter((i) => i.user_id === userId);
  return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function demoListPublicStats() {
  const db = readDb();
  const incidents = db.incidents;
  return {
    total: incidents.length,
    active: incidents.filter((i) => i.status !== 'Resolved').length,
    resolved: incidents.filter((i) => i.status === 'Resolved').length,
    pending: incidents.filter((i) => i.status === 'Pending').length,
  };
}

export function demoCreateIncident(payload, user) {
  const db = readDb();
  const now = new Date().toISOString();
  const incident = {
    id: `inc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    incident_code: generateIncidentCode(),
    user_id: user.id,
    reporter_name: payload.reporter_name || user.full_name || 'Citizen Reporter',
    reporter_phone: payload.reporter_phone || user.phone || '',
    category: payload.category,
    description: payload.description.trim(),
    latitude: typeof payload.latitude === 'number' ? payload.latitude : null,
    longitude: typeof payload.longitude === 'number' ? payload.longitude : null,
    location_description: payload.location_description.trim(),
    priority: payload.priority || 'High',
    status: 'Pending',
    response_notes: '',
    assigned_responder_id: null,
    is_demo: true,
    created_at: now,
    updated_at: now,
  };

  db.incidents.unshift(incident);

  // Notify citizen
  db.notifications.unshift({
    id: `notif-${Date.now()}-c`,
    user_id: user.id,
    incident_id: incident.id,
    title: `SOS Alert Submitted (${incident.incident_code})`,
    message: `Your ${incident.category} alert at ${incident.location_description} has been logged.`,
    type: 'info',
    is_read: false,
    created_at: now,
  });

  // Notify responders
  db.users
    .filter((u) => u.role === 'responder')
    .forEach((resp) => {
      db.notifications.unshift({
        id: `notif-${Date.now()}-r-${resp.id}`,
        user_id: resp.id,
        incident_id: incident.id,
        title: `New ${incident.priority} Alert: ${incident.category}`,
        message: `${incident.incident_code} reported at ${incident.location_description}.`,
        type: 'alert',
        is_read: false,
        created_at: now,
      });
    });

  writeDb(db);
  emitEvent({ table: 'incidents', type: 'INSERT', record: incident });
  emitEvent({ table: 'notifications', type: 'INSERT' });
  return incident;
}

export function demoUpdateIncident(incidentId, updates, responder) {
  const db = readDb();
  const idx = db.incidents.findIndex((i) => i.id === incidentId);
  if (idx === -1) throw new Error('Incident not found.');

  const prev = db.incidents[idx];
  const now = new Date().toISOString();
  const next = {
    ...prev,
    status: updates.status ?? prev.status,
    priority: updates.priority ?? prev.priority,
    response_notes: updates.response_notes ?? prev.response_notes,
    assigned_responder_id: responder?.id || prev.assigned_responder_id,
    updated_at: now,
  };

  db.incidents[idx] = next;

  if (next.status !== prev.status) {
    db.notifications.unshift({
      id: `notif-${Date.now()}-u`,
      user_id: next.user_id,
      incident_id: next.id,
      title: `Status Updated: ${next.status}`,
      message: `${next.incident_code} (${next.category}) is now ${next.status}.${
        next.response_notes ? ` Note: ${next.response_notes}` : ''
      }`,
      type: next.status === 'Resolved' ? 'success' : 'status',
      is_read: false,
      created_at: now,
    });
  } else if (next.response_notes !== prev.response_notes && next.response_notes?.trim()) {
    db.notifications.unshift({
      id: `notif-${Date.now()}-n`,
      user_id: next.user_id,
      incident_id: next.id,
      title: 'Responder Note Added',
      message: `${next.incident_code}: ${next.response_notes}`,
      type: 'info',
      is_read: false,
      created_at: now,
    });
  }

  writeDb(db);
  emitEvent({ table: 'incidents', type: 'UPDATE', record: next });
  emitEvent({ table: 'notifications', type: 'INSERT' });
  return next;
}

export function demoListContacts(userId) {
  const db = readDb();
  return db.emergency_contacts.filter((c) => c.user_id === userId);
}

export function demoAddContact(userId, payload) {
  const db = readDb();
  const contact = {
    id: `ec-${Date.now()}`,
    user_id: userId,
    contact_name: payload.contact_name.trim(),
    phone: payload.phone.trim(),
    relationship: payload.relationship?.trim() || 'Family',
    created_at: new Date().toISOString(),
  };
  db.emergency_contacts.unshift(contact);
  writeDb(db);
  return contact;
}

export function demoUpdateContact(userId, contactId, payload) {
  const db = readDb();
  const idx = db.emergency_contacts.findIndex((c) => c.id === contactId && c.user_id === userId);
  if (idx === -1) throw new Error('Contact not found.');
  db.emergency_contacts[idx] = {
    ...db.emergency_contacts[idx],
    contact_name: payload.contact_name.trim(),
    phone: payload.phone.trim(),
    relationship: payload.relationship?.trim() || 'Family',
  };
  writeDb(db);
  return db.emergency_contacts[idx];
}

export function demoDeleteContact(userId, contactId) {
  const db = readDb();
  db.emergency_contacts = db.emergency_contacts.filter(
    (c) => !(c.id === contactId && c.user_id === userId)
  );
  writeDb(db);
}

export function demoListNotifications(userId) {
  const db = readDb();
  return db.notifications
    .filter((n) => n.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 30);
}

export function demoMarkNotificationRead(userId, notificationId) {
  const db = readDb();
  db.notifications = db.notifications.map((n) =>
    n.id === notificationId && n.user_id === userId ? { ...n, is_read: true } : n
  );
  writeDb(db);
  emitEvent({ table: 'notifications', type: 'UPDATE' });
}

export function demoMarkAllNotificationsRead(userId) {
  const db = readDb();
  db.notifications = db.notifications.map((n) =>
    n.user_id === userId ? { ...n, is_read: true } : n
  );
  writeDb(db);
  emitEvent({ table: 'notifications', type: 'UPDATE' });
}
