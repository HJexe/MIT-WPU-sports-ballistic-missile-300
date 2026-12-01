import React, { useState } from 'react';
import { SniperConfig } from '../types';
import { generateTampermonkeyScript } from '../utils/userscriptGenerator';
import { Copy, Check, Download, ExternalLink, Code2, ShieldAlert, X } from 'lucide-react';

interface UserscriptModalProps {
  profileLabel: string;
  config: SniperConfig;
  password: string;
  isOpen: boolean;
  onClose: () => void;
  onScriptExported: () => void;
}

export const UserscriptModal: React.FC<UserscriptModalProps> = ({
  profileLabel,
  config,
  password,
  isOpen,
  onClose,
  onScriptExported,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const scriptContent = generateTampermonkeyScript({
    ...config,
    password,
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(scriptContent);
    setCopied(true);
    onScriptExported();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const safePrn = config.studentPrn.replace(/[^a-zA-Z0-9_-]/g, '') || 'student';
    const blob = new Blob([scriptContent], { type: 'text/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mit_wpu_sports_sniper_3000_${safePrn}.user.js`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onScriptExported();
  };

  const missingProfileFields = !config.collegeEmail.trim() || !config.studentPrn.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center font-bold shrink-0">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">
                Tampermonkey Userscript · {profileLabel}
              </h3>
              <p className="text-xs text-zinc-400">
                Runs inside your authenticated <code className="text-white font-mono">sports.mitwpu.edu.in</code> browser session
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-zinc-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
          {missingProfileFields && (
            <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-3.5 text-zinc-200 flex items-center justify-between gap-3">
              <span>
                Your active profile still has blank email or PRN fields. Fill them in Cockpit Section 01 so the generated script targets your account.
              </span>
            </div>
          )}

          <div className="bg-black border border-zinc-800 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Browser-Local Execution &amp; Credential Hygiene</span>
            </div>
            <p className="text-zinc-400 leading-relaxed text-xs">
              The generated script executes strictly inside your own browser tab on MIT-WPU Courtside using your active login session. All HUD overlays are rendered with safe DOM text nodes, and any password entered in your current session is never stored in browser storage.
            </p>
          </div>

          {/* 3-Step Installation Guide */}
          <div>
            <h4 className="font-semibold text-zinc-200 text-xs uppercase tracking-wider mb-3">
              3-Step Installation Guide
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-black border border-zinc-800 rounded-lg p-3.5">
                <span className="w-5 h-5 rounded-full bg-white text-black font-mono font-bold flex items-center justify-center text-[11px] mb-2">
                  1
                </span>
                <span className="font-semibold text-white block mb-1">Install Tampermonkey</span>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Add{' '}
                  <a
                    href="https://www.tampermonkey.net"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white underline font-medium inline-flex items-center gap-0.5"
                  >
                    <span>Tampermonkey</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>{' '}
                  or Violentmonkey to Chrome or Edge.
                </p>
              </div>

              <div className="bg-black border border-zinc-800 rounded-lg p-3.5">
                <span className="w-5 h-5 rounded-full bg-white text-black font-mono font-bold flex items-center justify-center text-[11px] mb-2">
                  2
                </span>
                <span className="font-semibold text-white block mb-1">Create New Script</span>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Click Copy Userscript below, create a new script in Tampermonkey, paste, and press Ctrl+S / Cmd+S.
                </p>
              </div>

              <div className="bg-black border border-zinc-800 rounded-lg p-3.5">
                <span className="w-5 h-5 rounded-full bg-white text-black font-mono font-bold flex items-center justify-center text-[11px] mb-2">
                  3
                </span>
                <span className="font-semibold text-white block mb-1">Open Courtside Portal</span>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Sign in at{' '}
                  <a
                    href="https://sports.mitwpu.edu.in/login"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white underline font-medium inline-flex items-center gap-0.5"
                  >
                    <span>sports.mitwpu.edu.in</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>{' '}
                  and verify the sniper HUD appears in the bottom-right corner.
                </p>
              </div>
            </div>
          </div>

          {/* Script code display */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-zinc-300 font-medium">
                Profile:{' '}
                <span className="font-mono text-white font-bold">
                  {config.collegeEmail || config.studentPrn || 'Unconfigured profile'}
                </span>{' '}
                · {config.primarySport.toUpperCase()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 bg-white hover:bg-zinc-200 text-black rounded font-bold flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Userscript'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700 rounded font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .user.js</span>
                </button>
              </div>
            </div>

            <pre className="bg-black border border-zinc-800 rounded-lg p-4 font-mono text-[11px] text-zinc-300 max-h-60 overflow-y-auto leading-relaxed select-all">
              {scriptContent}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-black flex items-center justify-between">
          <span className="text-[11px] text-zinc-500">
            Re-export whenever you switch student profiles or change sport priorities.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 rounded font-medium text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
