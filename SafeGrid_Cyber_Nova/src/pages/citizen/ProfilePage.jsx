import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Phone,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useIncidents } from '../../context/IncidentContext';
import { useToast } from '../../context/ToastContext';
import {
  addEmergencyContact,
  deleteEmergencyContact,
  listEmergencyContacts,
  updateEmergencyContact,
} from '../../services/safegridService';
import { isValidPhone } from '../../utils/formatters';

export function ProfilePage() {
  const { user, updateProfile, isDemoMode } = useAuth();
  const { resetDemo } = useIncidents();
  const { addToast } = useToast();

  // Profile state
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Contacts state
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [contactFormOpen, setContactFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [contactForm, setContactForm] = useState({
    contact_name: '',
    phone: '',
    relationship: 'Family',
  });
  const [contactError, setContactError] = useState('');
  const [savingContact, setSavingContact] = useState(false);

  useEffect(() => {
    setFullName(user?.full_name || '');
    setPhone(user?.phone || '');
  }, [user]);

  const loadContacts = async () => {
    if (!user) return;
    setContactsLoading(true);
    try {
      const data = await listEmergencyContacts(user.id);
      setContacts(data);
    } catch {
      addToast({ type: 'error', title: 'Error', message: 'Could not load emergency contacts.' });
    } finally {
      setContactsLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      addToast({ type: 'error', title: 'Invalid name', message: 'Name must be at least 2 characters.' });
      return;
    }
    if (phone.trim() && !isValidPhone(phone)) {
      addToast({ type: 'error', title: 'Invalid phone', message: 'Please enter a valid phone number.' });
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({ full_name: fullName.trim(), phone: phone.trim() });
      addToast({ type: 'success', title: 'Profile updated', message: 'Your changes have been saved.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Update failed', message: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const openAddContact = () => {
    setEditingId(null);
    setContactForm({ contact_name: '', phone: '', relationship: 'Family' });
    setContactError('');
    setContactFormOpen(true);
  };

  const openEditContact = (c) => {
    setEditingId(c.id);
    setContactForm({
      contact_name: c.contact_name,
      phone: c.phone,
      relationship: c.relationship || 'Family',
    });
    setContactError('');
    setContactFormOpen(true);
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    setContactError('');
    if (contactForm.contact_name.trim().length < 2) {
      setContactError('Contact name must be at least 2 characters.');
      return;
    }
    if (!isValidPhone(contactForm.phone)) {
      setContactError('Please enter a valid phone number.');
      return;
    }
    setSavingContact(true);
    try {
      if (editingId) {
        await updateEmergencyContact(user.id, editingId, contactForm);
        addToast({ type: 'success', title: 'Contact updated' });
      } else {
        await addEmergencyContact(user.id, contactForm);
        addToast({ type: 'success', title: 'Emergency contact added' });
      }
      setContactFormOpen(false);
      await loadContacts();
    } catch (err) {
      setContactError(err.message || 'Unable to save contact.');
    } finally {
      setSavingContact(false);
    }
  };

  const handleDeleteContact = async (contactId) => {
    try {
      await deleteEmergencyContact(user.id, contactId);
      setContacts((prev) => prev.filter((c) => c.id !== contactId));
      addToast({ type: 'info', title: 'Contact removed' });
    } catch (err) {
      addToast({ type: 'error', title: 'Delete failed', message: err.message });
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white">
          Profile & Emergency Contacts
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Keep your contact information current so responders can reach you quickly.
        </p>
      </div>

      {/* Personal Information */}
      <section className="sg-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-lg font-extrabold text-cyan-300">
              {(user?.full_name || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{user?.full_name}</h2>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            {user?.role}
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Full Name</label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="sg-input pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Phone Number</label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="sg-input pl-10"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Email Address</label>
            <input type="email" value={user?.email || ''} disabled className="sg-input" />
            <p className="mt-1 text-[11px] text-slate-500">Email is tied to your login identity.</p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-[#040b18] transition hover:bg-cyan-400 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Emergency Contacts CRUD */}
      <section className="sg-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Users className="h-5 w-5 text-cyan-400" />
              Emergency Contacts
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Only you can view or edit your saved emergency contacts (protected by RLS).
            </p>
          </div>
          <button
            type="button"
            onClick={openAddContact}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-[#040b18] transition hover:bg-cyan-400"
          >
            <Plus className="h-4 w-4" />
            Add Contact
          </button>
        </div>

        {contactFormOpen && (
          <form
            onSubmit={handleSaveContact}
            className="mt-5 space-y-4 rounded-2xl border border-cyan-500/30 bg-[#040b18]/75 p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                {editingId ? 'Edit Emergency Contact' : 'New Emergency Contact'}
              </h3>
              <button
                type="button"
                onClick={() => setContactFormOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {contactError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-2.5 text-xs text-red-200">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {contactError}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Name</label>
                <input
                  type="text"
                  value={contactForm.contact_name}
                  onChange={(e) => setContactForm((p) => ({ ...p, contact_name: e.target.value }))}
                  placeholder="Full name"
                  className="sg-input"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Phone</label>
                <input
                  type="tel"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98450 11223"
                  className="sg-input"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Relationship</label>
                <select
                  value={contactForm.relationship}
                  onChange={(e) => setContactForm((p) => ({ ...p, relationship: e.target.value }))}
                  className="sg-input"
                >
                  <option>Family</option>
                  <option>Spouse / Partner</option>
                  <option>Parent</option>
                  <option>Friend</option>
                  <option>Family Doctor</option>
                  <option>Neighbor</option>
                  <option>Colleague</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setContactFormOpen(false)}
                className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingContact}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-[#040b18] hover:bg-cyan-400 disabled:opacity-60"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {savingContact ? 'Saving...' : 'Save Contact'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-5">
          {contactsLoading ? (
            <p className="py-6 text-center text-sm text-slate-400">Loading contacts...</p>
          ) : contacts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center">
              <p className="text-sm font-medium text-slate-300">No emergency contacts added yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Add at least two trusted people who should be reachable in an emergency.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-slate-800 bg-[#040b18]/65 p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{c.contact_name}</p>
                    <p className="text-xs text-cyan-300">{c.relationship}</p>
                    <a
                      href={`tel:${c.phone}`}
                      className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-slate-300 hover:text-white"
                    >
                      <Phone className="h-3 w-3 text-slate-500" />
                      {c.phone}
                    </a>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => openEditContact(c)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-cyan-300"
                      aria-label="Edit contact"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteContact(c.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-500/15 hover:text-red-300"
                      aria-label="Delete contact"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Demo Utility */}
      {isDemoMode && (
        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-amber-200">Demo Mode Data Controls</h3>
              <p className="mt-1 text-xs text-amber-100/80">
                Restore the original simulated incidents, notifications, and contacts for a fresh
                hackathon demonstration.
              </p>
            </div>
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-100 transition hover:bg-amber-500/25"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Database
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
