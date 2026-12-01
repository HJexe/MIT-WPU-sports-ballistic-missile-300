import { SniperConfig } from '../types';
import { validateHttpUrl, normalizeHttpMethod, isSensitiveHeader } from './curlParser';

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function generateTampermonkeyScript(config: SniperConfig): string {
  const safeConfigPayload = {
    collegeEmail: config.collegeEmail || '',
    password: config.password || '',
    studentPrn: config.studentPrn || '',
    studentName: config.studentName || '',
    autoLogin: Boolean(config.autoLoginOnExpiry),
    primarySport: config.primarySport,
    fallbackSport: config.fallbackSport,
    targetCourts: Array.isArray(config.preferredCourts) ? config.preferredCourts : [],
    targetTimes: Array.isArray(config.preferredTimeWindows) ? config.preferredTimeWindows : [],
    dropHour: Number(config.dropHour) || 8,
    dropMinute: Number(config.dropMinute) || 0,
    dropSecond: Number(config.dropSecond) || 0,
    preFireOffsetMs: Number(config.preFireOffsetMs) || 250,
    burstRequests: Math.min(5, Math.max(1, Number(config.burstCount) || 3)),
    isArmed: Boolean(config.isArmed),
  };

  const validatedEndpointUrl = config.customEndpoint?.url
    ? validateHttpUrl(config.customEndpoint.url)
    : null;
  const endpointMethod = normalizeHttpMethod(config.customEndpoint?.method);

  // Strip sensitive cookie/authorization headers from generated userscript since browser sends session cookies via credentials: 'same-origin'
  const safeCustomHeaders: Record<string, string> = {};
  if (config.customEndpoint?.headers) {
    for (const [k, v] of Object.entries(config.customEndpoint.headers)) {
      if (!isSensitiveHeader(k)) {
        safeCustomHeaders[k] = v;
      }
    }
  }

  return `// ==UserScript==
// @name         Mit wpu sports sniper 3000
// @namespace    https://sports.mitwpu.edu.in
// @version      3.1.0
// @description  Precision slot booking helper & auto-login for MIT-WPU Courtside (sports.mitwpu.edu.in)
// @match        https://sports.mitwpu.edu.in/*
// @match        https://sports.mitwpu.edu.in/login*
// @match        https://*.mitwpu.edu.in/sports*
// @grant        GM_notification
// @run-at       document-end
// ==/UserScript==

(function() {
  'use strict';

  // --- Configuration Injected from Mit wpu sports sniper 3000 ---
  const CONFIG = ${safeJsonForScript(safeConfigPayload)};
  const CUSTOM_ENDPOINT_URL = ${safeJsonForScript(validatedEndpointUrl)};
  const CUSTOM_ENDPOINT_METHOD = ${safeJsonForScript(endpointMethod)};
  const CUSTOM_HEADERS = ${safeJsonForScript(safeCustomHeaders)};

  function createEl(tag, styles, text) {
    const el = document.createElement(tag);
    if (styles) el.style.cssText = styles;
    if (typeof text === 'string') el.textContent = text;
    return el;
  }

  console.log('[Mit wpu sports sniper 3000] Initialized for:', CONFIG.collegeEmail || '(unconfigured email)');

  // --- 1. Auto-Login Handler for https://sports.mitwpu.edu.in/login ---
  const isLoginPage = window.location.pathname.includes('/login') || !!document.querySelector('input[type="password"]');

  if (isLoginPage) {
    executeAutoLogin();
    return;
  }

  function executeAutoLogin() {
    const notifyBanner = createEl(
      'div',
      'position:fixed;top:16px;right:16px;z-index:999999;background:#09090b;border:1px solid #27272a;border-radius:10px;padding:12px 16px;color:#fafafa;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,monospace;font-size:12px;box-shadow:0 16px 32px rgba(0,0,0,0.6);max-width:300px;'
    );

    const titleEl = createEl('div', 'font-weight:700;color:#ffffff;margin-bottom:4px;', 'Mit wpu sports sniper 3000 · Auto-Login');
    const emailRow = createEl('div', 'color:#a1a1aa;', 'Account: ' + (CONFIG.collegeEmail || 'Not set'));
    const statusRow = createEl('div', 'color:#d4d4d8;margin-top:6px;font-weight:600;', 'Checking login form...');

    notifyBanner.appendChild(titleEl);
    notifyBanner.appendChild(emailRow);
    notifyBanner.appendChild(statusRow);
    document.body.appendChild(notifyBanner);

    setTimeout(() => {
      const emailInput = document.getElementById('email') || document.querySelector('input[type="email"], input[name="email"]');
      const passInput = document.getElementById('password') || document.querySelector('input[type="password"], input[name="password"]');
      const submitBtn = document.querySelector('button[type="submit"]') || Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Login') || (b.textContent || '').includes('Sign In'));

      if (emailInput && CONFIG.collegeEmail) {
        emailInput.value = CONFIG.collegeEmail;
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));
        emailInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      if (passInput && CONFIG.password) {
        passInput.value = CONFIG.password;
        passInput.dispatchEvent(new Event('input', { bubbles: true }));
        passInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      if (CONFIG.autoLogin && emailInput && passInput && CONFIG.password && submitBtn) {
        statusRow.textContent = 'Authenticating in 500ms...';
        statusRow.style.color = '#ffffff';
        setTimeout(() => {
          submitBtn.click();
        }, 500);
      } else {
        statusRow.textContent = 'Enter your password & click Sign In to start your session.';
        statusRow.style.color = '#a1a1aa';
      }
    }, 400);
  }

  // --- 2. Monochrome In-Page HUD Overlay (Built Safely via DOM Text Nodes) ---
  const hud = createEl(
    'div',
    'position:fixed;bottom:24px;right:24px;z-index:999999;background:#09090b;border:1px solid #27272a;border-radius:12px;padding:16px;color:#fafafa;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,monospace;font-size:12px;box-shadow:0 20px 35px rgba(0,0,0,0.75);width:320px;'
  );
  hud.id = 'wpu-sniper-hud';

  const headerRow = createEl('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #27272a;padding-bottom:8px;');
  const brandSpan = createEl('span', 'font-weight:700;color:#ffffff;', 'Mit wpu sports sniper 3000');
  const hudStatus = createEl('span', 'font-weight:700;font-size:11px;color:' + (CONFIG.isArmed ? '#ffffff' : '#71717a') + ';', CONFIG.isArmed ? 'ARMED' : 'STANDBY');
  headerRow.appendChild(brandSpan);
  headerRow.appendChild(hudStatus);

  const infoBox = createEl('div', 'font-size:11px;color:#a1a1aa;line-height:1.7;');
  infoBox.appendChild(createEl('div', '', 'Account: ' + (CONFIG.collegeEmail || 'Not set')));
  infoBox.appendChild(createEl('div', '', 'PRN: ' + (CONFIG.studentPrn || 'Not set')));
  infoBox.appendChild(createEl('div', '', 'Target: ' + String(CONFIG.primarySport || '').toUpperCase()));
  infoBox.appendChild(createEl('div', '', 'Windows: ' + (CONFIG.targetTimes.join(', ') || 'Any')));

  const countdownRow = createEl('div', 'margin-top:2px;', 'Countdown: ');
  const hudCountdown = createEl('span', 'font-family:monospace;font-weight:700;color:#ffffff;', '--:--:--');
  countdownRow.appendChild(hudCountdown);
  infoBox.appendChild(countdownRow);

  const btnRow = createEl('div', 'margin-top:12px;display:flex;gap:8px;');
  const btnFire = createEl('button', 'flex:1;background:#ffffff;color:#000000;border:none;border-radius:6px;padding:7px;cursor:pointer;font-weight:700;font-size:12px;', 'Fire Burst Now');
  const btnArm = createEl('button', 'flex:1;background:#18181b;color:#ffffff;border:1px solid #3f3f46;border-radius:6px;padding:7px;cursor:pointer;font-weight:600;font-size:12px;', CONFIG.isArmed ? 'Disarm' : 'Arm Bot');
  btnRow.appendChild(btnFire);
  btnRow.appendChild(btnArm);

  hud.appendChild(headerRow);
  hud.appendChild(infoBox);
  hud.appendChild(btnRow);
  document.body.appendChild(hud);

  let armed = CONFIG.isArmed;
  let alreadyFiredToday = false;

  btnArm.addEventListener('click', () => {
    armed = !armed;
    hudStatus.textContent = armed ? 'ARMED' : 'STANDBY';
    hudStatus.style.color = armed ? '#ffffff' : '#71717a';
    btnArm.textContent = armed ? 'Disarm' : 'Arm Bot';
  });

  btnFire.addEventListener('click', () => {
    executeSlotSniper('manual_override');
  });

  // --- Precision Countdown Loop ---
  function checkClock() {
    const now = new Date();
    const target = new Date();
    target.setHours(CONFIG.dropHour, CONFIG.dropMinute, CONFIG.dropSecond, 0);

    if (now.getTime() > target.getTime() + 5000) {
      target.setDate(target.getDate() + 1);
    }

    const diffMs = target.getTime() - now.getTime();

    if (diffMs > 0) {
      const hours = Math.floor(diffMs / 3600000);
      const minutes = Math.floor((diffMs % 3600000) / 60000);
      const seconds = Math.floor((diffMs % 60000) / 1000);
      const tenths = Math.floor((diffMs % 1000) / 100);
      hudCountdown.textContent = String(hours).padStart(2, '0') + ':' + String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0') + '.' + tenths;
    } else {
      hudCountdown.textContent = 'DROPPED (00:00:00)';
    }

    if (armed && !alreadyFiredToday && diffMs <= CONFIG.preFireOffsetMs && diffMs > -4000) {
      alreadyFiredToday = true;
      executeSlotSniper('scheduled_drop');
    }

    requestAnimationFrame(checkClock);
  }

  requestAnimationFrame(checkClock);

  // --- Slot Sniper Core Execution Routine ---
  async function executeSlotSniper() {
    hudStatus.textContent = 'SNIPING...';
    hudStatus.style.color = '#ffffff';

    const tStart = performance.now();
    const domBooked = attemptDomClickBooking();

    const apiPromises = [];
    for (let i = 0; i < CONFIG.burstRequests; i++) {
      apiPromises.push(attemptDirectApiReserve(i));
    }

    try {
      const results = await Promise.allSettled(apiPromises);
      const latency = Math.round(performance.now() - tStart);
      const anySuccess = results.some((r) => r.status === 'fulfilled' && r.value && r.value.success) || domBooked;

      if (anySuccess) {
        hudStatus.textContent = 'SECURED (' + latency + 'ms)';
        hudStatus.style.color = '#ffffff';
      } else {
        hudStatus.textContent = 'COMPLETED (' + latency + 'ms)';
        hudStatus.style.color = '#a1a1aa';
      }
    } catch (err) {
      console.error('[Mit wpu sports sniper 3000] Burst error:', err);
    }
  }

  function attemptDomClickBooking() {
    const courtButtons = Array.from(document.querySelectorAll('button, .slot-btn, .court-slot, [data-slot]'));
    for (const btn of courtButtons) {
      const text = (btn.textContent || '').toLowerCase();
      const matchesSport = text.includes('badminton') || text.includes('court') || text.includes('tt');
      const isAvailable = !btn.disabled && !text.includes('full') && !text.includes('booked');

      if (isAvailable && matchesSport) {
        btn.click();
        const confirmBtn = document.querySelector('button[type="submit"], .btn-confirm-booking, #confirm-booking');
        if (confirmBtn) confirmBtn.click();
        return true;
      }
    }
    return false;
  }

  async function attemptDirectApiReserve(burstIdx) {
    try {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + 1);
      const dateStr = targetDate.toISOString().split('T')[0];

      const payload = {
        email: CONFIG.collegeEmail,
        prn: CONFIG.studentPrn,
        sport: CONFIG.primarySport,
        date: dateStr,
        preferredTime: CONFIG.targetTimes[0] || '17:00-18:00',
        timestamp: Date.now(),
        clientBurstId: burstIdx,
      };

      const targetEndpoint = CUSTOM_ENDPOINT_URL || '/api/v1/sports/slots/reserve';
      const requestHeaders = Object.assign(
        {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        CUSTOM_HEADERS || {}
      );

      const response = await fetch(targetEndpoint, {
        method: CUSTOM_ENDPOINT_METHOD || 'POST',
        headers: requestHeaders,
        body: JSON.stringify(payload),
        credentials: 'same-origin',
      });

      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      }
    } catch (e) {
      console.warn('[Mit wpu sports sniper 3000] API attempt failed:', e);
    }
    return { success: false };
  }
})();
`;
}
