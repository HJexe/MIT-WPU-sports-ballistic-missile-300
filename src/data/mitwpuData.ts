import {
  SportCourt,
  TimeSlot,
  CreditRecord,
  SniperConfig,
  StudentProfile,
  ReverseEngineeredEndpoint,
} from '../types';

export const MIT_COURTS: SportCourt[] = [
  { id: 'badm_c1', name: 'Badminton Court 1 (Indoor Synthetic)', sport: 'badminton', facility: 'Dronacharya Complex - Hall A', capacity: 4 },
  { id: 'badm_c2', name: 'Badminton Court 2 (Indoor Synthetic)', sport: 'badminton', facility: 'Dronacharya Complex - Hall A', capacity: 4 },
  { id: 'badm_c3', name: 'Badminton Court 3 (Wooden Floor)', sport: 'badminton', facility: 'Dronacharya Complex - Hall A', capacity: 4 },
  { id: 'badm_c4', name: 'Badminton Court 4 (Wooden Floor)', sport: 'badminton', facility: 'Dronacharya Complex - Hall A', capacity: 4 },
  { id: 'tt_t1', name: 'Table Tennis Table 1 (Stag Pro)', sport: 'table_tennis', facility: 'Dronacharya Complex - TT Arena', capacity: 2 },
  { id: 'tt_t2', name: 'Table Tennis Table 2 (Stag Pro)', sport: 'table_tennis', facility: 'Dronacharya Complex - TT Arena', capacity: 2 },
  { id: 'tt_t3', name: 'Table Tennis Table 3 (Butterfly)', sport: 'table_tennis', facility: 'Dronacharya Complex - TT Arena', capacity: 2 },
  { id: 'tt_t4', name: 'Table Tennis Table 4 (Butterfly)', sport: 'table_tennis', facility: 'Dronacharya Complex - TT Arena', capacity: 2 },
  { id: 'tt_t5', name: 'Table Tennis Table 5 (Practice)', sport: 'table_tennis', facility: 'Dronacharya Complex - TT Arena', capacity: 2 },
  { id: 'tt_t6', name: 'Table Tennis Table 6 (Practice)', sport: 'table_tennis', facility: 'Dronacharya Complex - TT Arena', capacity: 2 },
  { id: 'sq_c1', name: 'Squash Court 1 (Glass Back)', sport: 'squash', facility: 'Dronacharya Complex - Ground Fl.', capacity: 2 },
  { id: 'sq_c2', name: 'Squash Court 2 (Standard)', sport: 'squash', facility: 'Dronacharya Complex - Ground Fl.', capacity: 2 },
  { id: 'gym_main', name: 'Fitness & Cardio Studio', sport: 'gym', facility: 'Dronacharya Complex - 1st Floor', capacity: 25 },
  { id: 'swim_pool', name: 'Swimming Pool (25m Heated)', sport: 'swimming', facility: 'MIT Aquatic Center', capacity: 15 },
  { id: 'bb_court', name: 'Basketball Court (Main)', sport: 'basketball', facility: 'Campus Sports Ground', capacity: 12 },
  { id: 'fb_turf', name: 'Football / Multi-Sport Turf', sport: 'football', facility: 'Kothrud Main Ground', capacity: 18 },
];

export const TIME_WINDOWS = [
  '06:00-07:00',
  '07:00-08:00',
  '08:00-09:00',
  '09:00-10:00',
  '16:00-17:00',
  '17:00-18:00',
  '18:00-19:00',
  '19:00-20:00',
  '20:00-21:00',
];

export const DEFAULT_ENDPOINT_TEMPLATE: ReverseEngineeredEndpoint = {
  url: 'https://sports.mitwpu.edu.in/api/v1/sports/slots/reserve',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  bodyTemplate: '{"court_id":"badm_c1","time_slot":"17:00-18:00","sport":"badminton"}',
  sourceType: 'preset',
};

export function createBlankSniperConfig(): SniperConfig {
  return {
    collegeEmail: '',
    password: '',
    studentPrn: '',
    studentName: '',
    authToken: '',
    autoLoginOnExpiry: true,
    primarySport: 'badminton',
    preferredCourts: ['badm_c1', 'badm_c2'],
    fallbackSport: 'table_tennis',
    preferredTimeWindows: ['17:00-18:00', '18:00-19:00'],
    dropHour: 8,
    dropMinute: 0,
    dropSecond: 0,
    preFireOffsetMs: 250,
    burstCount: 3,
    isArmed: false,
    autoSolveCheck: true,
    customEndpoint: {
      ...DEFAULT_ENDPOINT_TEMPLATE,
      headers: { ...DEFAULT_ENDPOINT_TEMPLATE.headers },
    },
  };
}

export function createBlankProfile(label = 'Student Profile 1'): StudentProfile {
  return {
    id: `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label,
    createdAt: new Date().toISOString(),
    config: createBlankSniperConfig(),
    creditRecords: [],
    hasTestedSandbox: false,
    hasExportedScript: false,
  };
}

// Optional sample records users can load into an empty ledger for previewing
export const SAMPLE_CREDIT_RECORDS: CreditRecord[] = [
  {
    id: 'sample-1',
    bookingRef: 'WPU-SP-89412',
    sport: 'badminton',
    courtName: 'Badminton Court 1',
    date: '2026-10-24',
    timeSlot: '17:00-18:00',
    hours: 1.0,
    status: 'attended',
    verifiedByFaculty: true,
    notes: 'Sample verified session at Dronacharya turnstile',
  },
  {
    id: 'sample-2',
    bookingRef: 'WPU-SP-89104',
    sport: 'badminton',
    courtName: 'Badminton Court 2',
    date: '2026-10-22',
    timeSlot: '07:00-08:00',
    hours: 1.0,
    status: 'attended',
    verifiedByFaculty: true,
  },
  {
    id: 'sample-3',
    bookingRef: 'WPU-SP-88761',
    sport: 'table_tennis',
    courtName: 'Table Tennis Table 1',
    date: '2026-10-20',
    timeSlot: '18:00-19:00',
    hours: 1.0,
    status: 'attended',
    verifiedByFaculty: true,
  },
  {
    id: 'sample-4',
    bookingRef: 'WPU-SP-90114',
    sport: 'badminton',
    courtName: 'Badminton Court 1',
    date: '2026-10-30',
    timeSlot: '17:00-18:00',
    hours: 1.0,
    status: 'upcoming',
    verifiedByFaculty: false,
    notes: 'Sample upcoming booking',
  },
];

export function generateInitialSlots(): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  [today, tomorrow].forEach((date, dateIdx) => {
    MIT_COURTS.forEach((court, courtIdx) => {
      TIME_WINDOWS.forEach((win, winIdx) => {
        const [startTime, endTime] = win.split('-');
        const isEvening = startTime.startsWith('17') || startTime.startsWith('18') || startTime.startsWith('19');
        const isBadminton = court.sport === 'badminton';

        // Deterministic availability mix so UI looks realistic without pre-claiming slots for a hardcoded user
        let status: TimeSlot['status'] = 'available';
        let booked = (courtIdx + winIdx + dateIdx) % (court.capacity + 1);

        if (isBadminton && isEvening) {
          booked = court.capacity;
          status = 'full';
        } else if (booked >= court.capacity) {
          booked = court.capacity;
          status = 'full';
        } else if (booked >= court.capacity - 1) {
          status = 'filling_fast';
        }

        slots.push({
          id: `slot_${court.id}_${date}_${startTime.replace(':', '')}`,
          sport: court.sport,
          courtId: court.id,
          courtName: court.name,
          date,
          startTime,
          endTime,
          totalCapacity: court.capacity,
          bookedCount: booked,
          status,
          creditHours: 1.0,
        });
      });
    });
  });

  return slots;
}
