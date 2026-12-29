import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  demoAddContact,
  demoCreateIncident,
  demoDeleteContact,
  demoListContacts,
  demoListIncidents,
  demoListNotifications,
  demoListPublicStats,
  demoMarkAllNotificationsRead,
  demoMarkNotificationRead,
  demoSignIn,
  demoSignOut,
  demoSignUp,
  demoUpdateContact,
  demoUpdateIncident,
  demoUpdateProfile,
  getDemoSession,
  resetDemoDatabase,
  subscribeDemoEvents,
} from './demoStore';

export const isDemoMode = !isSupabaseConfigured;

// ============================================================================
// AUTH & PROFILE
// ============================================================================

export async function getCurrentProfile() {
  if (isDemoMode) {
    return getDemoSession();
  }
  const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
  if (sessionErr) throw sessionErr;
  const user = sessionData?.session?.user;
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, role, created_at, updated_at')
    .eq('id', user.id)
    .single();

  if (error) {
    // Fallback minimal shape if trigger hasn't settled yet
    if (error.code === 'PGRST116') {
      return {
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
        phone: user.user_metadata?.phone || '',
        role: 'citizen',
      };
    }
    throw error;
  }
  return profile;
}

export async function signInWithEmail({ email, password }) {
  if (isDemoMode) {
    return demoSignIn(email, password);
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const profile = await getCurrentProfile();
  return profile || { id: data.user.id, email: data.user.email, role: 'citizen' };
}

export async function registerCitizen({ fullName, email, phone, password }) {
  if (isDemoMode) {
    return demoSignUp({ fullName, email, phone, password });
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        phone: phone?.trim() || '',
      },
    },
  });
  if (error) throw error;
  if (!data.session) {
    return { requiresEmailConfirmation: true, email };
  }
  return await getCurrentProfile();
}

export async function signOut() {
  if (isDemoMode) {
    demoSignOut();
    return;
  }
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function updateProfile(userId, updates) {
  if (isDemoMode) {
    return demoUpdateProfile(userId, updates);
  }
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: updates.full_name.trim(),
      phone: updates.phone?.trim() || '',
    })
    .eq('id', userId)
    .select('id, full_name, email, phone, role, created_at, updated_at')
    .single();
  if (error) throw error;
  return data;
}

// ============================================================================
// INCIDENTS
// ============================================================================

export async function listIncidents(user) {
  if (!user) return [];
  if (isDemoMode) {
    return demoListIncidents({ userId: user.id, role: user.role });
  }
  let query = supabase
    .from('incidents')
    .select('*')
    .order('created_at', { ascending: false });

  if (user.role !== 'responder') {
    query = query.eq('user_id', user.id);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getPublicStats() {
  if (isDemoMode) {
    return { ...demoListPublicStats(), isDemo: true };
  }
  // In live mode without elevated keys, return null when unauthenticated so we don't fake live counts
  return null;
}

export async function createIncident(payload, user) {
  if (isDemoMode) {
    return demoCreateIncident(payload, user);
  }
  const insertData = {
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
    is_demo: false,
  };

  const { data, error } = await supabase
    .from('incidents')
    .insert(insertData)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function updateIncident(incidentId, updates, responder) {
  if (isDemoMode) {
    return demoUpdateIncident(incidentId, updates, responder);
  }
  const patch = {};
  if (updates.status !== undefined) patch.status = updates.status;
  if (updates.priority !== undefined) patch.priority = updates.priority;
  if (updates.response_notes !== undefined) patch.response_notes = updates.response_notes;
  if (responder?.id) patch.assigned_responder_id = responder.id;

  const { data, error } = await supabase
    .from('incidents')
    .update(patch)
    .eq('id', incidentId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

// ============================================================================
// EMERGENCY CONTACTS
// ============================================================================

export async function listEmergencyContacts(userId) {
  if (isDemoMode) {
    return demoListContacts(userId);
  }
  const { data, error } = await supabase
    .from('emergency_contacts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addEmergencyContact(userId, payload) {
  if (isDemoMode) {
    return demoAddContact(userId, payload);
  }
  const { data, error } = await supabase
    .from('emergency_contacts')
    .insert({
      user_id: userId,
      contact_name: payload.contact_name.trim(),
      phone: payload.phone.trim(),
      relationship: payload.relationship?.trim() || 'Family',
    })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function updateEmergencyContact(userId, contactId, payload) {
  if (isDemoMode) {
    return demoUpdateContact(userId, contactId, payload);
  }
  const { data, error } = await supabase
    .from('emergency_contacts')
    .update({
      contact_name: payload.contact_name.trim(),
      phone: payload.phone.trim(),
      relationship: payload.relationship?.trim() || 'Family',
    })
    .eq('id', contactId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteEmergencyContact(userId, contactId) {
  if (isDemoMode) {
    demoDeleteContact(userId, contactId);
    return;
  }
  const { error } = await supabase
    .from('emergency_contacts')
    .delete()
    .eq('id', contactId)
    .eq('user_id', userId);
  if (error) throw error;
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================

export async function listNotifications(userId) {
  if (isDemoMode) {
    return demoListNotifications(userId);
  }
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(30);
  if (error) throw error;
  return data || [];
}

export async function markNotificationRead(userId, notificationId) {
  if (isDemoMode) {
    demoMarkNotificationRead(userId, notificationId);
    return;
  }
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId) {
  if (isDemoMode) {
    demoMarkAllNotificationsRead(userId);
    return;
  }
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  if (error) throw error;
}

// ============================================================================
// REALTIME SUBSCRIPTIONS
// ============================================================================

export function subscribeToSafegridChanges({ user, onIncidentEvent, onNotificationEvent, onStatusChange }) {
  if (isDemoMode) {
    onStatusChange?.('demo-live');
    return subscribeDemoEvents((event) => {
      if (event.table === 'incidents' && onIncidentEvent) {
        onIncidentEvent(event);
      }
      if (event.table === 'notifications' && onNotificationEvent) {
        onNotificationEvent(event);
      }
    });
  }

  onStatusChange?.('connecting');
  const channel = supabase
    .channel(`safegrid-realtime-${user?.id || 'anon'}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'incidents' },
      (payload) => {
        onIncidentEvent?.({
          type: payload.eventType,
          record: payload.new,
          oldRecord: payload.old,
        });
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: user?.id ? `user_id=eq.${user.id}` : undefined,
      },
      (payload) => {
        onNotificationEvent?.({
          type: payload.eventType,
          record: payload.new,
        });
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') onStatusChange?.('connected');
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') onStatusChange?.('error');
      else onStatusChange?.('connecting');
    });

  return () => {
    supabase.removeChannel(channel);
  };
}

export { resetDemoDatabase };
