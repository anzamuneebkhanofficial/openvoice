---
name: security-threat-model
description: Perform STRIDE threat modeling — identify threats, map attack surfaces, and define mitigations for a system or feature.
metadata:
  author: Microsoft STRIDE / OWASP
  version: "1.0.0"
---

# Security Threat Model (STRIDE)

## When to Use
Activate this skill when:
- Designing a new system, service, or feature and need to identify threats early
- Reviewing an architecture diagram or system design for security risks
- Asked to threat-model a specific component (auth system, API, file upload, payment flow)
- Building a security review document for a team or stakeholder
- Triaging security concerns before launch

---

## What is STRIDE?

STRIDE is a threat modeling framework developed by Microsoft. It categorizes threats into six types, making it systematic to identify risks across a system.

| Letter | Threat | Violated Property | Example |
|---|---|---|---|
| **S** | Spoofing | Authentication | Attacker impersonates a legitimate user |
| **T** | Tampering | Integrity | Attacker modifies data in transit or at rest |
| **R** | Repudiation | Non-repudiation | User denies performing an action |
| **I** | Information Disclosure | Confidentiality | Sensitive data exposed in error messages |
| **D** | Denial of Service | Availability | Service overwhelmed with requests |
| **E** | Elevation of Privilege | Authorization | Regular user gains admin access |

---

## Threat Modeling Process

### Step 1: Define the Scope
Document what you're threat modeling:
- **What is the system?** (e.g., "User authentication + profile management API")
- **What are the assets?** (what are you protecting?)
- **Who are the users?** (anonymous users, authenticated users, admins, internal services)
- **What are the trust boundaries?** (where does data cross from untrusted to trusted)

### Step 2: Create a Data Flow Diagram (DFD)

Draw or describe the data flows:
```
[User Browser] ──HTTPS──▶ [Next.js App Server] ──TCP──▶ [PostgreSQL DB]
                                │
                                └──HTTPS──▶ [Supabase Auth Service]
                                │
                                └──HTTPS──▶ [S3 / Object Storage]
```

Label each element:
- **External entities** (users, browsers, third-party services)
- **Processes** (API handlers, background jobs, edge functions)
- **Data stores** (databases, caches, file storage)
- **Data flows** (HTTP calls, DB queries, queue messages)
- **Trust boundaries** (draw a dashed line where trust level changes)

### Step 3: Enumerate Threats Using STRIDE

For each element and data flow, ask: "What could go wrong?"

Apply each STRIDE category to each component.

### Step 4: Rate Each Threat (DREAD or Risk = Likelihood × Impact)

Simple risk scoring:
| Score | Likelihood | Impact |
|---|---|---|
| 3 | Likely | Critical (data breach, full system compromise) |
| 2 | Possible | Significant (data exposure, service degradation) |
| 1 | Unlikely | Minor (cosmetic, low-impact) |

**Risk = Likelihood × Impact** → Prioritize High (6-9) first, then Medium (3-4), then Low (1-2)

### Step 5: Define Mitigations

For each threat, document:
- The specific mitigation
- Who owns it
- Whether it's implemented or pending

---

## STRIDE Applied: Example — User Auth System

### System: Email + Password Authentication

**Assets:** User credentials, session tokens, user PII

**Trust Boundary:** Public internet → Application server → Database

---

#### S — Spoofing

| Threat | Description | Mitigation |
|---|---|---|
| Credential stuffing | Attacker uses leaked username/password pairs | Rate limiting, MFA, breach password check (HaveIBeenPwned API) |
| Session token theft | XSS or network interception steals session | `httpOnly` cookies, HTTPS, short token TTL |
| JWT algorithm confusion | Attacker changes `alg` to `none` | Whitelist allowed algorithms; use RS256 |
| Phishing | Fake login page steals credentials | FIDO2/passkeys; CSP; user education |

#### T — Tampering

| Threat | Description | Mitigation |
|---|---|---|
| Session token modification | Attacker modifies JWT payload | Sign JWTs with strong secret; verify signature on every request |
| Password reset token manipulation | Attacker modifies reset token in URL | Cryptographically random token; store hash in DB; verify before use |
| Man-in-the-middle | Attacker intercepts and modifies auth request | HTTPS everywhere; HSTS |
| Mass assignment | POST body includes unexpected fields (e.g., `role: admin`) | Explicit allowlist of accepted request fields; validate with Zod/Joi |

#### R — Repudiation

| Threat | Description | Mitigation |
|---|---|---|
| User denies login | No record of auth event | Log all login attempts (success + failure) with timestamp, IP, user agent |
| Admin denies action | No audit trail for admin operations | Immutable audit log for all privileged actions |

#### I — Information Disclosure

| Threat | Description | Mitigation |
|---|---|---|
| Error message leaks stack trace | 500 error reveals DB schema or code path | Generic error responses in production; detailed errors in logs only |
| Timing attack on password check | Attacker infers valid usernames from response time | Constant-time comparison; always run bcrypt even for nonexistent users |
| Logs contain passwords | Accidental `console.log(req.body)` | Never log request bodies containing auth fields |
| Token in URL | Reset token visible in browser history/logs | Use POST with token in body; not in GET query param |

#### D — Denial of Service

| Threat | Description | Mitigation |
|---|---|---|
| Login endpoint flood | Attacker hammers login with invalid credentials | Rate limit per IP and per account; exponential backoff |
| bcrypt DoS | Long password input causes expensive bcrypt | Limit password input to 72 characters (bcrypt max) |
| Account lockout abuse | Attacker locks legitimate users out | Implement CAPTCHA after N failures; alert user via email; temporary lockout only |

#### E — Elevation of Privilege

| Threat | Description | Mitigation |
|---|---|---|
| Role bypass | Regular user accesses admin endpoints | Server-side role check on every protected endpoint; deny by default |
| IDOR (Insecure Direct Object Reference) | User modifies `userId` param to access other accounts | Scope all queries to `req.user.id`; never trust user-supplied IDs |
| Privilege escalation via metadata | User updates `role` field via profile update | Allowlist updatable fields; `role` is never user-updatable |

---

## STRIDE Applied: Example — File Upload Feature

#### S — Spoofing
- Attacker uploads file claiming to be from another user
- **Mitigation:** Store uploaded files with server-generated names including `userId`; never trust client-provided filenames as ownership proof

#### T — Tampering
- Attacker uploads a PHP/JS file disguised as an image
- **Mitigation:** Validate MIME type server-side (not just file extension); check magic bytes; use isolated storage bucket not served with execution permissions

#### I — Information Disclosure
- Uploaded files are publicly readable (should be private)
- **Mitigation:** Use private storage buckets; generate signed, expiring URLs for authorized access

#### D — Denial of Service
- Attacker uploads 10GB files repeatedly
- **Mitigation:** File size limits (server + CDN); upload rate limiting per user; virus/malware scanning

#### E — Elevation of Privilege
- Server executes uploaded file (stored script runs as the server process)
- **Mitigation:** Store uploads outside the web root; never execute uploaded files; sanitize filenames; content-type validation

---

## Threat Model Report Template

```markdown
# Threat Model: [System/Feature Name]

**Date:** YYYY-MM-DD  
**Scope:** [What is being modeled]  
**Author:** [Name]  

## Assets
- [Asset 1] — [why it needs protection]
- [Asset 2] — ...

## Trust Boundaries
- [Boundary 1]: [description]

## Data Flow Summary
[DFD description or diagram]

## Threats Identified

| ID | Category | Component | Threat | Risk | Status | Mitigation |
|----|----------|-----------|--------|------|--------|------------|
| T1 | Spoofing | Login API | Credential stuffing | High | Mitigated | Rate limit + MFA |
| T2 | Tampering | File Upload | Malicious file upload | High | Pending | MIME type + magic byte validation |
| ... | | | | | | |

## Open Risks
- [Any threat not yet mitigated, with owner and target date]
```

---

## Threat Modeling Checklist
- [ ] Scope defined: system, assets, users, trust boundaries
- [ ] Data flow diagram (DFD) created
- [ ] All six STRIDE categories applied to each component and data flow
- [ ] Each threat rated by likelihood and impact
- [ ] Mitigation identified for every High and Medium risk
- [ ] Owner assigned for each pending mitigation
- [ ] Threat model reviewed by at least one other person (author bias)
- [ ] Threats revisited when significant features are added
