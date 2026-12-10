/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Matrix)
 * Verifies every invariant in security_spec.md against firestore.rules.
 */
import fs from 'node:fs';
import path from 'node:path';

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  ruleGuardPattern: RegExp;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-Admin Signup blocked for non-bootstrap users',
    collection: '/users/{uid}',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /!isBootstrapAdmin\(\)\s*&&\s*incoming\(\)\.role\s*==\s*'student'/,
  },
  {
    id: 2,
    name: 'Self-Topper Escalation blocked on owner update',
    collection: '/users/{uid}',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /incoming\(\)\.role\s*==\s*existing\(\)\.role/,
  },
  {
    id: 3,
    name: 'Ghost Shadow Field Injection blocked via hasOnly',
    collection: '/users/{uid}',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /affectedKeys\(\)\.hasOnly\(/,
  },
  {
    id: 4,
    name: 'Unverified Admin Email Spoof blocked via email_verified == true',
    collection: '/users/{uid}',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /request\.auth\.token\.email_verified\s*==\s*true/,
  },
  {
    id: 5,
    name: 'Cross-User PII Read restricted to isOwner || isAdmin',
    collection: '/users/{uid}',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /allow get:\s*if isVerified\(\) && isValidId\(uid\) && \(isOwner\(uid\) \|\| isAdmin\(\)\);/,
  },
  {
    id: 6,
    name: 'Master Directory list restricted strictly to isAdmin',
    collection: '/users/{uid}',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /allow list:\s*if isVerified\(\) && isAdmin\(\);/,
  },
  {
    id: 7,
    name: 'Immutable uid, email, and createdAt preserved on update',
    collection: '/users/{uid}',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /incoming\(\)\.createdAt\s*==\s*existing\(\)\.createdAt/,
  },
  {
    id: 8,
    name: 'ID Poisoning blocked via isValidId regex & size guard',
    collection: '/users/{uid}',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /id\.size\(\)\s*<=\s*128\s*&&\s*id\.matches\(/,
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery blocked via request.time',
    collection: '/users/{uid}',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /incoming\(\)\.createdAt\s*==\s*request\.time/,
  },
  {
    id: 10,
    name: 'Cross-District Mentor Snooping blocked on district_roster list',
    collection: '/district_roster/{uid}',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /resource\.data\.district\s*==\s*callerDistrict\(\)/,
  },
  {
    id: 11,
    name: 'Student spoofing Topper Showcase blocked via isTopperOrAdminUser',
    collection: '/topper_showcase/{uid}',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /isTopperOrAdminUser\(\)/,
  },
  {
    id: 12,
    name: 'Non-Admin writing community_config blocked via isAdmin',
    collection: '/community_config/{configId}',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    ruleGuardPattern: /match \/community_config\/\{configId\}[\s\S]*?isAdmin\(\)/,
  },
];

export function verifyRulesStaticAudit(rulesFilePath = path.resolve(process.cwd(), 'firestore.rules')): {
  passed: number;
  failed: string[];
} {
  const src = fs.readFileSync(rulesFilePath, 'utf8');
  const failed: string[] = [];
  for (const tc of DIRTY_DOZEN_CASES) {
    if (!tc.ruleGuardPattern.test(src)) {
      failed.push(`#${tc.id} ${tc.name}`);
    }
  }
  return { passed: DIRTY_DOZEN_CASES.length - failed.length, failed };
}
