import type { MasterUserProfile, UserRole } from '../services/masterFirebase';
import type { ProvisioningOutcome, ProvisioningProgressEvent, ProvisioningStageId } from '../services/byobProvisioner';
import type { StudentVaultSnapshot } from '../services/studentVaultService';
import type {
  MentorDistrictStudent,
  RoadToTopperProgress,
  TopperShowcaseEntry,
  TopperStrategyNote,
} from '../services/topperService';
import type { InspectedStudentVaultData } from '../services/adminInspectorService';
import type { CrashReportRecord } from '../services/crashReporterService';
import { BIHAR_DISTRICTS } from '../data/communitySync';
import { renderAbhyasOsLogoHtml } from './abhyasBrand';

export interface FirebaseUiContext {
  isEn: boolean;
  authReady: boolean;
  authBusy: boolean;
  authError: string;
  profile: MasterUserProfile | null;
  viewAsRole: UserRole | null;
  vaultSnapshot: StudentVaultSnapshot;
  vaultSyncToast: string;
  manualConfigOpen: boolean;
  manualConfigDraft: string;

  // BYOB Onboarding Progress Modal
  byobModalOpen: boolean;
  byobProgress: ProvisioningProgressEvent | null;
  byobOutcome: ProvisioningOutcome | null;

  // Topper Lounge Modal
  topperModalOpen: boolean;
  topperTab: 'leaderboard' | 'hard_mock' | 'notes';
  topperLoading: boolean;
  topperLeaderboard: TopperShowcaseEntry[];
  selectedTopperAuthor: TopperShowcaseEntry | null;
  topperNotesLoading: boolean;
  topperNotes: TopperStrategyNote[];
  noteSubjectDraft: string;
  noteTitleDraft: string;
  noteBodyDraft: string;
  noteTagsDraft: string;
  notePublishing: boolean;
  noteStatusToast: string;
  roadToTopper: RoadToTopperProgress;

  // Mentor Hub Modal
  mentorModalOpen: boolean;
  mentorLoading: boolean;
  mentorDistrictFilter: string;
  mentorStudents: MentorDistrictStudent[];
  mentorError: string;

  // Admin Dashboard & Live Student Vault Inspector
  adminModalOpen: boolean;
  adminTab: 'users' | 'crashes';
  adminLoading: boolean;
  adminError: string;
  adminEmailFilter: string;
  adminDistrictFilter: string;
  adminRoleFilter: UserRole | 'all';
  adminUsers: MasterUserProfile[];
  adminPageIndex: number;
  adminHasMore: boolean;
  adminRoleSavingUid: string;
  adminToast: string;
  adminCrashReports: CrashReportRecord[];
  adminCrashLoading: boolean;
  adminCrashError: string;
  adminCrashExpandedId: string;
  adminCrashActionBusyId: string;
  inspectorOpen: boolean;
  inspectorLoading: boolean;
  inspectorData: InspectedStudentVaultData | null;
}

function t(isEn: boolean, en: string, hi: string): string {
  return isEn ? en : hi;
}

function escHtml(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function roleBadgeMeta(role: UserRole): { icon: string; labelEn: string; labelHi: string; cls: string } {
  if (role === 'admin') return { icon: '👑', labelEn: 'ADMIN', labelHi: 'एडमिन', cls: 'role-admin' };
  if (role === 'topper') return { icon: '🏅', labelEn: 'TOPPER', labelHi: 'टॉपर', cls: 'role-topper' };
  if (role === 'mentor') return { icon: '🧭', labelEn: 'MENTOR', labelHi: 'मेंटर', cls: 'role-mentor' };
  return { icon: '🎓', labelEn: 'STUDENT', labelHi: 'छात्र', cls: 'role-student' };
}

function resolveEffectiveRole(ctx: FirebaseUiContext): UserRole | null {
  if (!ctx.profile) return null;
  if (ctx.profile.role === 'admin' && ctx.viewAsRole) return ctx.viewAsRole;
  return ctx.profile.role;
}

export function renderViewAsRoleBannerHtml(ctx: FirebaseUiContext): string {
  if (!ctx.profile || ctx.profile.role !== 'admin' || !ctx.viewAsRole || ctx.viewAsRole === 'admin') {
    return '';
  }
  const rb = roleBadgeMeta(ctx.viewAsRole);
  const roles: UserRole[] = ['admin', 'mentor', 'topper', 'student'];
  return `
    <div class="abhyas-viewas-banner no-print" id="abhyasViewAsBanner" role="status">
      <span>👁️ ${escHtml(t(ctx.isEn, `Admin Preview Mode · Viewing as ${rb.labelEn}`, `एडमिन प्रीव्यू मोड · ${rb.labelHi} के रूप में देख रहे हैं`))}</span>
      <div class="abhyas-viewas-controls">
        ${roles
          .map((r) => {
            const m = roleBadgeMeta(r);
            const active = ctx.viewAsRole === r;
            return `<button type="button" class="abhyas-viewas-chip ${active ? 'active' : ''}" data-set-view-as-role="${r}">${m.icon} ${escHtml(m.labelEn)}</button>`;
          })
          .join('')}
        <button type="button" class="abhyas-viewas-chip" id="btnExitViewAsRole">✕ ${escHtml(t(ctx.isEn, 'Restore Admin', 'एडमिन वापस'))}</button>
      </div>
    </div>
  `;
}

export function renderTopBarAccountChipHtml(ctx: FirebaseUiContext): string {
  if (!ctx.profile) {
    return `
      <button type="button" class="topbar-auth-btn" id="btnTopBarGoogleSignIn" ${ctx.authBusy ? 'disabled' : ''} title="${escHtml(t(ctx.isEn, 'Sign in with Google for Personal Cloud Study Vault', 'पर्सनल क्लाउड स्टडी वॉल्ट के लिए Google से साइन इन करें'))}">
        <span class="topbar-auth-dot">G</span>
        <span>${ctx.authBusy ? escHtml(t(ctx.isEn, 'Signing in...', 'लॉगिन...')) : escHtml(t(ctx.isEn, 'Sign In', 'लॉगिन'))}</span>
      </button>
    `;
  }
  const effRole = resolveEffectiveRole(ctx) || ctx.profile.role;
  const rb = roleBadgeMeta(effRole);
  const vaultIcon = ctx.profile.storageMode === 'personal_firebase' ? '☁️' : '🔒';
  const targetId =
    effRole === 'admin'
      ? 'btnTopBarOpenAdmin'
      : effRole === 'mentor'
        ? 'btnTopBarOpenMentor'
        : 'btnTopBarOpenTopperLounge';
  const tip =
    effRole === 'admin'
      ? t(ctx.isEn, 'Open AbhyasOS Owner Admin Console', 'AbhyasOS ओनर एडमिन कंसोल खोलें')
      : effRole === 'mentor'
        ? t(ctx.isEn, 'Open Mentor District Hub', 'मेंटर ज़िला हब खोलें')
        : t(ctx.isEn, 'Open Topper Lounge & Cloud Vault', 'टॉपर लाउंज व क्लाउड वॉल्ट खोलें');

  return `
    <button type="button" class="topbar-role-chip ${rb.cls}" id="${targetId}" title="${escHtml(tip)}">
      <span>${ctx.profile.role === 'admin' && ctx.viewAsRole && ctx.viewAsRole !== 'admin' ? '👁️' : rb.icon}</span>
      <span>${escHtml(t(ctx.isEn, rb.labelEn, rb.labelHi))}</span>
      <span class="topbar-vault-mini">${vaultIcon}</span>
    </button>
  `;
}

export function renderNavDrawerCloudSectionHtml(ctx: FirebaseUiContext): string {
  const p = ctx.profile;
  const effRole = resolveEffectiveRole(ctx);
  const rb = effRole ? roleBadgeMeta(effRole) : null;
  const isTrueAdmin = p?.role === 'admin';
  return `
    <div class="nav-drawer-section-label">${escHtml(t(ctx.isEn, 'AbhyasOS Cloud Vault & Roles', 'AbhyasOS क्लाउड वॉल्ट व भूमिकाएँ'))}</div>

    ${
      p
        ? `
      <div class="fb-drawer-account-card">
        <div class="fb-drawer-account-top">
          <div style="min-width:0;flex:1;">
            <div class="fb-drawer-account-name">${escHtml(p.name)}</div>
            <div class="fb-drawer-account-email">${escHtml(p.email)}</div>
          </div>
          <span class="fb-role-pill ${rb!.cls}">${rb!.icon} ${escHtml(t(ctx.isEn, rb!.labelEn, rb!.labelHi))}</span>
        </div>
        <div class="fb-drawer-account-meta">
          <span>${p.storageMode === 'personal_firebase' ? `☁️ ${escHtml(p.personalFirebaseConfig?.projectId || 'Personal Vault')}` : `🔒 ${escHtml(t(ctx.isEn, 'Encrypted Local Vault', 'एन्क्रिप्टेड लोकल वॉल्ट'))}`}</span>
          <span>📍 ${escHtml(p.district)}</span>
        </div>
        <div class="fb-drawer-account-actions">
          <button type="button" class="btn btn-sm" id="btnNavOpenVaultSettings">⚙️ ${escHtml(t(ctx.isEn, 'Vault Settings', 'वॉल्ट सेटिंग्स'))}</button>
          <button type="button" class="btn btn-sm" id="btnNavFirebaseSignOut">${escHtml(t(ctx.isEn, 'Sign Out', 'साइन आउट'))}</button>
        </div>
      </div>
    `
        : `
      <button type="button" class="nav-drawer-item fb-signin-drawer-btn" id="btnNavGoogleSignIn" ${ctx.authBusy ? 'disabled' : ''}>
        <span class="nav-drawer-item-left">
          <span class="nav-drawer-ico">☁️</span>
          <span>${escHtml(t(ctx.isEn, 'Sign in with Google (Free Cloud Vault)', 'Google से साइन इन करें (मुफ़्त क्लाउड वॉल्ट)'))}</span>
        </span>
        <span class="nav-drawer-item-meta">${ctx.authBusy ? '...' : '→'}</span>
      </button>
    `
    }

    <button type="button" class="nav-drawer-item" id="btnNavOpenTopperLounge">
      <span class="nav-drawer-item-left">
        <span class="nav-drawer-ico">🏅</span>
        <span>${escHtml(t(ctx.isEn, 'Topper Lounge & Strategy Notes', 'टॉपर लाउंज व रणनीति नोट्स'))}</span>
      </span>
      <span class="nav-drawer-item-meta">${effRole === 'topper' || effRole === 'admin' ? 'VIP' : `${ctx.roadToTopper.overallPct}%`}</span>
    </button>

    ${
      p && (effRole === 'mentor' || effRole === 'admin')
        ? `
      <button type="button" class="nav-drawer-item" id="btnNavOpenMentorHub">
        <span class="nav-drawer-item-left">
          <span class="nav-drawer-ico">🧭</span>
          <span>${escHtml(t(ctx.isEn, 'Mentor District Hub', 'मेंटर ज़िला हब'))}</span>
        </span>
        <span class="nav-drawer-item-meta">${escHtml(p.district)}</span>
      </button>
    `
        : ''
    }

    ${
      isTrueAdmin
        ? `
      <button type="button" class="nav-drawer-item fb-admin-nav-btn" id="btnNavOpenAdminDashboard">
        <span class="nav-drawer-item-left">
          <span class="nav-drawer-ico">👑</span>
          <span>${escHtml(t(ctx.isEn, 'Owner Admin Console & View As', 'ओनर एडमिन कंसोल व व्यू-एज़'))}</span>
        </span>
        <span class="nav-drawer-item-meta">ADMIN</span>
      </button>
    `
        : ''
    }
  `;
}

export function renderRoadToTopperCardHtml(ctx: FirebaseUiContext): string {
  const p = ctx.profile;
  const r = ctx.roadToTopper;
  const effRole = resolveEffectiveRole(ctx);
  const isTopperOrAdmin = effRole === 'topper' || effRole === 'admin';
  const isMentor = effRole === 'mentor';

  return `
    <section class="fb-topper-road-card" aria-label="${escHtml(t(ctx.isEn, 'Cloud Vault & Road to Topper', 'क्लाउड वॉल्ट व टॉपर पथ'))}">
      <div class="fb-topper-road-head">
        <div class="fb-topper-road-title-wrap">
          <span class="fb-topper-road-ico">${isTopperOrAdmin ? '🏅' : '🚀'}</span>
          <div>
            <div class="fb-topper-road-title">
              ${
                isTopperOrAdmin
                  ? escHtml(t(ctx.isEn, 'Verified Gold Topper Lounge Unlocked', 'वेरिफ़ाइड गोल्ड टॉपर लाउंज अनलॉक'))
                  : escHtml(t(ctx.isEn, 'Road to Verified Topper Badge', 'वेरिफ़ाइड टॉपर बैज का सफ़र'))
              }
            </div>
            <div class="fb-topper-road-sub">
              ${
                p
                  ? p.storageMode === 'personal_firebase'
                    ? escHtml(t(ctx.isEn, `Real-time sync active · ${p.personalFirebaseConfig?.projectId || 'Personal Vault'}`, `रीयलटाइम सिंक सक्रिय · ${p.personalFirebaseConfig?.projectId || 'पर्सनल वॉल्ट'}`))
                    : escHtml(t(ctx.isEn, 'Signed in · Encrypted Local Vault active (multi-device cloud ready in Settings)', 'लॉगिन सक्रिय · एन्क्रिप्टेड लोकल वॉल्ट चालू'))
                  : escHtml(t(ctx.isEn, 'Sign in with Google for a free personal Firebase cloud vault & All-India Topper access', 'मुफ़्त पर्सनल Firebase क्लाउड वॉल्ट व ऑल-इंडिया टॉपर एक्सेस के लिए Google से साइन इन करें'))
              }
            </div>
          </div>
        </div>
        <div class="fb-topper-road-btns">
          ${
            !p
              ? `<button type="button" class="btn btn-primary btn-sm" id="btnDashGoogleSignIn" ${ctx.authBusy ? 'disabled' : ''}>☁️ ${escHtml(t(ctx.isEn, 'Sign in with Google', 'Google लॉगिन'))}</button>`
              : ''
          }
          <button type="button" class="btn btn-sm fb-gold-btn" id="btnDashOpenTopperLounge">🏅 ${escHtml(t(ctx.isEn, 'Topper Lounge', 'टॉपर लाउंज'))}</button>
          ${
            isMentor || effRole === 'admin'
              ? `<button type="button" class="btn btn-sm" id="btnDashOpenMentorHub">🧭 ${escHtml(t(ctx.isEn, 'Mentor Hub', 'मेंटर हब'))}</button>`
              : ''
          }
          ${
            effRole === 'admin'
              ? `<button type="button" class="btn btn-primary btn-sm" id="btnDashOpenAdminDashboard">👑 ${escHtml(t(ctx.isEn, 'Admin Console', 'एडमिन कंसोल'))}</button>`
              : ''
          }
        </div>
      </div>

      ${
        !isTopperOrAdmin
          ? `
        <div class="fb-road-progress-wrap">
          <div class="fb-road-bar-head">
            <span>${escHtml(t(ctx.isEn, 'Topper Eligibility Progress', 'टॉपर पात्रता प्रगति'))}</span>
            <strong>${r.overallPct}%</strong>
          </div>
          <div class="fb-road-track">
            <div class="fb-road-fill" style="width:${r.overallPct}%;"></div>
          </div>
          <div class="fb-road-milestones">
            <span class="fb-road-chip ${r.accuracyDone ? 'done' : ''}">${r.accuracyDone ? '✓' : '○'} ${escHtml(t(ctx.isEn, `Accuracy ${r.accuracyPct}% / ${r.targetAccuracyPct}%`, `सटीकता ${r.accuracyPct}% / ${r.targetAccuracyPct}%`))}</span>
            <span class="fb-road-chip ${r.streakDone ? 'done' : ''}">${r.streakDone ? '✓' : '○'} ${escHtml(t(ctx.isEn, `Streak ${r.streakDays}d / ${r.targetStreakDays}d`, `स्ट्रीक ${r.streakDays} / ${r.targetStreakDays} दिन`))}</span>
            <span class="fb-road-chip ${r.testsDone ? 'done' : ''}">${r.testsDone ? '✓' : '○'} ${escHtml(t(ctx.isEn, `Tests ${r.testsCompleted} / ${r.targetTests}`, `टेस्ट ${r.testsCompleted} / ${r.targetTests}`))}</span>
          </div>
        </div>
      `
          : `
        <div class="fb-topper-vip-strip">
          <span>✨ ${escHtml(t(ctx.isEn, 'Gold Badge Active · Hard-Mode Mocks · Publish Strategy Notes directly to your Personal Firebase', 'गोल्ड बैज सक्रिय · हार्ड-मोड मॉक · अपने पर्सनल Firebase पर रणनीति नोट्स प्रकाशित करें'))}</span>
        </div>
      `
      }
      ${ctx.authError ? `<div class="fb-inline-err">${escHtml(ctx.authError)}</div>` : ''}
    </section>
  `;
}

const BYOB_STAGE_ORDER: Array<{ id: ProvisioningStageId; labelEn: string; labelHi: string }> = [
  { id: 'checking_token', labelEn: 'Verify Google OAuth cloud permissions', labelHi: 'Google OAuth क्लाउड अनुमति की जाँच' },
  { id: 'creating_project', labelEn: 'Create personal project (study-vault-<uid>)', labelHi: 'व्यक्तिगत प्रोजेक्ट (study-vault-<uid>) बनाना' },
  { id: 'enabling_firebase', labelEn: 'Enable Firebase Management services', labelHi: 'Firebase सेवाएँ सक्रिय करना' },
  { id: 'registering_webapp', labelEn: 'Register Web App & fetch multi-device keys', labelHi: 'वेब ऐप पंजीकरण व मल्टी-डिवाइस कुंजी' },
  { id: 'creating_firestore', labelEn: 'Provision Cloud Firestore in Mumbai (asia-south1)', labelHi: 'मुंबई (asia-south1) में Cloud Firestore बनाना' },
  { id: 'deploying_rules', labelEn: 'Deploy Owner + Admin + Topper Public Notes rules', labelHi: 'सुरक्षा नियम तैनात करना' },
  { id: 'saving_config', labelEn: 'Save vault pointer to Master Directory', labelHi: 'मास्टर डायरेक्टरी से वॉल्ट लिंक करना' },
];

export function renderByobOnboardingModalHtml(ctx: FirebaseUiContext): string {
  if (!ctx.byobModalOpen) return '';
  const prog = ctx.byobProgress;
  const out = ctx.byobOutcome;
  const pct = out ? 100 : (prog?.percent ?? 12);
  const currentIdx = prog ? BYOB_STAGE_ORDER.findIndex((s) => s.id === prog.stage) : 0;
  const isDone = Boolean(out);
  const isSuccess = Boolean(out?.ok);

  return `
    <div class="modal-backdrop open no-print" id="byobModalBackdrop">
      <div class="modal-card fb-byob-modal" role="dialog" aria-modal="true" aria-label="${escHtml(t(ctx.isEn, 'Setting up your personal cloud study vault', 'पर्सनल क्लाउड स्टडी वॉल्ट सेटअप'))}">
        <div class="fb-byob-header">
          <div class="fb-byob-ico">${isDone ? (isSuccess ? '☁️' : '🔒') : '⚡'}</div>
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:900;">
              ${
                !isDone
                  ? escHtml(t(ctx.isEn, 'Setting up your personal cloud study vault...', 'आपका पर्सनल क्लाउड स्टडी वॉल्ट बन रहा है...'))
                  : isSuccess
                    ? escHtml(t(ctx.isEn, 'Personal Cloud Study Vault Ready!', 'पर्सनल क्लाउड स्टडी वॉल्ट तैयार है!'))
                    : escHtml(t(ctx.isEn, 'Encrypted Local Vault Activated', 'एन्क्रिप्टेड लोकल वॉल्ट सक्रिय'))
              }
            </h3>
            <p style="margin:3px 0 0;font-size:11.8px;color:var(--muted);">
              ${escHtml(
                out
                  ? t(ctx.isEn, out.userMessageEn, out.userMessageHi)
                  : prog
                    ? t(ctx.isEn, prog.labelEn, prog.labelHi)
                    : t(ctx.isEn, 'Zero-server-cost BYOB architecture — your study history lives in your own Google Cloud account.', 'ज़ीरो-सर्वर-कॉस्ट BYOB आर्किटेक्चर — आपका डेटा आपके अपने Google खाते में सुरक्षित रहता है।'),
              )}
            </p>
          </div>
        </div>

        <div class="fb-byob-bar-wrap">
          <div class="fb-road-track" style="height:10px;">
            <div class="fb-road-fill ${isDone && !isSuccess ? 'fallback' : ''}" style="width:${pct}%;"></div>
          </div>
          <span class="fb-byob-pct">${pct}%</span>
        </div>

        <div class="fb-byob-steps">
          ${BYOB_STAGE_ORDER.map((step, idx) => {
            const done = isSuccess || (currentIdx > idx && !out);
            const active = !isDone && currentIdx === idx;
            const icon = done ? '✓' : active ? '◌' : out && !isSuccess ? '•' : '○';
            return `
              <div class="fb-byob-step ${done ? 'done' : active ? 'active' : ''}">
                <span class="fb-byob-step-ico">${icon}</span>
                <span>${escHtml(t(ctx.isEn, step.labelEn, step.labelHi))}</span>
              </div>
            `;
          }).join('')}
        </div>

        ${
          isDone
            ? `
          <div class="fb-byob-footer">
            ${
              !isSuccess
                ? `<div class="fb-byob-fallback-note">🛡️ ${escHtml(t(ctx.isEn, 'Your study progress is AES-GCM encrypted locally with 1-click JSON Export/Import backup. You can retry cloud provisioning or link an existing Firebase project anytime in Settings.', 'आपकी पढ़ाई की प्रगति AES-GCM एन्क्रिप्टेड है और JSON बैकअप उपलब्ध है। सेटिंग्स से कभी भी क्लाउड वॉल्ट जोड़ सकते हैं।'))}</div>`
                : `<div class="fb-byob-success-note">✅ ${escHtml(t(ctx.isEn, `Project ${out?.projectId || ''} is synced live across Web, Android APK & AI Studio Preview.`, `प्रोजेक्ट ${out?.projectId || ''} वेब व Android APK पर रीयलटाइम सिंक है।`))}</div>`
            }
            <button type="button" class="btn btn-primary" id="btnCloseByobModal" style="width:100%;">
              ${escHtml(t(ctx.isEn, 'Continue to Study Studio →', 'अध्ययन स्टूडियो में जाएँ →'))}
            </button>
          </div>
        `
            : `
          <div style="display:flex;justify-content:flex-end;margin-top:10px;">
            <button type="button" class="btn btn-sm" id="btnSkipByobToLocal">${escHtml(t(ctx.isEn, 'Use Local Vault for Now', 'अभी लोकल वॉल्ट उपयोग करें'))}</button>
          </div>
        `
        }
      </div>
    </div>
  `;
}

export function renderTopperLoungeModalHtml(ctx: FirebaseUiContext): string {
  if (!ctx.topperModalOpen) return '';
  const p = ctx.profile;
  const effRole = resolveEffectiveRole(ctx);
  const isVip = effRole === 'topper' || effRole === 'admin';
  const r = ctx.roadToTopper;

  return `
    <div class="modal-backdrop open no-print" id="topperLoungeBackdrop">
      <div class="modal-card fb-lounge-modal" role="dialog" aria-modal="true" aria-label="${escHtml(t(ctx.isEn, 'All-India Topper Lounge', 'ऑल-इंडिया टॉपर लाउंज'))}">
        <div class="fb-modal-head fb-lounge-head">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="fb-gold-crest">🏅</span>
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;">${escHtml(t(ctx.isEn, 'All-India Topper Lounge', 'ऑल-इंडिया टॉपर लाउंज'))}</h3>
              <div style="font-size:11.5px;color:var(--muted);">
                ${
                  isVip
                    ? escHtml(t(ctx.isEn, 'Verified Gold Topper Access · Zero Master DB Notes Hosting', 'वेरिफ़ाइड गोल्ड टॉपर एक्सेस · ज़ीरो मास्टर DB नोट्स होस्टिंग'))
                    : escHtml(t(ctx.isEn, 'Read Topper Strategies & track your Road to Topper Badge', 'टॉपर रणनीति पढ़ें और अपना टॉपर बैज अनलॉक करें'))
                }
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-sm" id="btnCloseTopperLounge">✕</button>
        </div>

        <div class="fb-tab-strip">
          <button type="button" class="fb-tab-btn ${ctx.topperTab === 'leaderboard' ? 'active' : ''}" data-topper-tab="leaderboard">🏆 ${escHtml(t(ctx.isEn, 'Topper Leaderboard', 'टॉपर लीडरबोर्ड'))}</button>
          <button type="button" class="fb-tab-btn ${ctx.topperTab === 'hard_mock' ? 'active' : ''}" data-topper-tab="hard_mock">🔥 ${escHtml(t(ctx.isEn, 'Hard-Mode Mocks', 'हार्ड-मोड मॉक'))}</button>
          <button type="button" class="fb-tab-btn ${ctx.topperTab === 'notes' ? 'active' : ''}" data-topper-tab="notes">✍️ ${escHtml(t(ctx.isEn, 'Strategy Notes', 'रणनीति नोट्स'))}</button>
        </div>

        <div class="fb-modal-body">
          ${
            !isVip
              ? `
            <div class="fb-road-banner-compact">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                <strong>🎯 ${escHtml(t(ctx.isEn, 'Your Road to Topper Badge', 'टॉपर बैज की आपकी प्रगति'))}</strong>
                <span>${r.overallPct}%</span>
              </div>
              <div class="fb-road-track"><div class="fb-road-fill" style="width:${r.overallPct}%;"></div></div>
              <div class="fb-road-milestones" style="margin-top:6px;">
                <span class="fb-road-chip ${r.accuracyDone ? 'done' : ''}">${r.accuracyPct}%/${r.targetAccuracyPct}% ${escHtml(t(ctx.isEn, 'Accuracy', 'सटीकता'))}</span>
                <span class="fb-road-chip ${r.streakDone ? 'done' : ''}">${r.streakDays}/${r.targetStreakDays}d ${escHtml(t(ctx.isEn, 'Streak', 'स्ट्रीक'))}</span>
                <span class="fb-road-chip ${r.testsDone ? 'done' : ''}">${r.testsCompleted}/${r.targetTests} ${escHtml(t(ctx.isEn, 'Tests', 'टेस्ट'))}</span>
              </div>
            </div>
          `
              : ''
          }

          ${
            ctx.topperTab === 'leaderboard'
              ? `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span style="font-size:12px;font-weight:700;color:var(--muted);">${escHtml(t(ctx.isEn, 'Verified Gold Toppers across India (Zero-PII Showcase)', 'भारत भर के वेरिफ़ाइड गोल्ड टॉपर्स'))}</span>
              <button type="button" class="btn btn-sm" id="btnRefreshTopperLb">🔄 ${escHtml(t(ctx.isEn, 'Refresh', 'रीफ़्रेश'))}</button>
            </div>
            ${
              !p
                ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'Sign in with Google to view the live All-India Topper Leaderboard.', 'लाइव ऑल-इंडिया टॉपर लीडरबोर्ड देखने के लिए Google से साइन इन करें।'))}</div>`
                : ctx.topperLoading
                  ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'Loading verified toppers...', 'वेरिफ़ाइड टॉपर्स लोड हो रहे हैं...'))}</div>`
                  : ctx.topperLeaderboard.length === 0
                    ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'No verified toppers listed yet. Reach 85%+ accuracy & 7-day streak or get promoted by Admin!', 'अभी कोई वेरिफ़ाइड टॉपर सूचीबद्ध नहीं है। 85%+ सटीकता व 7-दिन की स्ट्रीक हासिल करें!'))}</div>`
                    : `<div class="fb-table-list">
                        ${ctx.topperLeaderboard
                          .map(
                            (tp, i) => `
                          <div class="fb-topper-row">
                            <div class="fb-topper-rank">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</div>
                            <div style="min-width:0;flex:1;">
                              <div class="fb-topper-name">${escHtml(tp.name)} <span class="fb-gold-mini">🏅 Topper</span></div>
                              <div class="fb-topper-meta">📍 ${escHtml(tp.district)}, ${escHtml(tp.state)} · 🔥 ${tp.streakDays}d · 🎯 ${tp.avgScore}%</div>
                            </div>
                            <button type="button" class="btn btn-sm" data-read-topper-notes="${escHtml(tp.uid)}">📖 ${escHtml(t(ctx.isEn, `Notes (${tp.notesCount})`, `नोट्स (${tp.notesCount})`))}</button>
                          </div>
                        `,
                          )
                          .join('')}
                      </div>`
            }
          `
              : ctx.topperTab === 'hard_mock'
                ? `
            <div class="fb-hard-mock-intro">
              <strong>🔥 ${escHtml(t(ctx.isEn, 'Exclusive Hard-Mode BSEB Board Challenge', 'विशेष हार्ड-मोड BSEB बोर्ड चैलेंज'))}</strong>
              <p style="margin:4px 0 0;font-size:12px;color:var(--muted);">
                ${escHtml(t(ctx.isEn, 'Strict 35-question, 30-minute timed CBT simulation with exam lock shield and instant accuracy analytics.', 'सख्त 35 प्रश्न, 30 मिनट का टाइम्ड CBT सिमुलेशन व सटीकता विश्लेषण।'))}
              </p>
            </div>
            <div class="fb-hard-mock-grid">
              ${[
                { id: 'physics', nameEn: 'Physics Hard-Mode 35', nameHi: 'भौतिकी हार्ड-मोड 35', ico: '⚛️' },
                { id: 'chemistry', nameEn: 'Chemistry Hard-Mode 35', nameHi: 'रसायन विज्ञान हार्ड-मोड 35', ico: '⚗️' },
                { id: 'mathematics', nameEn: 'Maths Hard-Mode 35', nameHi: 'गणित हार्ड-मोड 35', ico: '📐' },
                { id: 'biology', nameEn: 'Biology Hard-Mode 35', nameHi: 'जीव विज्ञान हार्ड-मोड 35', ico: '🧬' },
              ]
                .map(
                  (m) => `
                <div class="fb-hard-mock-card">
                  <div style="font-size:20px;">${m.ico}</div>
                  <div style="font-weight:800;font-size:13px;">${escHtml(t(ctx.isEn, m.nameEn, m.nameHi))}</div>
                  <div style="font-size:11px;color:var(--muted);">35 Qs · 30 min · Strict CBT</div>
                  <button type="button" class="btn btn-primary btn-sm" data-launch-hard-mock="${m.id}" ${!isVip && !r.qualified ? 'disabled title="Unlock Topper Badge (85% avg + 7d streak + 3 tests) to access"' : ''}>
                    ${isVip || r.qualified ? escHtml(t(ctx.isEn, 'Start Hard Mock →', 'हार्ड मॉक शुरू करें →')) : escHtml(t(ctx.isEn, '🔒 Unlock at Topper', '🔒 टॉपर पर अनलॉक'))}
                  </button>
                </div>
              `,
                )
                .join('')}
            </div>
          `
                : `
            ${
              isVip
                ? `
              <div class="fb-note-publisher">
                <div style="font-weight:800;font-size:13px;margin-bottom:6px;">✍️ ${escHtml(t(ctx.isEn, 'Publish Strategy Note (Hosted on YOUR Personal Firebase public_notes)', 'रणनीति नोट प्रकाशित करें (आपके पर्सनल Firebase public_notes पर होस्ट)'))}</div>
                <div class="fb-publisher-row">
                  <select id="selTopperNoteSubject" class="fb-input">
                    ${['physics', 'chemistry', 'mathematics', 'biology']
                      .map((s) => `<option value="${s}" ${ctx.noteSubjectDraft === s ? 'selected' : ''}>${s.toUpperCase()}</option>`)
                      .join('')}
                  </select>
                  <input type="text" id="inpTopperNoteTitle" class="fb-input" maxlength="120" placeholder="${escHtml(t(ctx.isEn, 'Strategy title (e.g. How to score 95+ in Biology Diagrams)', 'रणनीति शीर्षक'))}" value="${escHtml(ctx.noteTitleDraft)}" />
                </div>
                <textarea id="txtTopperNoteBody" class="fb-textarea" rows="3" maxlength="4000" placeholder="${escHtml(t(ctx.isEn, 'Write concise chapter priority, high-yield formulas, or exam hall tips...', 'अध्याय प्राथमिकता, महत्वपूर्ण सूत्र या परीक्षा हॉल टिप्स लिखें...'))}">${escHtml(ctx.noteBodyDraft)}</textarea>
                <div class="fb-publisher-row" style="margin-top:6px;">
                  <input type="text" id="inpTopperNoteTags" class="fb-input" placeholder="${escHtml(t(ctx.isEn, 'Tags (comma separated, e.g. NCERT, 5M, Diagrams)', 'टैग्स (कॉमा से अलग)'))}" value="${escHtml(ctx.noteTagsDraft)}" />
                  <button type="button" class="btn btn-primary btn-sm" id="btnPublishTopperNote" ${ctx.notePublishing ? 'disabled' : ''}>
                    ${ctx.notePublishing ? escHtml(t(ctx.isEn, 'Publishing...', 'प्रकाशित...')) : escHtml(t(ctx.isEn, '🚀 Publish Note', '🚀 प्रकाशित करें'))}
                  </button>
                </div>
                ${ctx.noteStatusToast ? `<div style="margin-top:6px;font-size:11.5px;font-weight:700;color:var(--brand);">${escHtml(ctx.noteStatusToast)}</div>` : ''}
              </div>
            `
                : ''
            }

            <div style="margin-top:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="font-size:12.5px;">
                  ${
                    ctx.selectedTopperAuthor
                      ? `📖 ${escHtml(ctx.selectedTopperAuthor.name)} (${escHtml(ctx.selectedTopperAuthor.district)}) — ${escHtml(t(ctx.isEn, 'Personal Vault public_notes', 'पर्सनल वॉल्ट public_notes'))}`
                      : escHtml(t(ctx.isEn, 'Published Topper Strategy Notes (0 Master DB Load)', 'प्रकाशित टॉपर रणनीति नोट्स'))
                  }
                </strong>
                ${ctx.selectedTopperAuthor ? `<button type="button" class="btn btn-sm" id="btnClearTopperAuthor">✕ ${escHtml(t(ctx.isEn, 'My Notes', 'मेरे नोट्स'))}</button>` : ''}
              </div>
              ${
                ctx.topperNotesLoading
                  ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'Connecting directly to Topper personal Firebase...', 'टॉपर के पर्सनल Firebase से सीधे जुड़ रहे हैं...'))}</div>`
                  : ctx.topperNotes.length === 0
                    ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'Select any verified Topper from the Leaderboard tab to read their public_notes, or publish your own if you are a Topper.', 'लीडरबोर्ड टैब से किसी टॉपर को चुनकर उनके नोट्स पढ़ें।'))}</div>`
                    : ctx.topperNotes
                        .map(
                          (n) => `
                        <article class="fb-note-card">
                          <div class="fb-note-card-head">
                            <strong>${escHtml(n.title)}</strong>
                            <span class="fb-tag-pill">${escHtml(n.subjectId.toUpperCase())}</span>
                          </div>
                          <div class="fb-note-card-meta">🏅 ${escHtml(n.authorName)} · 📍 ${escHtml(n.authorDistrict)} · ${n.source === 'personal_firebase' ? '☁️ Direct Personal Vault' : '🔒 Local'}</div>
                          <p class="fb-note-card-body">${escHtml(n.body)}</p>
                          ${
                            n.tags.length
                              ? `<div class="fb-note-tags">${n.tags.map((tg) => `<span class="fb-tag-pill">#${escHtml(tg)}</span>`).join('')}</div>`
                              : ''
                          }
                        </article>
                      `,
                        )
                        .join('')
              }
            </div>
          `
          }
        </div>
      </div>
    </div>
  `;
}

export function renderMentorHubModalHtml(ctx: FirebaseUiContext): string {
  if (!ctx.mentorModalOpen) return '';
  const p = ctx.profile;
  if (!p || (p.role !== 'mentor' && p.role !== 'admin')) return '';

  return `
    <div class="modal-backdrop open no-print" id="mentorHubBackdrop">
      <div class="modal-card fb-admin-modal" role="dialog" aria-modal="true" aria-label="${escHtml(t(ctx.isEn, 'Mentor District Hub', 'मेंटर ज़िला हब'))}">
        <div class="fb-modal-head">
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:900;">🧭 ${escHtml(t(ctx.isEn, 'Mentor District Progress Hub', 'मेंटर ज़िला प्रगति हब'))}</h3>
            <div style="font-size:11.5px;color:var(--muted);">
              ${escHtml(t(ctx.isEn, `Zero-PII student progress summaries scoped to ${p.role === 'admin' ? ctx.mentorDistrictFilter : p.district}`, `${p.role === 'admin' ? ctx.mentorDistrictFilter : p.district} ज़िले के छात्रों की प्रगति`))}
            </div>
          </div>
          <button type="button" class="btn btn-sm" id="btnCloseMentorHub">✕</button>
        </div>

        <div class="fb-filter-bar">
          ${
            p.role === 'admin'
              ? `
            <select id="selMentorDistrict" class="fb-input">
              <option value="all" ${ctx.mentorDistrictFilter === 'all' ? 'selected' : ''}>${escHtml(t(ctx.isEn, 'All Districts', 'सभी ज़िले'))}</option>
              ${BIHAR_DISTRICTS.map((d) => `<option value="${escHtml(d)}" ${ctx.mentorDistrictFilter === d ? 'selected' : ''}>${escHtml(d)}</option>`).join('')}
            </select>
          `
              : `<span class="fb-tag-pill">📍 ${escHtml(p.district)} (${escHtml(t(ctx.isEn, 'Assigned District', 'नियुक्त ज़िला'))})</span>`
          }
          <button type="button" class="btn btn-primary btn-sm" id="btnRefreshMentorRoster">🔄 ${escHtml(t(ctx.isEn, 'Refresh Roster', 'रीफ़्रेश करें'))}</button>
        </div>

        <div class="fb-modal-body">
          ${ctx.mentorError ? `<div class="fb-inline-err">${escHtml(ctx.mentorError)}</div>` : ''}
          ${
            ctx.mentorLoading
              ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'Loading district student summaries...', 'ज़िला छात्र प्रगति लोड हो रही है...'))}</div>`
              : ctx.mentorStudents.length === 0
                ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'No students found in this district yet.', 'इस ज़िले में अभी कोई छात्र नहीं मिला।'))}</div>`
                : `
              <div class="fb-admin-table-wrap">
                <table class="fb-admin-table">
                  <thead>
                    <tr>
                      <th>${escHtml(t(ctx.isEn, 'Student', 'छात्र'))}</th>
                      <th>${escHtml(t(ctx.isEn, 'Role', 'भूमिका'))}</th>
                      <th>${escHtml(t(ctx.isEn, 'Avg Score', 'औसत अंक'))}</th>
                      <th>${escHtml(t(ctx.isEn, 'Streak', 'स्ट्रीक'))}</th>
                      <th>${escHtml(t(ctx.isEn, 'Chapters', 'अध्याय'))}</th>
                      <th>${escHtml(t(ctx.isEn, 'Tests', 'टेस्ट'))}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${ctx.mentorStudents
                      .map(
                        (st) => `
                      <tr>
                        <td><strong>${escHtml(st.name)}</strong><div class="fb-cell-sub">📍 ${escHtml(st.district)}</div></td>
                        <td><span class="fb-role-pill role-${escHtml(st.role)}">${escHtml(st.role.toUpperCase())}</span></td>
                        <td><strong>${st.avgScore}%</strong></td>
                        <td>🔥 ${st.streakDays}d</td>
                        <td>${st.completedChapters}</td>
                        <td>${st.testsCount}</td>
                      </tr>
                    `,
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
          }
        </div>
      </div>
    </div>
  `;
}

export function renderAdminDashboardModalHtml(ctx: FirebaseUiContext): string {
  if (!ctx.adminModalOpen) return '';
  const p = ctx.profile;
  // Strict client guard (mirrored by Firestore rules)
  if (!p || p.role !== 'admin') return '';

  const openCrashCount = ctx.adminCrashReports.filter((r) => r.status === 'open').length;

  const activePreviewRole = ctx.viewAsRole || 'admin';
  const viewAsRoles: UserRole[] = ['admin', 'mentor', 'topper', 'student'];

  return `
    <div class="modal-backdrop open no-print" id="adminDashBackdrop">
      <div class="modal-card fb-admin-modal" role="dialog" aria-modal="true" aria-label="${escHtml(t(ctx.isEn, 'AbhyasOS Owner Admin Console', 'AbhyasOS ओनर एडमिन कंसोल'))}">
        <div class="fb-modal-head fb-admin-head">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            ${renderAbhyasOsLogoHtml({ size: 32, showWordmark: false })}
            <div style="min-width:0;">
              <h3 style="margin:0;font-size:16px;font-weight:900;">👑 ${escHtml(t(ctx.isEn, 'AbhyasOS — Owner Admin Console', 'AbhyasOS — ओनर एडमिन कंसोल'))}</h3>
              <div style="font-size:11.5px;color:var(--muted);">
                ${escHtml(t(ctx.isEn, 'Master User Directory · 1-Click RBAC · Live Student Vault Inspector · Crash & Glitch Triage', 'मास्टर डायरेक्टरी · 1-क्लिक RBAC · लाइव वॉल्ट इंस्पेक्टर · क्रैश व ग्लिच रिपोर्ट्स'))}
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-sm" id="btnCloseAdminDashboard">✕</button>
        </div>

        <div class="abhyas-viewas-strip">
          <span style="font-size:11.8px;font-weight:800;color:var(--text-primary,var(--ink));">👁️ ${escHtml(t(ctx.isEn, 'View As Role (Instant UI Preview):', 'रोल प्रीव्यू (तुरंत UI देखें):'))}</span>
          <div class="abhyas-viewas-controls">
            ${viewAsRoles
              .map((r) => {
                const m = roleBadgeMeta(r);
                const isOn = activePreviewRole === r;
                return `<button type="button" class="abhyas-viewas-chip ${isOn ? 'active' : ''}" data-set-view-as-role="${r}">${m.icon} ${escHtml(t(ctx.isEn, m.labelEn, m.labelHi))}</button>`;
              })
              .join('')}
          </div>
        </div>

        ${
          ctx.inspectorOpen
            ? renderStudentVaultInspectorPanelHtml(ctx)
            : `
          <div class="fb-admin-tabs" role="tablist">
            <button type="button" role="tab" class="fb-admin-tab-btn ${ctx.adminTab === 'users' ? 'active' : ''}" data-admin-tab="users">
              👥 ${escHtml(t(ctx.isEn, 'User Directory & Roles', 'उपयोगकर्ता व भूमिकाएँ'))}
            </button>
            <button type="button" role="tab" class="fb-admin-tab-btn ${ctx.adminTab === 'crashes' ? 'active' : ''}" data-admin-tab="crashes">
              🐞 ${escHtml(t(ctx.isEn, 'Crash & Glitch Reports', 'क्रैश व ग्लिच रिपोर्ट्स'))}
              ${openCrashCount > 0 ? `<span class="fb-crash-count-badge">${openCrashCount}</span>` : ''}
            </button>
          </div>

          ${
            ctx.adminTab === 'crashes'
              ? renderAdminCrashReportsPanelHtml(ctx)
              : `
          <div class="fb-filter-bar">
            <input type="search" id="inpAdminEmailSearch" class="fb-input" placeholder="${escHtml(t(ctx.isEn, 'Search email prefix...', 'ईमेल से खोजें...'))}" value="${escHtml(ctx.adminEmailFilter)}" />
            <select id="selAdminDistrict" class="fb-input">
              <option value="all" ${ctx.adminDistrictFilter === 'all' ? 'selected' : ''}>${escHtml(t(ctx.isEn, 'All Districts', 'सभी ज़िले'))}</option>
              ${BIHAR_DISTRICTS.map((d) => `<option value="${escHtml(d)}" ${ctx.adminDistrictFilter === d ? 'selected' : ''}>${escHtml(d)}</option>`).join('')}
            </select>
            <select id="selAdminRole" class="fb-input">
              <option value="all" ${ctx.adminRoleFilter === 'all' ? 'selected' : ''}>${escHtml(t(ctx.isEn, 'All Roles', 'सभी भूमिकाएँ'))}</option>
              <option value="student" ${ctx.adminRoleFilter === 'student' ? 'selected' : ''}>Student</option>
              <option value="topper" ${ctx.adminRoleFilter === 'topper' ? 'selected' : ''}>Topper</option>
              <option value="mentor" ${ctx.adminRoleFilter === 'mentor' ? 'selected' : ''}>Mentor</option>
              <option value="admin" ${ctx.adminRoleFilter === 'admin' ? 'selected' : ''}>Admin</option>
            </select>
            <button type="button" class="btn btn-primary btn-sm" id="btnAdminApplyFilters">🔍 ${escHtml(t(ctx.isEn, 'Filter', 'फ़िल्टर'))}</button>
          </div>

          <div class="fb-modal-body">
            ${ctx.adminError ? `<div class="fb-inline-err">${escHtml(ctx.adminError)}</div>` : ''}
            ${ctx.adminToast ? `<div class="fb-inline-ok">${escHtml(ctx.adminToast)}</div>` : ''}

            ${
              ctx.adminLoading
                ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'Fetching bounded 20-user page from Master Firestore...', 'मास्टर Firestore से 20 उपयोगकर्ता लोड हो रहे हैं...'))}</div>`
                : ctx.adminUsers.length === 0
                  ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'No users match the active filters.', 'चयनित फ़िल्टर से कोई उपयोगकर्ता नहीं मिला।'))}</div>`
                  : `
                <div class="fb-admin-table-wrap">
                  <table class="fb-admin-table">
                    <thead>
                      <tr>
                        <th>${escHtml(t(ctx.isEn, 'User & Location', 'उपयोगकर्ता व ज़िला'))}</th>
                        <th>${escHtml(t(ctx.isEn, 'Storage Vault', 'स्टोरेज वॉल्ट'))}</th>
                        <th>${escHtml(t(ctx.isEn, 'Stats', 'आँकड़े'))}</th>
                        <th>${escHtml(t(ctx.isEn, 'Role Control', 'भूमिका नियंत्रण'))}</th>
                        <th>${escHtml(t(ctx.isEn, 'Vault Inspector', 'वॉल्ट इंस्पेक्टर'))}</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${ctx.adminUsers
                        .map((u) => {
                          const isSelfAdmin = u.role === 'admin';
                          const saving = ctx.adminRoleSavingUid === u.uid;
                          return `
                          <tr>
                            <td>
                              <strong>${escHtml(u.name)}</strong>
                              <div class="fb-cell-sub">${escHtml(u.email)}</div>
                              <div class="fb-cell-sub">📍 ${escHtml(u.district)}, ${escHtml(u.state)}</div>
                            </td>
                            <td>
                              <span class="fb-vault-tag ${u.storageMode === 'personal_firebase' ? 'cloud' : 'local'}">
                                ${u.storageMode === 'personal_firebase' ? `☁️ ${escHtml(u.personalFirebaseConfig?.projectId || 'BYOB')}` : '🔒 Local'}
                              </span>
                            </td>
                            <td>
                              <div>🎯 ${u.topperStats.avgScore}%</div>
                              <div class="fb-cell-sub">🔥 ${u.topperStats.streakDays}d</div>
                            </td>
                            <td>
                              ${
                                isSelfAdmin
                                  ? `<span class="fb-role-pill role-admin">👑 ADMIN</span>`
                                  : `
                                <div class="fb-role-action-row">
                                  <select class="fb-input fb-role-select" data-admin-role-select="${escHtml(u.uid)}" ${saving ? 'disabled' : ''}>
                                    <option value="student" ${u.role === 'student' ? 'selected' : ''}>🎓 Student</option>
                                    <option value="topper" ${u.role === 'topper' ? 'selected' : ''}>🏅 Topper</option>
                                    <option value="mentor" ${u.role === 'mentor' ? 'selected' : ''}>🧭 Mentor</option>
                                  </select>
                                  <button type="button" class="btn btn-sm" data-admin-save-role="${escHtml(u.uid)}" ${saving ? 'disabled' : ''}>${saving ? '...' : '✓'}</button>
                                </div>
                              `
                              }
                            </td>
                            <td>
                              <button type="button" class="btn btn-sm" data-admin-inspect-uid="${escHtml(u.uid)}">🔍 ${escHtml(t(ctx.isEn, 'Inspect', 'जाँचें'))}</button>
                            </td>
                          </tr>
                        `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>

                <div class="fb-pagination-bar">
                  <button type="button" class="btn btn-sm" id="btnAdminPrevPage" ${ctx.adminPageIndex <= 0 || ctx.adminLoading ? 'disabled' : ''}>← ${escHtml(t(ctx.isEn, 'Prev 20', 'पिछले 20'))}</button>
                  <span style="font-size:12px;font-weight:700;">${escHtml(t(ctx.isEn, `Page ${ctx.adminPageIndex + 1} · Showing ${ctx.adminUsers.length} users`, `पृष्ठ ${ctx.adminPageIndex + 1} · ${ctx.adminUsers.length} छात्र`))}</span>
                  <button type="button" class="btn btn-sm" id="btnAdminNextPage" ${!ctx.adminHasMore || ctx.adminLoading ? 'disabled' : ''}>${escHtml(t(ctx.isEn, 'Next 20', 'अगले 20'))} →</button>
                </div>
              `
            }
          </div>
        `
          }
        `
        }
      </div>
    </div>
  `;
}

function formatCrashTimestamp(ts: CrashReportRecord['createdAt']): string {
  try {
    if (ts && typeof ts.toDate === 'function') {
      return ts.toDate().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  } catch {
    // ignore
  }
  return 'Just now';
}

function renderAdminCrashReportsPanelHtml(ctx: FirebaseUiContext): string {
  const openCount = ctx.adminCrashReports.filter((r) => r.status === 'open').length;
  const resolvedCount = ctx.adminCrashReports.length - openCount;

  return `
    <div class="fb-filter-bar" style="justify-content:space-between;align-items:center;">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <span class="fb-tag-pill">🔴 ${openCount} ${escHtml(t(ctx.isEn, 'Open', 'खुले'))}</span>
        <span class="fb-tag-pill">✅ ${resolvedCount} ${escHtml(t(ctx.isEn, 'Resolved', 'हल किए गए'))}</span>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="btnAdminRefreshCrashes" ${ctx.adminCrashLoading ? 'disabled' : ''}>
        🔄 ${escHtml(t(ctx.isEn, 'Refresh Reports', 'रीफ़्रेश करें'))}
      </button>
    </div>

    <div class="fb-modal-body">
      ${ctx.adminCrashError ? `<div class="fb-inline-err">${escHtml(ctx.adminCrashError)}</div>` : ''}
      ${ctx.adminToast ? `<div class="fb-inline-ok">${escHtml(ctx.adminToast)}</div>` : ''}

      ${
        ctx.adminCrashLoading
          ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'Loading crash & glitch reports from Master Firestore...', 'मास्टर Firestore से क्रैश रिपोर्ट्स लोड हो रही हैं...'))}</div>`
          : ctx.adminCrashReports.length === 0
            ? `<div class="fb-empty-box">🎉 ${escHtml(t(ctx.isEn, 'Zero crash or glitch reports! Everything is running smoothly.', 'कोई क्रैश या ग्लिच रिपोर्ट नहीं! ऐप सुचारु रूप से चल रहा है।'))}</div>`
            : `
          <div class="fb-crash-list">
            ${ctx.adminCrashReports
              .map((r) => {
                const isResolved = r.status === 'resolved';
                const expanded = ctx.adminCrashExpandedId === r.id;
                const busy = ctx.adminCrashActionBusyId === r.id;
                const sourceLabel =
                  r.source === 'android_native'
                    ? '📱 Android Native'
                    : r.source === 'manual'
                      ? '📝 Manual Glitch'
                      : r.source === 'promise_rejection'
                        ? '⚡ Async Error'
                        : '🌐 JS Runtime';
                return `
                  <article class="fb-crash-card ${isResolved ? 'is-resolved' : 'is-open'}">
                    <div class="fb-crash-card-head">
                      <div style="min-width:0;flex:1;">
                        <div class="fb-crash-badges">
                          <span class="fb-crash-status-pill ${isResolved ? 'resolved' : 'open'}">${isResolved ? '✓ Resolved' : '● Open'}</span>
                          <span class="fb-tag-pill">${escHtml(sourceLabel)}</span>
                          <span class="fb-tag-pill">📍 ${escHtml(r.screen || 'unknown')}</span>
                          <span class="fb-cell-sub">${escHtml(formatCrashTimestamp(r.createdAt))}</span>
                        </div>
                        <h4 class="fb-crash-msg">${escHtml(r.message)}</h4>
                        ${r.userNote ? `<p class="fb-crash-note">💬 "${escHtml(r.userNote)}"</p>` : ''}
                        <div class="fb-cell-sub" style="margin-top:4px;">
                          👤 ${escHtml(r.userName)} (${escHtml(r.userEmail)}) · ${escHtml(r.appVersion)} · ${escHtml(r.platform)}
                        </div>
                      </div>
                    </div>

                    <div class="fb-crash-actions">
                      <button type="button" class="btn btn-sm" data-admin-crash-toggle="${escHtml(r.id)}">
                        ${expanded ? '▲ ' + escHtml(t(ctx.isEn, 'Hide Stack & Device', 'विवरण छिपाएँ')) : '▼ ' + escHtml(t(ctx.isEn, 'Inspect Stack Trace', 'स्टैक ट्रेस देखें'))}
                      </button>
                      <button type="button" class="btn btn-sm ${isResolved ? '' : 'btn-primary'}" data-admin-crash-resolve="${escHtml(r.id)}" data-admin-crash-next-resolved="${isResolved ? 'false' : 'true'}" ${busy ? 'disabled' : ''}>
                        ${busy ? '...' : isResolved ? '↩ ' + escHtml(t(ctx.isEn, 'Reopen', 'फिर खोलें')) : '✓ ' + escHtml(t(ctx.isEn, 'Mark Resolved', 'हल चिह्नित करें'))}
                      </button>
                      <button type="button" class="btn btn-sm settings-danger-btn" data-admin-crash-delete="${escHtml(r.id)}" ${busy ? 'disabled' : ''}>
                        🗑️ ${escHtml(t(ctx.isEn, 'Delete', 'हटाएँ'))}
                      </button>
                    </div>

                    ${
                      expanded
                        ? `
                      <div class="fb-crash-stack-wrap">
                        <div class="fb-cell-sub" style="margin-bottom:4px;"><strong>Device:</strong> ${escHtml(r.deviceInfo || 'Unknown')}</div>
                        <pre class="fb-crash-stack">${escHtml(r.stackTrace || r.message)}</pre>
                      </div>
                    `
                        : ''
                    }
                  </article>
                `;
              })
              .join('')}
          </div>
        `
      }
    </div>
  `;
}

function renderStudentVaultInspectorPanelHtml(ctx: FirebaseUiContext): string {
  const d = ctx.inspectorData;
  return `
    <div class="fb-inspector-panel">
      <div class="fb-inspector-top">
        <div>
          <strong style="font-size:14.5px;">🔍 ${escHtml(t(ctx.isEn, 'Live Student Vault Inspector', 'लाइव स्टूडेंट वॉल्ट इंस्पेक्टर'))}</strong>
          <div style="font-size:11.5px;color:var(--muted);">
            ${escHtml(t(ctx.isEn, '0 Master Firestore reads — dynamically mounted temporary Firebase app (auto-cleaned via deleteApp on close)', '0 मास्टर Firestore रीड्स — अस्थायी Firebase ऐप बंद करते ही deleteApp() से साफ़ होता है'))}
          </div>
        </div>
        <button type="button" class="btn btn-sm" id="btnCloseVaultInspector">← ${escHtml(t(ctx.isEn, 'Back & Close App', 'वापस व बंद करें'))}</button>
      </div>

      ${
        ctx.inspectorLoading
          ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'Mounting student personal Firebase vault...', 'छात्र का पर्सनल Firebase वॉल्ट कनेक्ट हो रहा है...'))}</div>`
          : !d
            ? `<div class="fb-empty-box">${escHtml(t(ctx.isEn, 'No inspector data loaded.', 'कोई डेटा उपलब्ध नहीं।'))}</div>`
            : `
          <div class="fb-inspector-summary">
            <div class="fb-inspector-kpi"><span>${escHtml(t(ctx.isEn, 'Student', 'छात्र'))}</span><strong>${escHtml(d.student.name)}</strong><small>${escHtml(d.student.email)}</small></div>
            <div class="fb-inspector-kpi"><span>${escHtml(t(ctx.isEn, 'Vault Source', 'वॉल्ट स्रोत'))}</span><strong>${d.source === 'personal_firebase' ? `☁️ ${escHtml(d.projectId || '')}` : '🔒 Local Fallback'}</strong><small>📍 ${escHtml(d.student.district)}</small></div>
            <div class="fb-inspector-kpi"><span>${escHtml(t(ctx.isEn, 'Avg Score', 'औसत स्कोर'))}</span><strong>${d.avgScorePct}%</strong><small>🔥 ${d.streakDays}d streak</small></div>
            <div class="fb-inspector-kpi"><span>${escHtml(t(ctx.isEn, 'Chapters Done', 'पूर्ण अध्याय'))}</span><strong>${d.completedChaptersCount}</strong><small>${d.testHistory.length} ${escHtml(t(ctx.isEn, 'Tests synced', 'टेस्ट सिंक'))}</small></div>
          </div>

          ${d.notice ? `<div class="fb-byob-fallback-note" style="margin:8px 0;">ℹ️ ${escHtml(d.notice)}</div>` : ''}

          <div class="fb-inspector-cols">
            <div class="fb-inspector-box">
              <h4>📝 ${escHtml(t(ctx.isEn, 'Recent Test History', 'हालिया टेस्ट इतिहास'))} (${d.testHistory.length})</h4>
              ${
                d.testHistory.length === 0
                  ? `<div class="fb-cell-sub">${escHtml(t(ctx.isEn, 'No synced test attempts yet.', 'अभी कोई सिंक टेस्ट नहीं।'))}</div>`
                  : d.testHistory
                      .slice(0, 12)
                      .map(
                        (h) => `
                      <div class="fb-inspector-row">
                        <div style="min-width:0;flex:1;">
                          <strong>${escHtml(h.title)}</strong>
                          <div class="fb-cell-sub">${escHtml(h.subjectId.toUpperCase())} · ${escHtml(h.timestampIso.slice(0, 10))}</div>
                        </div>
                        <span class="fb-tag-pill">${h.score}/${h.maxMarks} (${h.percentage}%)</span>
                      </div>
                    `,
                      )
                      .join('')
              }
            </div>
            <div class="fb-inspector-box">
              <h4>⏱️ ${escHtml(t(ctx.isEn, 'Focus Timer Logs', 'फ़ोकस टाइमर लॉग्स'))} (${d.focusLogs.length})</h4>
              ${
                d.focusLogs.length === 0
                  ? `<div class="fb-cell-sub">${escHtml(t(ctx.isEn, 'No focus logs synced yet.', 'अभी कोई फ़ोकस लॉग नहीं।'))}</div>`
                  : d.focusLogs
                      .slice(0, 12)
                      .map(
                        (fl) => `
                      <div class="fb-inspector-row">
                        <span>${escHtml(fl.subjectId.toUpperCase())} · Ch ${fl.chapterId}</span>
                        <strong>${fl.totalMinutes} min (${fl.sessions}x)</strong>
                      </div>
                    `,
                      )
                      .join('')
              }
            </div>
          </div>
        `
      }
    </div>
  `;
}

export function renderFirebaseVaultSettingsCardHtml(ctx: FirebaseUiContext): string {
  const p = ctx.profile;
  const rb = p ? roleBadgeMeta(p.role) : null;
  const isCloud = p?.storageMode === 'personal_firebase';

  return `
    <div class="settings-card">
      <div class="settings-card-head">
        <h3>☁️ ${escHtml(t(ctx.isEn, 'Pure Firebase Personal Study Vault', 'Firebase पर्सनल स्टडी वॉल्ट'))}</h3>
        <span class="ai-model-status-pill ${isCloud ? 'active' : ''}">
          ${
            !p
              ? escHtml(t(ctx.isEn, 'Signed Out', 'साइन आउट'))
              : isCloud
                ? escHtml(t(ctx.isEn, 'Personal Cloud Live', 'पर्सनल क्लाउड लाइव'))
                : escHtml(t(ctx.isEn, 'Encrypted Local Vault', 'एन्क्रिप्टेड लोकल'))
          }
        </span>
      </div>

      <div style="font-size:11.4px;color:var(--muted);margin-bottom:8px;line-height:1.45;">
        ${escHtml(t(ctx.isEn, '100% Pure Firebase BYOB sync: Master Firebase stores only your login & role while all heavy test history, chapters, streaks, and bookmarks sync in real time inside your personal Google Firebase vault (or AES-GCM encrypted local storage).', '100% Pure Firebase BYOB सिंक: आपकी सभी टेस्ट हिस्ट्री, अध्याय, स्ट्रीक व बुकमार्क आपके पर्सनल Firebase वॉल्ट (या AES-GCM एन्क्रिप्टेड लोकल वॉल्ट) में रीयलटाइम सिंक होते हैं।'))}
      </div>

      ${
        p
          ? `
        <div class="fb-settings-account-summary">
          <div>
            <strong>${escHtml(p.name)}</strong> · <span class="fb-role-pill ${rb!.cls}">${rb!.icon} ${escHtml(t(ctx.isEn, rb!.labelEn, rb!.labelHi))}</span>
            <div class="fb-cell-sub">${escHtml(p.email)} · 📍 ${escHtml(p.district)}, ${escHtml(p.state)}</div>
            <div class="fb-cell-sub">
              ${
                isCloud
                  ? `☁️ Project: ${escHtml(p.personalFirebaseConfig?.projectId || '')} · ${ctx.vaultSnapshot.lastSyncedAt ? `Synced ${escHtml(ctx.vaultSnapshot.lastSyncedAt.slice(11, 19))}` : 'Listening live'}`
                  : `🔒 ${escHtml(t(ctx.isEn, 'Encrypted Local Vault active (AES-GCM)', 'एन्क्रिप्टेड लोकल वॉल्ट सक्रिय (AES-GCM)'))}`
              }
            </div>
          </div>
        </div>

        <div class="settings-grid-2" style="margin-top:8px;">
          <button type="button" class="btn btn-primary btn-sm" id="btnSettingsRetryByob">⚡ ${escHtml(t(ctx.isEn, isCloud ? 'Re-Sync Vault' : 'Auto-Provision Cloud Vault', isCloud ? 'वॉल्ट री-सिंक' : 'क्लाउड वॉल्ट बनाएँ'))}</button>
          <button type="button" class="btn btn-sm" id="btnSettingsToggleManualVault">🔧 ${escHtml(t(ctx.isEn, 'Link Manual Config', 'मैन्युअल कॉन्फ़िग'))}</button>
          <button type="button" class="btn btn-sm" id="btnSettingsExportVaultJson">📦 ${escHtml(t(ctx.isEn, 'Export Vault JSON', 'वॉल्ट बैकअप लें'))}</button>
          <button type="button" class="btn btn-sm" id="btnSettingsImportVaultJson">📥 ${escHtml(t(ctx.isEn, 'Import Vault JSON', 'वॉल्ट रिस्टोर करें'))}</button>
        </div>
        <input type="file" id="hiddenVaultBackupImportInput" accept=".json,application/json" style="display:none;" />

        ${
          ctx.manualConfigOpen
            ? `
          <div class="fb-manual-cfg-box">
            <div style="font-size:11.2px;color:var(--muted);margin-bottom:4px;">
              ${escHtml(t(ctx.isEn, 'Paste your personal Firebase Web App config JSON (apiKey, authDomain, projectId, appId):', 'अपना पर्सनल Firebase Web App JSON कॉन्फ़िग पेस्ट करें:'))}
            </div>
            <textarea id="txtManualPersonalFirebaseJson" class="fb-textarea" rows="4" placeholder='{"apiKey":"...","authDomain":"...","projectId":"...","appId":"..."}'>${escHtml(ctx.manualConfigDraft)}</textarea>
            <div style="display:flex;gap:8px;margin-top:6px;">
              <button type="button" class="btn btn-primary btn-sm" id="btnSaveManualPersonalVault">💾 ${escHtml(t(ctx.isEn, 'Connect Personal Vault', 'पर्सनल वॉल्ट जोड़ें'))}</button>
              <button type="button" class="btn btn-sm" id="btnSwitchToLocalFallback">🔒 ${escHtml(t(ctx.isEn, 'Use Local Fallback', 'लोकल मोड चुनें'))}</button>
            </div>
          </div>
        `
            : ''
        }

        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" id="btnSettingsOpenTopperLounge">🏅 ${escHtml(t(ctx.isEn, 'Topper Lounge', 'टॉपर लाउंज'))}</button>
          ${p.role === 'admin' ? `<button type="button" class="btn btn-sm" id="btnSettingsOpenAdminDash">👑 ${escHtml(t(ctx.isEn, 'Admin Console', 'एडमिन कंसोल'))}</button>` : ''}
          <button type="button" class="btn btn-sm settings-danger-btn" id="btnSettingsGoogleSignOut">🚪 ${escHtml(t(ctx.isEn, 'Sign Out', 'साइन आउट'))}</button>
        </div>
      `
          : `
        <button type="button" class="btn btn-primary" id="btnSettingsGoogleSignIn" style="width:100%;" ${ctx.authBusy ? 'disabled' : ''}>
          ☁️ ${ctx.authBusy ? escHtml(t(ctx.isEn, 'Signing in with Google...', 'Google से लॉगिन हो रहा है...')) : escHtml(t(ctx.isEn, 'Sign in with Google to Activate Personal Cloud Vault', 'पर्सनल क्लाउड वॉल्ट के लिए Google से साइन इन करें'))}
        </button>
      `
      }
      ${ctx.vaultSyncToast ? `<div style="margin-top:6px;font-size:11.4px;font-weight:700;color:var(--brand);">${escHtml(ctx.vaultSyncToast)}</div>` : ''}
      ${ctx.authError ? `<div class="fb-inline-err" style="margin-top:6px;">${escHtml(ctx.authError)}</div>` : ''}
    </div>
  `;
}
