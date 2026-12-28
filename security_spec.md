# Security Specification — AlgoHarvest

## 1. Data Invariants
- Every document under `/users/{userId}` and its subcollections (`attempts`, `dailyLogs`, `bookmarks`, `scrapeConfigs`) strictly belongs to `userId` and is readable/writable ONLY when `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
- `uid` / `ownerId` fields are strictly immutable and must equal `request.auth.uid` on creation.
- Timestamps (`createdAt`, `updatedAt`) must strictly equal `request.time`.
- All strings have explicit `.size()` upper bounds, all numbers have explicit integer/range checks, and all document IDs match `^[a-zA-Z0-9_\-]+$`.
- Zero shadow fields permitted (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update).

## 2. The "Dirty Dozen" Payloads
1. Unauthenticated read of `/users/alice` -> DENIED
2. Cross-user write: Bob creates `/users/alice/attempts/a1` with `ownerId: 'alice'` -> DENIED
3. Unverified email spoof: user with `email_verified: false` attempts to write `/users/alice` -> DENIED
4. Shadow field injection: `UserProfile` create with extra `isAdmin: true` -> DENIED
5. ID poisoning: `Attempt` create at `/users/alice/attempts/bad$id!` -> DENIED
6. Timestamp spoofing: `Attempt` create with client-forged `createdAt` in 2020 -> DENIED
7. Oversized code payload: `Attempt` create with `codeSnippet` > 20,000 bytes -> DENIED
8. Invalid enum: `Bookmark` create with `difficulty: 'impossible'` -> DENIED
9. Unsafe URL scheme: `Bookmark` create with `externalUrl: 'javascript:alert(1)'` -> DENIED
10. Immutable owner hijack: `UserProfile` update changing `uid` -> DENIED
11. Immutable attempt overwrite: `Attempt` update attempting to flip `passed: false` to `passed: true` -> DENIED
12. Negative count poisoning: `DailyLog` update setting `solvedCount: -5` -> DENIED
