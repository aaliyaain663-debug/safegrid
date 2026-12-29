import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createIncident as serviceCreateIncident,
  listIncidents,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  resetDemoDatabase,
  subscribeToSafegridChanges,
  updateIncident as serviceUpdateIncident,
} from '../services/safegridService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const IncidentContext = createContext(null);

export function IncidentProvider({ children }) {
  const { user, isResponder, isDemoMode } = useAuth();
  const { addToast } = useToast();

  const [incidents, setIncidents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [realtimeStatus, setRealtimeStatus] = useState('idle');

  const fetchIncidents = useCallback(async () => {
    if (!user) {
      setIncidents([]);
      return;
    }
    setLoading(true);
    try {
      const data = await listIncidents(user);
      setIncidents(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load incident reports.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    try {
      const data = await listNotifications(user.id);
      setNotifications(data);
    } catch {
      // Non-blocking notification failure
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setIncidents([]);
      setNotifications([]);
      setRealtimeStatus('idle');
      return;
    }
    fetchIncidents();
    fetchNotifications();

    const unsubscribe = subscribeToSafegridChanges({
      user,
      onStatusChange: (status) => setRealtimeStatus(status),
      onIncidentEvent: (event) => {
        fetchIncidents();
        if (event.type === 'INSERT' && event.record) {
          if (isResponder) {
            addToast({
              type: 'alert',
              title: `Incoming ${event.record.priority || 'High'} SOS Alert`,
              message: `${event.record.category} — ${event.record.location_description}`,
              duration: 7000,
            });
          }
        }
        if (event.type === 'UPDATE' && event.record && !isResponder && event.record.user_id === user.id) {
          addToast({
            type: event.record.status === 'Resolved' ? 'success' : 'info',
            title: `Alert ${event.record.incident_code} Updated`,
            message: `Status is now ${event.record.status}.`,
            duration: 5500,
          });
        }
      },
      onNotificationEvent: () => {
        fetchNotifications();
      },
    });

    return () => {
      unsubscribe?.();
    };
  }, [user, isResponder, fetchIncidents, fetchNotifications, addToast]);

  const submitIncident = useCallback(
    async (payload) => {
      if (!user) throw new Error('Please sign in to report an emergency.');
      const created = await serviceCreateIncident(payload, user);
      await Promise.all([fetchIncidents(), fetchNotifications()]);
      return created;
    },
    [user, fetchIncidents, fetchNotifications]
  );

  const updateIncident = useCallback(
    async (incidentId, updates) => {
      if (!user || !isResponder) {
        throw new Error('Only authorized responders can update incidents.');
      }
      const updated = await serviceUpdateIncident(incidentId, updates, user);
      await Promise.all([fetchIncidents(), fetchNotifications()]);
      return updated;
    },
    [user, isResponder, fetchIncidents, fetchNotifications]
  );

  const markRead = useCallback(
    async (notificationId) => {
      if (!user) return;
      await markNotificationRead(user.id, notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
      );
    },
    [user]
  );

  const markAllRead = useCallback(async () => {
    if (!user) return;
    await markAllNotificationsRead(user.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }, [user]);

  const resetDemo = useCallback(async () => {
    if (!isDemoMode) return;
    resetDemoDatabase();
    await Promise.all([fetchIncidents(), fetchNotifications()]);
    addToast({
      type: 'info',
      title: 'Demo data reset',
      message: 'Sample incidents and notifications have been restored.',
    });
  }, [isDemoMode, fetchIncidents, fetchNotifications, addToast]);

  const stats = useMemo(() => {
    const total = incidents.length;
    const pending = incidents.filter((i) => i.status === 'Pending').length;
    const acknowledged = incidents.filter((i) => i.status === 'Acknowledged').length;
    const responding = incidents.filter((i) => i.status === 'Responding').length;
    const resolved = incidents.filter((i) => i.status === 'Resolved').length;
    const active = total - resolved;
    const critical = incidents.filter((i) => i.priority === 'Critical' && i.status !== 'Resolved').length;
    return { total, pending, acknowledged, responding, resolved, active, critical };
  }, [incidents]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  return (
    <IncidentContext.Provider
      value={{
        incidents,
        notifications,
        unreadCount,
        stats,
        loading,
        error,
        realtimeStatus,
        fetchIncidents,
        fetchNotifications,
        submitIncident,
        updateIncident,
        markRead,
        markAllRead,
        resetDemo,
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
}

export function useIncidents() {
  const ctx = useContext(IncidentContext);
  if (!ctx) throw new Error('useIncidents must be used within IncidentProvider');
  return ctx;
}
