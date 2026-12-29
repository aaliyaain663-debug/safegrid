export const EMERGENCY_CATEGORIES = [
  {
    id: 'Medical Emergency',
    label: 'Medical Emergency',
    shortLabel: 'Medical',
    description: 'Cardiac events, severe injury, breathing trouble, unconsciousness',
    defaultPriority: 'Critical',
    color: '#ef4444',
    bgClass: 'bg-red-500/15 text-red-300 border-red-500/30',
    iconBg: 'bg-red-500/15 text-red-400',
    icon: 'HeartPulse',
  },
  {
    id: 'Fire Emergency',
    label: 'Fire Emergency',
    shortLabel: 'Fire',
    description: 'Active flames, heavy smoke, gas leak, electrical fire',
    defaultPriority: 'Critical',
    color: '#f97316',
    bgClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    iconBg: 'bg-orange-500/15 text-orange-400',
    icon: 'Flame',
  },
  {
    id: 'Accident',
    label: 'Accident',
    shortLabel: 'Accident',
    description: 'Road collisions, pedestrian impact, workplace or transit mishap',
    defaultPriority: 'High',
    color: '#f59e0b',
    bgClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    iconBg: 'bg-amber-500/15 text-amber-400',
    icon: 'Car',
  },
  {
    id: 'Natural Disaster',
    label: 'Natural Disaster',
    shortLabel: 'Disaster',
    description: 'Flooding, earthquake damage, cyclone, landslide, storm hazard',
    defaultPriority: 'High',
    color: '#06b6d4',
    bgClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    iconBg: 'bg-cyan-500/15 text-cyan-400',
    icon: 'CloudLightning',
  },
  {
    id: 'Personal Safety',
    label: 'Personal Safety',
    shortLabel: 'Safety',
    description: 'Harassment, threat, unsafe area, missing person concern',
    defaultPriority: 'High',
    color: '#a855f7',
    bgClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    iconBg: 'bg-purple-500/15 text-purple-400',
    icon: 'ShieldAlert',
  },
  {
    id: 'Other Emergency',
    label: 'Other Emergency',
    shortLabel: 'Other',
    description: 'Downed power lines, structural hazard, utility failure, urgent help',
    defaultPriority: 'Medium',
    color: '#64748b',
    bgClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    iconBg: 'bg-slate-500/15 text-slate-300',
    icon: 'AlertTriangle',
  },
];

export const INCIDENT_STATUSES = [
  {
    id: 'Pending',
    label: 'Pending',
    color: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    dotClass: 'bg-amber-400',
    description: 'Alert received and awaiting responder acknowledgement.',
  },
  {
    id: 'Acknowledged',
    label: 'Acknowledged',
    color: '#06b6d4',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
    dotClass: 'bg-cyan-400',
    description: 'Incident reviewed by command centre and queued for dispatch.',
  },
  {
    id: 'Responding',
    label: 'Responding',
    color: '#3b82f6',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/35',
    dotClass: 'bg-blue-400',
    description: 'Response team is actively en route or handling the scene.',
  },
  {
    id: 'Resolved',
    label: 'Resolved',
    color: '#10b981',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    dotClass: 'bg-emerald-400',
    description: 'Incident closed and scene reported safe.',
  },
];

export const PRIORITY_LEVELS = [
  {
    id: 'Critical',
    label: 'Critical',
    color: '#ef4444',
    badgeClass: 'bg-red-500/20 text-red-300 border-red-500/40',
    rank: 4,
  },
  {
    id: 'High',
    label: 'High',
    color: '#f97316',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
    rank: 3,
  },
  {
    id: 'Medium',
    label: 'Medium',
    color: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    rank: 2,
  },
  {
    id: 'Low',
    label: 'Low',
    color: '#06b6d4',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
    rank: 1,
  },
];

export const DEFAULT_MAP_CENTER = [12.9716, 77.5946]; // Bengaluru Metro demo hub
export const DEFAULT_MAP_ZOOM = 12;

export function getCategoryMeta(category) {
  return (
    EMERGENCY_CATEGORIES.find((c) => c.id === category) ||
    EMERGENCY_CATEGORIES[EMERGENCY_CATEGORIES.length - 1]
  );
}

export function getStatusMeta(status) {
  return INCIDENT_STATUSES.find((s) => s.id === status) || INCIDENT_STATUSES[0];
}

export function getPriorityMeta(priority) {
  return PRIORITY_LEVELS.find((p) => p.id === priority) || PRIORITY_LEVELS[2];
}

export const SAFETY_GUIDES = [
  {
    id: 'medical',
    title: 'Medical Emergencies',
    subtitle: 'First steps while professional medical care is on the way',
    icon: 'HeartPulse',
    accent: 'red',
    summary:
      'Stay calm, ensure the area is safe, and trigger emergency assistance immediately before attempting basic stabilization.',
    dos: [
      'Check if the scene is safe before approaching the injured or ill person.',
      'Check responsiveness and normal breathing; shout for nearby assistance.',
      'Apply firm, steady direct pressure with a clean cloth to control severe bleeding.',
      'Keep the person warm, still, and reassured while waiting for paramedics.',
      'Note the exact time symptoms began and any known allergies or medications.',
    ],
    donts: [
      'Do not move someone with a suspected head, neck, or spinal injury unless in immediate danger.',
      'Do not give food or water to an unconscious, drowsy, or choking person.',
      'Do not leave a critically ill person unattended if you can stay safely.',
    ],
    checklist: ['First-aid kit', 'Emergency medications', 'Allergy card', 'Clean bandages'],
  },
  {
    id: 'fire',
    title: 'Fire Safety',
    subtitle: 'Evacuation, smoke safety, and preventing fire spread',
    icon: 'Flame',
    accent: 'orange',
    summary:
      'Smoke and toxic gases spread faster than flames. Prioritize evacuation and alert emergency responders from a safe distance.',
    dos: [
      'Raise the nearest fire alarm and alert others as you exit.',
      'Stay low beneath smoke layers where air is cooler and clearer.',
      'Feel closed doors with the back of your hand before opening; if hot, use an alternate route.',
      'Close doors behind you (do not lock) to slow fire and smoke spread.',
      'If clothing catches fire: Stop, Drop, and Roll to smother flames.',
    ],
    donts: [
      'Never use elevators during a fire emergency—always take the stairs.',
      'Do not pour water on grease, oil, or live electrical fires.',
      'Never re-enter a burning building for valuables or documents.',
    ],
    checklist: ['Know two exits', 'ABC extinguisher', 'Smoke detector check', 'Torch/flashlight'],
  },
  {
    id: 'flood',
    title: 'Flood Preparedness',
    subtitle: 'Responding safely to flash floods, urban waterlogging, and rising water',
    icon: 'Waves',
    accent: 'cyan',
    summary:
      'Even shallow moving water can knock over adults and stall vehicles. Move to higher ground early and avoid electrical hazards.',
    dos: [
      'Move immediately to higher floors or elevated terrain when warnings are issued.',
      'Turn off main electricity and gas valves if instructed and safe to do so.',
      'Monitor official weather and civic advisories continuously.',
      'Keep drinking water, charged power banks, and essential medicines in waterproof bags.',
      'Report flooded underpasses, downed wires, and stranded individuals immediately.',
    ],
    donts: [
      'Do not walk, swim, or drive through moving floodwater ("Turn Around, Don’t Drown").',
      'Never touch electrical panels or appliances while standing on wet surfaces.',
      'Do not drink floodwater or assume submerged manholes are covered.',
    ],
    checklist: ['Waterproof pouch', 'Drinking water', 'Battery radio/phone', 'Whistle'],
  },
  {
    id: 'earthquake',
    title: 'Earthquake Safety',
    subtitle: 'Drop, Cover, and Hold On during shaking and aftershocks',
    icon: 'Activity',
    accent: 'amber',
    summary:
      'Most injuries during earthquakes happen from falling objects or rushing outdoors while shaking is active.',
    dos: [
      'DROP onto your hands and knees before the shaking knocks you down.',
      'COVER your head and neck under a sturdy table or desk away from windows.',
      'HOLD ON to your shelter until shaking completely stops.',
      'If outdoors, move to an open space away from buildings, poles, and glass.',
      'Expect aftershocks and evacuate damaged structures cautiously once shaking stops.',
    ],
    donts: [
      'Do not run toward stairs or doorways while the ground is actively shaking.',
      'Do not stand beneath hanging lights, heavy shelves, or glass facades.',
      'Do not light matches or candles if you smell gas—exit immediately and report it.',
    ],
    checklist: ['Sturdy shoes nearby', 'Flashlight', 'Gas shutoff knowledge', 'Emergency whistle'],
  },
  {
    id: 'road',
    title: 'Road Accident Safety',
    subtitle: 'Protecting the scene and supporting injured motorists safely',
    icon: 'Car',
    accent: 'blue',
    summary:
      'Secondary collisions are a major hazard at accident sites. Secure visibility first before assisting anyone.',
    dos: [
      'Move your own vehicle safely off the lane and switch on hazard warning lights.',
      'Set reflective warning triangles or flares if available and safe to place.',
      'Submit location coordinates, vehicle count, and visible injury count via SOS.',
      'Keep traffic moving cautiously away from the damaged area without crowding victims.',
      'Share vehicle details and exact landmarks (pillars, exits, signals) with responders.',
    ],
    donts: [
      'Do not pull trapped occupants out unless there is immediate fire or explosion danger.',
      'Do not remove helmets from unconscious motorcyclists unless airway is blocked.',
      'Do not stand between two vehicles or block emergency access lanes.',
    ],
    checklist: ['Warning triangle', 'Reflective vest', 'Basic trauma kit', 'Emergency numbers'],
  },
  {
    id: 'general',
    title: 'General Preparedness',
    subtitle: 'Build a personal emergency plan before an incident happens',
    icon: 'ShieldCheck',
    accent: 'emerald',
    summary:
      'Preparation reduces reaction time from minutes to seconds. Maintain an updated profile and emergency contact list.',
    dos: [
      'Store at least two trusted emergency contacts in your SAFEGRID profile.',
      'Prepare a 72-hour go-bag with water, non-perishable food, torch, cash, and ID copies.',
      'Keep your phone battery above 30% during severe weather or late travel.',
      'Share live travel plans with family when commuting through unfamiliar areas.',
      'Review evacuation assembly points at your home, campus, and workplace.',
    ],
    donts: [
      'Do not rely solely on one communication method—keep offline contact numbers written down.',
      'Do not spread unverified emergency rumors on social media.',
      'Do not misuse emergency SOS reporting for non-urgent tests or pranks.',
    ],
    checklist: ['Go-bag ready', 'ID photocopies', 'Power bank', 'Printed contacts'],
  },
];

export const EMERGENCY_HOTLINES = [
  { label: 'Universal Emergency (India)', number: '112', note: 'Police, Fire & Medical' },
  { label: 'Medical / Ambulance', number: '108', note: 'Emergency medical care' },
  { label: 'Fire & Rescue', number: '101', note: 'Fire brigade dispatch' },
  { label: 'US / Canada Emergency', number: '911', note: 'All emergency services' },
];
