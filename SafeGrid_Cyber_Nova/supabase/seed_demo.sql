-- ============================================================================
-- SAFEGRID - Optional Demo Seed Data for Supabase
-- ============================================================================
-- Run this AFTER running schema.sql and registering at least one citizen user
-- (e.g. citizen@safegrid.demo) and promoting one responder (responder@safegrid.demo).
-- All seeded records are explicitly flagged with is_demo = true.
-- ============================================================================

-- Replace the emails below if you used different demo accounts:
do $$
declare
  v_citizen_id uuid;
  v_responder_id uuid;
begin
  select id into v_citizen_id from public.profiles where role = 'citizen' order by created_at asc limit 1;
  select id into v_responder_id from public.profiles where role = 'responder' order by created_at asc limit 1;

  if v_citizen_id is null then
    raise exception 'No citizen profile found. Please register a citizen account first.';
  end if;

  -- Sample Emergency Contacts
  insert into public.emergency_contacts (user_id, contact_name, phone, relationship)
  values
    (v_citizen_id, 'Dr. Ananya Nair', '+91 98450 11223', 'Family Doctor'),
    (v_citizen_id, 'Rohan Verma', '+91 98201 44556', 'Brother')
  on conflict do nothing;

  -- Sample Incidents across all categories and statuses (Bengaluru Metro demo area)
  insert into public.incidents (
    incident_code, user_id, reporter_name, reporter_phone, category, description,
    latitude, longitude, location_description, priority, status, response_notes, assigned_responder_id, is_demo, created_at
  ) values
    (
      'SG-DEMO-1001', v_citizen_id, 'Aarav Sharma', '+91 98765 43210',
      'Medical Emergency',
      '[DEMO DATA] Elderly pedestrian experiencing chest pain and shortness of breath near metro station entrance.',
      12.9756, 77.6068, 'MG Road Metro Station, Gate B',
      'Critical', 'Responding',
      'Ambulance Unit A-04 dispatched. ETA 4 minutes. Bystander instructed to keep patient seated and calm.',
      v_responder_id, true, now() - interval '12 minutes'
    ),
    (
      'SG-DEMO-1002', v_citizen_id, 'Priya Menon', '+91 98451 22334',
      'Fire Emergency',
      '[DEMO DATA] Thick grey smoke observed coming from a ground-floor transformer room behind commercial plaza.',
      12.9719, 77.6412, 'Indiranagar 100ft Road, Sector 3',
      'Critical', 'Pending',
      '',
      null, true, now() - interval '4 minutes'
    ),
    (
      'SG-DEMO-1003', v_citizen_id, 'Karthik Rao', '+91 99001 55667',
      'Accident',
      '[DEMO DATA] Two-vehicle collision blocking the left turn lane. Minor injuries reported, traffic backing up.',
      12.9352, 77.6245, 'Koramangala Sony World Signal',
      'High', 'Acknowledged',
      'Traffic control and medical triage team alerted. Area marked for priority clearance.',
      v_responder_id, true, now() - interval '28 minutes'
    ),
    (
      'SG-DEMO-1004', v_citizen_id, 'Meera Iyer', '+91 97400 77889',
      'Natural Disaster',
      '[DEMO DATA] Heavy rainwater accumulation flooding underpass (~1.5 ft). Two stalled hatchbacks blocking exit.',
      12.9592, 77.6974, 'Marathahalli Bridge Underpass',
      'High', 'Responding',
      'Civic flood-pump crew and traffic diversion barricades en route.',
      v_responder_id, true, now() - interval '1 hour'
    ),
    (
      'SG-DEMO-1005', v_citizen_id, 'Sneha Kapoor', '+91 98860 99001',
      'Personal Safety',
      '[DEMO DATA] Street lighting outage along pedestrian walkway behind transit hub; lone commuters requesting patrol.',
      12.9698, 77.5900, 'Cubbon Park West Walkway',
      'Medium', 'Acknowledged',
      'Night patrol unit P-11 routed through west walkway for visibility check.',
      v_responder_id, true, now() - interval '2 hours'
    ),
    (
      'SG-DEMO-1006', v_citizen_id, 'Vikram Desai', '+91 96111 33445',
      'Other Emergency',
      '[DEMO DATA] Downed telecom and power pole leaning over sidewalk after gusty winds. Area cordoned by locals.',
      12.9166, 77.6101, 'BTM Layout 2nd Stage, Main Cross',
      'Medium', 'Resolved',
      'Utility crew secured line, removed fallen pole, and cleared sidewalk safely.',
      v_responder_id, true, now() - interval '6 hours'
    ),
    (
      'SG-DEMO-1007', v_citizen_id, 'Divya Krishnan', '+91 99802 66778',
      'Medical Emergency',
      '[DEMO DATA] Cyclist fell near park loop with suspected wrist fracture. Conscious and stable.',
      12.9784, 77.5950, 'Vidhana Soudha South Gate Loop',
      'High', 'Resolved',
      'First-aid responder stabilized wrist and escorted patient to St. Martha clinic.',
      v_responder_id, true, now() - interval '1 day'
    )
  on conflict (incident_code) do nothing;
end $$;

-- To RESET demo data safely without affecting real incidents:
-- DELETE FROM public.incidents WHERE is_demo = true;
