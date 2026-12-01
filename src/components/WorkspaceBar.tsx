import React, { useState } from 'react';
import { StudentProfile } from '../types';
import {
  User,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  ShieldCheck,
  Code2,
  Zap,
} from 'lucide-react';

interface WorkspaceBarProps {
  profiles: StudentProfile[];
  activeProfile: StudentProfile;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (label: string) => void;
  onRenameProfile: (profileId: string, newLabel: string) => void;
  onDeleteProfile: (profileId: string) => void;
  isArmed: boolean;
  onToggleArmed: () => void;
  onOpenUserscript: () => void;
  onTriggerBurst: () => void;
  isFiring: boolean;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  profiles,
  activeProfile,
  onSelectProfile,
  onCreateProfile,
  onRenameProfile,
  onDeleteProfile,
  isArmed,
  onToggleArmed,
  onOpenUserscript,
  onTriggerBurst,
  isFiring,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newLabel.trim();
    if (!cleaned) return;
    onCreateProfile(cleaned);
    setNewLabel('');
    setIsAdding(false);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = renameValue.trim();
    if (!cleaned) return;
    onRenameProfile(activeProfile.id, cleaned);
    setIsRenaming(false);
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      {/* Left: Multi-Profile Switcher */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs">
        <div className="flex items-center gap-1.5 text-zinc-400 font-medium shrink-0">
          <User className="w-3.5 h-3.5 text-zinc-300" />
          <span>Student Profile</span>
        </div>

        {!isRenaming ? (
          <div className="flex items-center gap-2">
            <select
              aria-label="Active student profile"
              value={activeProfile.id}
              onChange={(e) => {
                setConfirmDelete(false);
                onSelectProfile(e.target.value);
              }}
              className="bg-black border border-zinc-800 rounded-lg px-3 py-1.5 text-white font-medium text-xs focus:outline-none focus:border-white transition-colors min-w-[200px]"
            >
              {profiles.map((p) => {
                const identifier = p.config.studentPrn
                  ? `PRN ${p.config.studentPrn}`
                  : p.config.collegeEmail
                  ? p.config.collegeEmail
                  : 'Blank setup';
                return (
                  <option key={p.id} value={p.id}>
                    {p.label} · {identifier}
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={() => {
                setRenameValue(activeProfile.label);
                setIsRenaming(true);
                setIsAdding(false);
                setConfirmDelete(false);
              }}
              title="Rename active profile"
              className="p-1.5 bg-black border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white rounded-lg transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>

            {profiles.length > 1 && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                title="Delete active profile"
                className="p-1.5 bg-black border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-white rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            {confirmDelete && (
              <div className="flex items-center gap-1 bg-black border border-zinc-700 rounded-lg px-2 py-1">
                <span className="text-[11px] text-zinc-300">Delete?</span>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteProfile(activeProfile.id);
                    setConfirmDelete(false);
                  }}
                  className="text-[11px] font-bold text-white hover:underline px-1"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-[11px] text-zinc-400 hover:text-white px-1"
                >
                  No
                </button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleRenameSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder="Profile name..."
              autoFocus
              maxLength={40}
              className="bg-black border border-zinc-700 rounded-lg px-2.5 py-1 text-white text-xs focus:outline-none focus:border-white w-44"
            />
            <button
              type="submit"
              className="p-1.5 bg-white text-black rounded-lg hover:bg-zinc-200 transition-colors"
              title="Save name"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsRenaming(false)}
              className="p-1.5 bg-black border border-zinc-800 text-zinc-400 hover:text-white rounded-lg"
              title="Cancel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {!isAdding ? (
          <button
            type="button"
            onClick={() => {
              setNewLabel(`Student ${profiles.length + 1}`);
              setIsAdding(true);
              setIsRenaming(false);
              setConfirmDelete(false);
            }}
            className="px-2.5 py-1.5 bg-black border border-zinc-800 hover:border-zinc-600 text-zinc-200 hover:text-white rounded-lg font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Profile</span>
          </button>
        ) : (
          <form onSubmit={handleAddSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Friend or student name..."
              autoFocus
              maxLength={40}
              className="bg-black border border-zinc-700 rounded-lg px-2.5 py-1 text-white text-xs focus:outline-none focus:border-white w-44"
            />
            <button
              type="submit"
              className="px-2.5 py-1 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="p-1.5 bg-black border border-zinc-800 text-zinc-400 hover:text-white rounded-lg"
              title="Cancel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        )}
      </div>

      {/* Right: Quick Workspace Actions */}
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleArmed}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            isArmed
              ? 'bg-zinc-900 border-zinc-600 text-white hover:bg-zinc-800'
              : 'bg-black border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
          }`}
        >
          <ShieldCheck className={`w-3.5 h-3.5 ${isArmed ? 'text-white' : 'text-zinc-500'}`} />
          <span>{isArmed ? 'Sniper Armed' : 'Sniper Standby'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenUserscript}
          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-black border border-zinc-800 hover:border-zinc-600 text-zinc-200 hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Tampermonkey Script</span>
        </button>

        <button
          type="button"
          onClick={onTriggerBurst}
          disabled={isFiring}
          className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-white hover:bg-zinc-200 text-black transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 disabled:opacity-50"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>{isFiring ? 'Firing...' : 'Test Burst'}</span>
        </button>
      </div>
    </div>
  );
};
