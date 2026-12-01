export type SportCategory =
  | 'badminton'
  | 'table_tennis'
  | 'squash'
  | 'gym'
  | 'swimming'
  | 'basketball'
  | 'football';

export interface SportCourt {
  id: string;
  name: string;
  sport: SportCategory;
  facility: string;
  capacity: number;
}

export interface TimeSlot {
  id: string;
  sport: SportCategory;
  courtId: string;
  courtName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // "17:00"
  endTime: string; // "18:00"
  totalCapacity: number;
  bookedCount: number;
  status: 'available' | 'filling_fast' | 'full' | 'booked_by_user';
  creditHours: number; // 1.0
}

export interface ReverseEngineeredEndpoint {
  url: string;
  method: 'POST' | 'GET' | 'PUT';
  headers: Record<string, string>;
  cookieString?: string;
  bodyTemplate?: string;
  sourceType: 'curl_paste' | 'preset' | 'manual';
  lastTestedMs?: number;
  lastTestStatus?: string;
}

export interface SniperConfig {
  collegeEmail: string;
  password?: string; // Volatile in-memory only; never persisted to localStorage
  studentPrn: string;
  studentName: string;
  authToken: string; // Volatile in-memory only; never persisted to localStorage
  autoLoginOnExpiry: boolean;
  primarySport: SportCategory;
  preferredCourts: string[];
  fallbackSport: SportCategory | 'none';
  preferredTimeWindows: string[];
  dropHour: number;
  dropMinute: number;
  dropSecond: number;
  preFireOffsetMs: number;
  burstCount: number;
  isArmed: boolean;
  autoSolveCheck: boolean;
  customEndpoint?: ReverseEngineeredEndpoint;
}

export interface VolatileSessionSecrets {
  password: string;
  authToken: string;
  cookieString: string;
  sensitiveHeaders: Record<string, string>;
}

export interface CreditRecord {
  id: string;
  bookingRef: string;
  sport: SportCategory;
  courtName: string;
  date: string;
  timeSlot: string;
  hours: number;
  status: 'attended' | 'upcoming' | 'missed' | 'cancelled';
  verifiedByFaculty: boolean;
  notes?: string;
}

export interface StudentProfile {
  id: string;
  label: string;
  createdAt: string;
  config: SniperConfig; // Stored without sensitive credentials/tokens
  creditRecords: CreditRecord[];
  hasTestedSandbox: boolean;
  hasExportedScript: boolean;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  latencyMs?: number;
  payloadSummary?: string;
}
