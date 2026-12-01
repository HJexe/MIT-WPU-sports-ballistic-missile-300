import React, { useState } from 'react';
import { StudentProfile } from '../types';
import { NavTab } from './Header';
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  ArrowLeft,
  UserPlus,
  Target,
  Play,
  Code2,
  ExternalLink,
  Shield,
  X,
} from 'lucide-react';

interface HowToUseModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: StudentProfile;
  onNavigateTab: (tab: NavTab) => void;
  onOpenUserscript: () => void;
  onCreateNewProfile: (label: string) => void;
}

export const HowToUseModal: React.FC<HowToUseModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  onNavigateTab,
  onOpenUserscript,
  onCreateNewProfile,
}) => {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [friendName, setFriendName] = useState<string>('');

  if (!isOpen) return null;

  const { config } = activeProfile;
  const step1Done =
    config.collegeEmail.trim().toLowerCase().endsWith('@mitwpu.edu.in') &&
    config.studentPrn.trim().length >= 6;
  const step2Done =
    config.preferredCourts.length > 0 && config.preferredTimeWindows.length > 0;
  const step3Done = Boolean(activeProfile.hasTestedSandbox);
  const step4Done = Boolean(activeProfile.hasExportedScript);

  const steps = [
    {
      id: 0,
      title: '1. Create Your Student Profile',
      subtitle: 'Blank defaults so anyone can use their own account',
      done: step1Done,
      icon: UserPlus,
      summary:
        'Each student keeps an isolated profile with their own MIT-WPU email, PRN, sport preferences, and 30-hour credit log.',
      bullets: [
        'Use the Student Profile switcher bar at the top to switch between accounts or click New Profile for a friend.',
        'Enter your @mitwpu.edu.in college email and PRN in Cockpit section 01.',
        'If you enter a portal password for auto-login, it stays strictly in active browser memory and is never written to storage.',
      ],
    },
    {
      id: 1,
      title: '2. Target Sport, Courts & Drop Offset',
      subtitle: 'Configure priorities before the 08:00 AM drop',
      done: step2Done,
      icon: Target,
      summary:
        'Courtside slots at Dronacharya Complex fill in seconds. Setting court and time fallbacks ensures the script grabs the first open match.',
      bullets: [
        'Pick your Primary Sport (Badminton, Table Tennis, Squash, or Gym) and select priority courts.',
        'Set a Fallback Sport and multiple time windows (e.g. 07:00-08:00 and 17:00-18:00) so you never miss a day.',
        'Keep Pre-Fire Offset at 250ms (or 400ms on campus WiFi) and Concurrent Burst at 3x.',
      ],
    },
    {
      id: 2,
      title: '3. Practice in the Drop Sandbox',
      subtitle: 'Verify your timing before live release',
      done: step3Done,
      icon: Play,
      summary:
        'Run a 5-second simulated slot drop to compare manual clicking against automated burst execution.',
      bullets: [
        'Open the Sandbox tab and run a 5-second countdown in Auto-Sniper mode.',
        'Switch to Manual Human Click mode to see how fast campus competition takes open slots (~120-350ms).',
        'Optionally paste a captured cURL request in Reverse Studio if the portal endpoint changes.',
      ],
    },
    {
      id: 3,
      title: '4. Install Tampermonkey & Go Live',
      subtitle: 'Run inside your authenticated sports.mitwpu.edu.in tab',
      done: step4Done,
      icon: Code2,
      summary:
        'Because the userscript runs directly on sports.mitwpu.edu.in in Chrome/Edge, it uses your real browser session with zero external servers.',
      bullets: [
        'Install the Tampermonkey browser extension in Chrome or Edge.',
        'Open Tampermonkey Script in this app, copy or download your profile-specific .user.js file, and save it in Tampermonkey.',
        'Visit sports.mitwpu.edu.in/login 2 minutes before drop time; the HUD overlay arms and triggers automatically.',
      ],
    },
  ];

  const currentStep = steps[stepIndex];
  const completedCount = [step1Done, step2Done, step3Done, step4Done].filter(Boolean).length;

  const handleQuickCreateFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = friendName.trim();
    if (!cleaned) return;
    onCreateNewProfile(cleaned);
    setFriendName('');
    onNavigateTab('cockpit');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span>Interactive Setup Guide</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-white tabular-nums">{completedCount}/4 Steps Ready</span>
              <span aria-hidden="true">·</span>
              <span>Active: {activeProfile.label}</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              How to Use Mit wpu sports sniper 3000
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-zinc-800 bg-black">
          {steps.map((step, idx) => {
            const isSelected = idx === stepIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`p-3 text-left border-r last:border-r-0 border-zinc-800/80 transition-colors ${
                  isSelected ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-950'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-mono text-[11px] font-bold">STEP 0{idx + 1}</span>
                  {step.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                  )}
                </div>
                <span className="text-xs font-medium block truncate">
                  {step.title.replace(/^\d+\.\s*/, '')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Step Content */}
        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span>{currentStep.subtitle}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-white">
                  {currentStep.done ? 'Completed' : 'Pending'}
                </span>
              </div>
              <h4 className="text-xl font-bold text-white">{currentStep.title}</h4>
              <p className="text-sm text-zinc-300 leading-relaxed pt-1">{currentStep.summary}</p>
            </div>
          </div>

          <div className="bg-black border border-zinc-800 rounded-lg p-4 space-y-2.5">
            {currentStep.bullets.map((bullet, i) => (
              <div key={i} className="flex items-start gap-3 text-xs text-zinc-300 leading-relaxed">
                <span className="font-mono text-[11px] font-bold text-zinc-500 mt-0.5 shrink-0">
                  0{i + 1}
                </span>
                <span>{bullet}</span>
              </div>
            ))}
          </div>

          {/* Step-specific interactive helper */}
          {stepIndex === 0 && (
            <div className="bg-black border border-zinc-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  Sharing with a classmate or friend?
                </span>
                <span className="text-[11px] text-zinc-500 flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  <span>Separate credentials & ledger</span>
                </span>
              </div>
              <form onSubmit={handleQuickCreateFriend} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  placeholder="Enter new student name (e.g. Rohan)"
                  maxLength={40}
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
                >
                  Create Blank Profile & Configure
                </button>
              </form>
            </div>
          )}

          {stepIndex === 3 && (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <a
                href="https://www.tampermonkey.net"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 bg-black border border-zinc-800 hover:border-zinc-600 rounded-lg text-zinc-200 hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>1. Install Tampermonkey</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://sports.mitwpu.edu.in/login"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 bg-black border border-zinc-800 hover:border-zinc-600 rounded-lg text-zinc-200 hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>2. Open MIT-WPU Courtside Login</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Direct Step Jump Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              {stepIndex === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab('cockpit');
                    onClose();
                  }}
                  className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Go to Account Setup</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {stepIndex === 1 && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab('cockpit');
                    onClose();
                  }}
                  className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Configure Sport & Courts</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {stepIndex === 2 && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab('sandbox');
                    onClose();
                  }}
                  className="px-3.5 py-2 bg-white hover:bg-zinc-200 text-black rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Open Sandbox Drop Test</span>
                </button>
              )}
              {stepIndex === 3 && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenUserscript();
                  }}
                  className="px-3.5 py-2 bg-white hover:bg-zinc-200 text-black rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Generate & Copy Script</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-black flex items-center justify-between">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 hover:border-zinc-600 text-zinc-300 hover:text-white rounded-lg text-xs font-medium flex items-center gap-1.5 disabled:opacity-40 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-2">
            {stepIndex < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                className="px-4 py-1.5 bg-white hover:bg-zinc-200 text-black rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 bg-white hover:bg-zinc-200 text-black rounded-lg text-xs font-bold transition-colors"
              >
                Finish Guide
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
