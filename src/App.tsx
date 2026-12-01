import React, { useState, useEffect } from 'react';
import {
  SniperConfig,
  CreditRecord,
  TimeSlot,
  AuditLogItem,
  StudentProfile,
  VolatileSessionSecrets,
} from './types';
import {
  createBlankProfile,
  createBlankSniperConfig,
  SAMPLE_CREDIT_RECORDS,
  generateInitialSlots,
} from './data/mitwpuData';
import { splitEndpointHeaders } from './utils/curlParser';
import { Header, NavTab } from './components/Header';
import { WorkspaceBar } from './components/WorkspaceBar';
import { SniperCockpit } from './components/SniperCockpit';
import { CreditTracker } from './components/CreditTracker';
import { SlotScanner } from './components/SlotScanner';
import { SandboxSimulator } from './components/SandboxSimulator';
import { UserscriptModal } from './components/UserscriptModal';
import { HowToUseModal } from './components/HowToUseModal';
import { AuditConsole } from './components/AuditConsole';
import { ReverseEngineerWorkbench } from './components/ReverseEngineerWorkbench';
import confetti from 'canvas-confetti';

const PROFILES_STORAGE_KEY = 'mit_wpu_profiles_v2';
const ACTIVE_PROFILE_STORAGE_KEY = 'mit_wpu_active_profile_v2';

const EMPTY_SECRETS: VolatileSessionSecrets = {
  password: '',
  authToken: '',
  cookieString: '',
  sensitiveHeaders: {},
};

function stripSensitiveConfigFields(config: SniperConfig): SniperConfig {
  const cleanedEndpoint = config.customEndpoint
    ? {
        ...config.customEndpoint,
        cookieString: undefined,
        headers: splitEndpointHeaders(config.customEndpoint.headers || {}).publicHeaders,
      }
    : undefined;

  return {
    ...config,
    password: '',
    authToken: '',
    customEndpoint: cleanedEndpoint,
  };
}

function sanitizeProfileForStorage(profile: StudentProfile): StudentProfile {
  return {
    ...profile,
    config: stripSensitiveConfigFields(profile.config),
  };
}

function loadInitialProfiles(): StudentProfile[] {
  try {
    // Purge legacy keys that previously stored unstripped configs
    localStorage.removeItem('mit_wpu_sniper_cfg');
    localStorage.removeItem('mit_wpu_credit_records');

    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p) => ({
          ...createBlankProfile(p.label || 'Student Profile'),
          ...p,
          config: stripSensitiveConfigFields({
            ...createBlankSniperConfig(),
            ...(p.config || {}),
          }),
          creditRecords: Array.isArray(p.creditRecords) ? p.creditRecords : [],
          hasTestedSandbox: Boolean(p.hasTestedSandbox),
          hasExportedScript: Boolean(p.hasExportedScript),
        }));
      }
    }
  } catch {
    // Fallback cleanly to blank profile
  }
  return [createBlankProfile('Student Profile 1')];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('cockpit');

  const [profiles, setProfiles] = useState<StudentProfile[]>(() => loadInitialProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY);
      if (savedId) return savedId;
    } catch {}
    return '';
  });

  // Strictly volatile in-memory secrets keyed by profileId; never written to localStorage
  const [secretsByProfileId, setSecretsByProfileId] = useState<Record<string, VolatileSessionSecrets>>({});

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0];

  const activeSecrets: VolatileSessionSecrets =
    secretsByProfileId[activeProfile.id] || EMPTY_SECRETS;

  // Ensure activeProfileId stays valid
  useEffect(() => {
    if (!profiles.some((p) => p.id === activeProfileId)) {
      setActiveProfileId(profiles[0].id);
    }
  }, [profiles, activeProfileId]);

  // Persist only non-sensitive profile data to localStorage
  useEffect(() => {
    try {
      const safeProfiles = profiles.map(sanitizeProfileForStorage);
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(safeProfiles));
      if (activeProfile?.id) {
        localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, activeProfile.id);
      }
    } catch {}
  }, [profiles, activeProfile?.id]);

  const [slots, setSlots] = useState<TimeSlot[]>(() => generateInitialSlots());
  const [logs, setLogs] = useState<AuditLogItem[]>([
    {
      id: 'log-boot',
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      type: 'info',
      message: 'Workspace initialized with blank multi-profile defaults. Passwords remain in volatile memory only.',
    },
  ]);

  const [isUserscriptModalOpen, setIsUserscriptModalOpen] = useState<boolean>(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState<boolean>(false);
  const [isFiring, setIsFiring] = useState<boolean>(false);
  const [lastBurstLatency, setLastBurstLatency] = useState<number | undefined>(undefined);
  const [bookingSlotId, setBookingSlotId] = useState<string | null>(null);
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  const addLog = (
    type: AuditLogItem['type'],
    message: string,
    latencyMs?: number,
    payloadSummary?: string
  ) => {
    const item: AuditLogItem = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      type,
      message,
      latencyMs,
      payloadSummary,
    };
    setLogs((prev) => [item, ...prev].slice(0, 100));
  };

  const notify = (msg: string) => {
    setActiveNotification(msg);
    setTimeout(() => setActiveNotification(null), 4000);
  };

  const updateActiveProfile = (updater: (profile: StudentProfile) => StudentProfile) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? updater(p) : p))
    );
  };

  const handleUpdateConfig = (newConfig: SniperConfig) => {
    updateActiveProfile((p) => ({
      ...p,
      config: stripSensitiveConfigFields(newConfig),
    }));
  };

  const handleUpdateSecrets = (partial: Partial<VolatileSessionSecrets>) => {
    setSecretsByProfileId((prev) => ({
      ...prev,
      [activeProfile.id]: {
        ...(prev[activeProfile.id] || EMPTY_SECRETS),
        ...partial,
      },
    }));
  };

  const handleCreateProfile = (label: string) => {
    const fresh = createBlankProfile(label);
    setProfiles((prev) => [...prev, fresh]);
    setActiveProfileId(fresh.id);
    addLog('info', `Created blank profile "${fresh.label}".`);
    notify(`Switched to new profile: ${fresh.label}`);
  };

  const handleRenameProfile = (profileId: string, newLabel: string) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, label: newLabel } : p))
    );
    notify(`Renamed profile to ${newLabel}`);
  };

  const handleDeleteProfile = (profileId: string) => {
    if (profiles.length <= 1) return;
    const remaining = profiles.filter((p) => p.id !== profileId);
    setProfiles(remaining);
    setSecretsByProfileId((prev) => {
      const next = { ...prev };
      delete next[profileId];
      return next;
    });
    if (activeProfileId === profileId) {
      setActiveProfileId(remaining[0].id);
    }
    notify('Deleted student profile.');
  };

  const handleTriggerBurst = () => {
    if (isFiring) return;
    setIsFiring(true);

    const cfg = activeProfile.config;
    const endpointUrl = cfg.customEndpoint?.url || 'https://sports.mitwpu.edu.in/api/v1/sports/slots/reserve';
    addLog('info', `[${activeProfile.label}] Dispatched ${cfg.burstCount}x simulated burst to ${endpointUrl}`);

    const latency = Math.floor(45 + Math.random() * 45);
    setLastBurstLatency(latency);

    setTimeout(() => {
      const candidate =
        slots.find(
          (s) =>
            s.sport === cfg.primarySport &&
            s.status === 'available' &&
            cfg.preferredTimeWindows.includes(`${s.startTime}-${s.endTime}`)
        ) ||
        slots.find((s) => s.sport === cfg.primarySport && s.status === 'available') ||
        slots.find((s) => s.status === 'available');

      if (candidate) {
        setSlots((prev) =>
          prev.map((s) =>
            s.id === candidate.id ? { ...s, status: 'booked_by_user', bookedCount: s.totalCapacity } : s
          )
        );

        const newRecord: CreditRecord = {
          id: `cred-${Date.now()}`,
          bookingRef: `WPU-SNIP-${Math.floor(10000 + Math.random() * 90000)}`,
          sport: candidate.sport,
          courtName: candidate.courtName,
          date: candidate.date,
          timeSlot: `${candidate.startTime}-${candidate.endTime}`,
          hours: 1.0,
          status: 'upcoming',
          verifiedByFaculty: false,
          notes: `Simulated burst reservation (${latency}ms)`,
        };

        updateActiveProfile((p) => ({
          ...p,
          creditRecords: [newRecord, ...p.creditRecords],
        }));

        addLog(
          'success',
          `[${activeProfile.label}] Simulated slot secured: ${candidate.courtName} (${candidate.startTime}-${candidate.endTime})`,
          latency
        );

        notify(`${candidate.courtName} added to ${activeProfile.label}'s upcoming ledger (${latency}ms).`);

        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#ffffff', '#a1a1aa', '#71717a'],
        });
      } else {
        addLog('warning', `Burst completed in ${latency}ms, all matching slots full.`, latency);
        notify('All matching slots full. Try adjusting time windows or fallback sport.');
      }

      setIsFiring(false);
    }, latency);
  };

  const handleBookSlot = (slot: TimeSlot) => {
    setBookingSlotId(slot.id);
    const latency = Math.floor(60 + Math.random() * 30);

    setTimeout(() => {
      setSlots((prev) =>
        prev.map((s) =>
          s.id === slot.id ? { ...s, status: 'booked_by_user', bookedCount: s.totalCapacity } : s
        )
      );

      const newRecord: CreditRecord = {
        id: `cred-${Date.now()}`,
        bookingRef: `WPU-DIR-${Math.floor(10000 + Math.random() * 90000)}`,
        sport: slot.sport,
        courtName: slot.courtName,
        date: slot.date,
        timeSlot: `${slot.startTime}-${slot.endTime}`,
        hours: 1.0,
        status: 'upcoming',
        verifiedByFaculty: false,
        notes: `Manual 1-click simulation (${latency}ms)`,
      };

      updateActiveProfile((p) => ({
        ...p,
        creditRecords: [newRecord, ...p.creditRecords],
      }));

      addLog('success', `[${activeProfile.label}] Reserved ${slot.courtName} (${slot.startTime}-${slot.endTime})`, latency);
      notify(`Reserved ${slot.courtName} at ${slot.startTime}!`);
      setBookingSlotId(null);
    }, latency);
  };

  const handleAddCreditRecord = (newRec: Omit<CreditRecord, 'id'>) => {
    const item: CreditRecord = {
      id: `cred-${Date.now()}`,
      ...newRec,
    };
    updateActiveProfile((p) => ({
      ...p,
      creditRecords: [item, ...p.creditRecords],
    }));
    addLog('info', `[${activeProfile.label}] Logged ${item.hours}h for ${item.courtName}`);
    notify(`Logged ${item.hours}h for ${item.courtName}`);
  };

  const handleUpdateCreditStatus = (id: string, status: CreditRecord['status']) => {
    updateActiveProfile((p) => ({
      ...p,
      creditRecords: p.creditRecords.map((r) =>
        r.id === id ? { ...r, status, verifiedByFaculty: status === 'attended' } : r
      ),
    }));
    addLog('success', `[${activeProfile.label}] Marked session ${id} as ${status.toUpperCase()}`);
    notify(`Session marked as ${status}`);
  };

  const handleLoadSampleHistory = () => {
    updateActiveProfile((p) => ({
      ...p,
      creditRecords: SAMPLE_CREDIT_RECORDS.map((r) => ({ ...r, id: `${r.id}-${Date.now()}` })),
    }));
    addLog('info', `[${activeProfile.label}] Loaded sample credit history for preview.`);
    notify('Sample credit history loaded.');
  };

  const handleSimulatedBookingSuccess = (court: string, time: string, latency: number) => {
    updateActiveProfile((p) => ({ ...p, hasTestedSandbox: true }));
    addLog('success', `[SANDBOX] Simulated sniper drop: ${court} (${time})`, latency);
  };

  const hoursCompleted = activeProfile.creditRecords
    .filter((r) => r.status === 'attended')
    .reduce((sum, r) => sum + r.hours, 0);

  const step1Done =
    activeProfile.config.collegeEmail.trim().toLowerCase().endsWith('@mitwpu.edu.in') &&
    activeProfile.config.studentPrn.trim().length >= 6;
  const step2Done =
    activeProfile.config.preferredCourts.length > 0 &&
    activeProfile.config.preferredTimeWindows.length > 0;
  const completedStepsCount = [
    step1Done,
    step2Done,
    activeProfile.hasTestedSandbox,
    activeProfile.hasExportedScript,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col">
      {activeNotification && (
        <div className="fixed top-20 right-6 z-50 bg-white text-black border border-zinc-200 px-4 py-2.5 rounded-lg font-bold text-xs shadow-2xl flex items-center gap-2">
          <span>{activeNotification}</span>
        </div>
      )}

      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hoursCompleted={hoursCompleted}
        totalTargetHours={30}
        completedStepsCount={completedStepsCount}
        onOpenGuide={() => setIsGuideModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <WorkspaceBar
          profiles={profiles}
          activeProfile={activeProfile}
          onSelectProfile={(id) => {
            setActiveProfileId(id);
            const target = profiles.find((p) => p.id === id);
            if (target) notify(`Switched profile to ${target.label}`);
          }}
          onCreateProfile={handleCreateProfile}
          onRenameProfile={handleRenameProfile}
          onDeleteProfile={handleDeleteProfile}
          isArmed={activeProfile.config.isArmed}
          onToggleArmed={() =>
            handleUpdateConfig({
              ...activeProfile.config,
              isArmed: !activeProfile.config.isArmed,
            })
          }
          onOpenUserscript={() => setIsUserscriptModalOpen(true)}
          onTriggerBurst={handleTriggerBurst}
          isFiring={isFiring}
        />

        {activeTab === 'cockpit' && (
          <div className="space-y-6">
            <SniperCockpit
              profileLabel={activeProfile.label}
              config={activeProfile.config}
              password={activeSecrets.password}
              onUpdateConfig={handleUpdateConfig}
              onUpdatePassword={(pwd) => handleUpdateSecrets({ password: pwd })}
              onTriggerBurst={handleTriggerBurst}
              onOpenUserscript={() => setIsUserscriptModalOpen(true)}
              onOpenSandbox={() => setActiveTab('sandbox')}
              onOpenGuide={() => setIsGuideModalOpen(true)}
              hasTestedSandbox={activeProfile.hasTestedSandbox}
              hasExportedScript={activeProfile.hasExportedScript}
              isFiring={isFiring}
              lastBurstLatency={lastBurstLatency}
            />

            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-zinc-400 block font-medium">
                  {activeProfile.label} · Graduation Requirement Progress
                </span>
                <span className="text-lg font-bold text-white tabular-nums">
                  {hoursCompleted.toFixed(1)} of 30.0 Physical Education Hours Attended ({Math.round((hoursCompleted / 30) * 100)}%)
                </span>
                <span className="text-xs text-zinc-500 block mt-0.5 tabular-nums">
                  Remaining needed: {Math.max(0, 30 - hoursCompleted).toFixed(1)} hours · Dronacharya Sports Complex
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('credits')}
                className="px-4 py-2 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
              >
                View Credit Ledger →
              </button>
            </div>

            <AuditConsole logs={logs} onClearLogs={() => setLogs([])} />
          </div>
        )}

        {activeTab === 'credits' && (
          <CreditTracker
            profileLabel={activeProfile.label}
            records={activeProfile.creditRecords}
            onAddRecord={handleAddCreditRecord}
            onUpdateStatus={handleUpdateCreditStatus}
            onLoadSampleHistory={handleLoadSampleHistory}
            targetHours={30}
          />
        )}

        {activeTab === 'slots' && (
          <SlotScanner
            slots={slots}
            onBookSlot={handleBookSlot}
            bookingSlotId={bookingSlotId}
          />
        )}

        {activeTab === 'sandbox' && (
          <SandboxSimulator
            config={activeProfile.config}
            onSimulatedBookingSuccess={handleSimulatedBookingSuccess}
          />
        )}

        {activeTab === 'reverse' && (
          <ReverseEngineerWorkbench
            config={activeProfile.config}
            secrets={activeSecrets}
            onUpdateConfig={handleUpdateConfig}
            onUpdateSecrets={handleUpdateSecrets}
            onLogEvent={addLog}
          />
        )}
      </main>

      <HowToUseModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
        activeProfile={activeProfile}
        onNavigateTab={setActiveTab}
        onOpenUserscript={() => setIsUserscriptModalOpen(true)}
        onCreateNewProfile={handleCreateProfile}
      />

      <UserscriptModal
        profileLabel={activeProfile.label}
        config={activeProfile.config}
        password={activeSecrets.password}
        isOpen={isUserscriptModalOpen}
        onClose={() => setIsUserscriptModalOpen(false)}
        onScriptExported={() =>
          updateActiveProfile((p) => ({ ...p, hasExportedScript: true }))
        }
      />

      <footer className="border-t border-zinc-800/80 bg-black py-6 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Mit wpu sports sniper 3000 · MIT World Peace University (Pune)</span>
          <span className="font-mono text-[11px] text-zinc-600">
            Dronacharya Complex · Multi-Profile Ready
          </span>
        </div>
      </footer>
    </div>
  );
}
