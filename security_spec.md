# Security Specification — Master Firebase Distributed Architecture

## 1. Core Data Invariants
1. **Strict PII Isolation (`users/{uid}`)**: User emails and `personalFirebaseConfig` objects are readable ONLY by the document owner (`request.auth.uid == uid`) or the verified Admin (`isAdmin()`). Blanket `isSignedIn()` reads on `users` are forbidden.
2. **Zero Self-Role Escalation**: Regular users MUST ONLY create `users/{uid}` with `role == "student"` and can NEVER modify `role`, `uid`, `email`, or `createdAt` on update. Only the verified Admin can promote/demote users between `student`, `topper`, and `mentor`.
3. **Verified Email Gate**: Every read/write checks `request.auth != null && request.auth.token.email_verified == true` so spoofed unverified emails can never claim Admin privileges.
4. **Strict District Boundary for Mentors (`district_roster/{uid}`)**: Mentors can only read/list `district_roster` documents whose `district` strictly matches the mentor's own `users/{request.auth.uid}.data.district`.
5. **Temporal Integrity**: `createdAt == request.time` on create and `updatedAt == request.time` on create/update across all collections.
6. **Size & Schema Bounds**: Every string field has strict `.size()` bounds and `keys().hasOnly(...)` / `affectedKeys().hasOnly(...)` prevents shadow-field injection and resource-exhaustion payloads.

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Return `PERMISSION_DENIED`)
1. **Self-Admin Signup**: Non-admin user attempts `CREATE /users/{uid}` with `{ "role": "admin", ... }`.
2. **Self-Topper Escalation**: Student attempts `UPDATE /users/{uid}` with `{ "role": "topper", "updatedAt": serverTimestamp() }`.
3. **Ghost Shadow Field Injection**: Student attempts `UPDATE /users/{uid}` adding `"isVerified": true`.
4. **Unverified Admin Email Spoof**: Request with `token.email == adminEmail` and `token.email_verified == false` attempts `LIST /users`.
5. **Cross-User PII Read**: Student A attempts `GET /users/{studentB_uid}` to steal Student B's email or `personalFirebaseConfig`.
6. **Student Listing Master Directory**: Non-admin user attempts `LIST /users`.
7. **Immutable Field Tampering**: Student attempts `UPDATE /users/{uid}` changing `email` or `createdAt`.
8. **ID Poisoning (Resource Exhaustion)**: User attempts `CREATE /users/<200-char-invalid-id>` or injects a 10KB `name` string.
9. **Client Timestamp Forgery**: User attempts `CREATE /users/{uid}` with client-supplied `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
10. **Cross-District Mentor Snooping**: Mentor assigned to `Patna` attempts `GET /district_roster/{gayaStudentUid}` or `LIST /district_roster` where `district == "Gaya"`.
11. **Student Spoofing Topper Showcase**: Regular `student` attempts `CREATE /topper_showcase/{uid}` with `{ "badgeUnlocked": true }`.
12. **Non-Admin Publishing Community Live Event**: Regular `student` or `topper` attempts `WRITE /community_config/active_live_event`.
