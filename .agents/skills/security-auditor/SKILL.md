---
name: security-auditor
description: Perform a comprehensive security audit — static analysis, dependency scanning, vulnerability identification, and structured reporting.
metadata:
  author: Security Community / OWASP
  version: "1.0.0"
---

# Security Auditor

## When to Use
Activate this skill when:
- Running a security audit on a codebase, service, or repository
- Reviewing code or infrastructure for vulnerabilities before a release
- Setting up automated security scanning in CI/CD
- Producing a security audit report for a team or stakeholder
- Performing a dependency vulnerability scan
- Asked to "audit security", "find vulnerabilities", or "security review"

---

## Audit Methodology

A comprehensive security audit covers three layers:
1. **Static Analysis** — scan code for known vulnerability patterns
2. **Dependency Scanning** — identify vulnerable third-party packages
3. **Manual Review** — human analysis of high-risk code paths

Work through each layer systematically and document findings in a structured report.

---

## Layer 1: Static Analysis

### Automated Scanners

**JavaScript / TypeScript**
```bash
# ESLint Security Plugin
npm install --save-dev eslint-plugin-security eslint-plugin-no-unsanitized
# Add to .eslintrc:
# { "plugins": ["security"], "extends": ["plugin:security/recommended"] }

# Semgrep (most powerful, language-agnostic)
# Install: https://semgrep.dev/docs/getting-started/
semgrep --config=auto --severity=ERROR .

# npm audit
npm audit --audit-level=moderate
```

**Python**
```bash
pip install bandit safety
bandit -r . -ll  # low severity and above
safety check --full-report
```

**All Languages — Trivy (containers + code)**
```bash
trivy fs --severity HIGH,CRITICAL .
trivy image your-docker-image:latest
```

### What to Look For Manually

#### Authentication & Authorization
```ts
// Search for these patterns:
// 1. Missing auth checks on routes
grep -r "router\.(get|post|put|delete|patch)" src/ | grep -v "authenticate\|requireAuth\|isLoggedIn"

// 2. User-supplied IDs without ownership check
// Look for: findById(req.params.id) or findById(req.body.userId)
// Without: where: { id, ownerId: req.user.id }

// 3. JWT algorithm not enforced
// Look for: jwt.verify(token, secret) without { algorithms: ['HS256'] }
```

#### Injection Vulnerabilities
```bash
# SQL injection patterns
grep -rn "query\|exec\|raw" src/ | grep "\`\|+" | grep -i "select\|insert\|update\|delete"

# Command injection
grep -rn "exec\|spawn\|execSync" src/ | grep "req\.\|user\.\|body\."

# XSS
grep -rn "dangerouslySetInnerHTML\|innerHTML\|document.write" src/
grep -rn "eval(" src/
```

#### Secrets in Code
```bash
# Hardcoded secrets
grep -rn "password\s*=\s*['\"]" src/
grep -rn "secret\s*=\s*['\"]" src/
grep -rn "api_key\s*=\s*['\"]" src/
grep -rn "Bearer " src/  # hardcoded tokens

# .env files committed
git log --all --full-history -- "**/.env"
git log --all --full-history -- "**/*.pem"
```

#### Cryptography
```bash
# Weak crypto
grep -rn "md5\|sha1\|DES\|RC4" src/
grep -rn "Math.random()" src/  # not cryptographically random
grep -rn "createHash\|createCipher" src/  # check algorithm used
```

---

## Layer 2: Dependency Scanning

### Node.js
```bash
# Built-in audit
npm audit --json > audit-report.json

# Check for critical/high vulns
npm audit --audit-level=high

# Interactive fix
npm audit fix

# Deep scan with Snyk
npx snyk test
npx snyk monitor  # continuous monitoring
```

### Python
```bash
safety check -r requirements.txt --full-report
pip-audit
```

### Docker / Container
```bash
trivy image --severity CRITICAL,HIGH your-image:tag
```

### GitHub Dependabot
Enable in `.github/dependabot.yml`:
```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
```

---

## Layer 3: Manual Review Checklist

### Authentication
- [ ] Passwords hashed with bcrypt/argon2 (cost ≥ 10)
- [ ] No plaintext password storage, logging, or transmission
- [ ] Auth tokens signed and verified on every request
- [ ] Session cookies: `httpOnly`, `secure`, `sameSite`
- [ ] Rate limiting on login, registration, and password reset endpoints
- [ ] Account enumeration is prevented (same error for wrong email/password)
- [ ] Password reset tokens are cryptographically random, single-use, and expire

### Authorization
- [ ] Every endpoint checks authentication before returning data
- [ ] All data queries are scoped to the authenticated user (no IDOR)
- [ ] Admin/privileged endpoints have role checks
- [ ] Mass assignment is prevented (request body fields are allowlisted)
- [ ] Server-side authz — never trust client-side role/permission state

### Input Validation
- [ ] All user inputs are validated and typed (Zod, Joi, Yup)
- [ ] SQL queries use parameterized statements
- [ ] NoSQL queries validate type before use (never `{ $where: userInput }`)
- [ ] File uploads validate MIME type server-side + magic bytes
- [ ] File size limits enforced
- [ ] Uploaded files stored outside the web root; not executable

### Data Handling
- [ ] Sensitive data (SSN, DOB, payment info) encrypted at rest
- [ ] API responses don't return more fields than the client needs
- [ ] Error responses don't expose stack traces or internal paths
- [ ] Logs do not contain passwords, tokens, or PII

### Transport Security
- [ ] HTTPS everywhere; HTTP redirects to HTTPS
- [ ] HSTS header set
- [ ] Security headers configured (CSP, X-Frame-Options, X-Content-Type-Options)
- [ ] CORS is restricted to known origins (not `*` for authenticated endpoints)

### Secrets Management
- [ ] No secrets in source code
- [ ] `.env` files in `.gitignore`
- [ ] Git history checked for accidentally committed secrets
- [ ] Secrets rotatable without downtime

### Dependencies
- [ ] `npm audit` shows no critical or high vulnerabilities
- [ ] Dependencies up to date (patch versions current)
- [ ] No abandoned packages (last release > 2 years, no security support)
- [ ] `package-lock.json` or `yarn.lock` committed

---

## Vulnerability Severity Framework

| Severity | Definition | SLA (fix by) |
|---|---|---|
| **Critical** | Direct data breach or RCE possible | Immediately / hotfix within 24h |
| **High** | Significant data exposure or auth bypass | Within 1 week |
| **Medium** | Limited exposure, requires specific conditions | Within 1 month |
| **Low** | Minimal risk, defense-in-depth improvement | Next sprint |
| **Informational** | Best practice improvement, no direct risk | Backlog |

---

## Security Audit Report Template

```markdown
# Security Audit Report
**Date:** YYYY-MM-DD
**Scope:** [Repository / Service / Feature]
**Auditor:** [Name]
**Method:** Static Analysis + Dependency Scan + Manual Review

## Executive Summary
[2–3 sentences: overall security posture, number of findings by severity, most critical issues]

## Critical Findings

### [CRIT-001] [Vulnerability Name]
- **Severity:** Critical
- **CWE:** CWE-89 (SQL Injection)
- **Location:** `src/api/users.ts:47`
- **Description:** User input from `req.query.email` is interpolated directly into a SQL query...
- **Proof of Concept:**
  ```bash
  curl "https://api.example.com/users?email=admin'--"
  ```
- **Impact:** Full database read access for any unauthenticated user
- **Mitigation:** Use parameterized queries via the ORM:
  ```ts
  const user = await db.user.findFirst({ where: { email } })
  ```
- **Status:** Open / In Progress / Resolved

## High Findings
[Same structure]

## Medium Findings
[Same structure]

## Dependency Vulnerabilities

| Package | Version | CVE | Severity | Fix |
|---------|---------|-----|----------|-----|
| lodash | 4.17.15 | CVE-2021-23337 | High | Upgrade to 4.17.21 |

## Findings Summary

| ID | Title | Severity | Status |
|----|-------|----------|--------|
| CRIT-001 | SQL Injection in /api/users | Critical | Open |
| HIGH-001 | Missing rate limit on login | High | In Progress |

## Recommendations
1. [Priority action 1]
2. [Priority action 2]
```

---

## CI/CD Security Integration

### GitHub Actions — Security Scanning
```yaml
# .github/workflows/security.yml
name: Security Scan
on: [push, pull_request]
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm audit --audit-level=high
      - name: Semgrep
        uses: semgrep/semgrep-action@v1
        with:
          config: auto
      - name: Trivy
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          severity: 'CRITICAL,HIGH'
          exit-code: '1'
```

---

## Audit Completion Checklist
- [ ] Static analysis scanner run; all findings documented
- [ ] Dependency scan complete; all critical/high CVEs identified
- [ ] Manual review checklist completed
- [ ] All findings rated by severity (Critical/High/Medium/Low/Info)
- [ ] Findings documented with location, description, PoC, and mitigation
- [ ] Report reviewed by at least one other person
- [ ] Critical and High findings have assigned owners and remediation dates
- [ ] CI/CD security scanning configured for ongoing detection
