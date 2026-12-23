---
name: security-best-practices
description: Apply OWASP Top 10 mitigations, input validation, authentication, authorization, and secrets management to web applications.
metadata:
  author: OWASP / Security Community
  version: "1.0.0"
---

# Security Best Practices

## When to Use
Activate this skill when:
- Writing or reviewing authentication/authorization code
- Building API endpoints that accept user input
- Handling sensitive data (passwords, PII, tokens, secrets)
- Setting up environment configuration and secrets management
- Reviewing code for OWASP Top 10 vulnerabilities
- Implementing session management or JWT handling

---

## OWASP Top 10 (2021) Quick Reference

| Rank | Vulnerability | Key Mitigation |
|---|---|---|
| A01 | Broken Access Control | Enforce authz on every request; deny by default |
| A02 | Cryptographic Failures | Use TLS everywhere; encrypt sensitive data at rest |
| A03 | Injection (SQL, NoSQL, Command) | Parameterized queries; never interpolate user input |
| A04 | Insecure Design | Threat model early; design with least privilege |
| A05 | Security Misconfiguration | Minimal permissions; remove defaults; patch regularly |
| A06 | Vulnerable Components | Pin dependencies; audit with `npm audit` / Snyk |
| A07 | Auth & Session Failures | Secure sessions; MFA; proper credential storage |
| A08 | Software & Data Integrity | Sign artifacts; verify integrity of dependencies |
| A09 | Logging & Monitoring Failures | Log security events; alert on anomalies |
| A10 | SSRF | Validate and allowlist outbound request destinations |

---

## A01: Access Control

### Principles
- **Deny by default** — if there's no explicit permission grant, deny access
- **Enforce server-side** — never rely on client-side permission checks alone
- **Least privilege** — grant minimum access needed for each role/operation

### Code Patterns
```ts
// BAD: access control in the client only
if (user.role === 'admin') {
  return <AdminPanel />
}

// GOOD: enforce on the API route too
// app/api/admin/route.ts
export async function GET(request: Request) {
  const { user } = await getAuthSession(request)
  if (!user || user.role !== 'admin') {
    return new Response("Forbidden", { status: 403 })
  }
  // ... admin logic
}
```

```ts
// BAD: user can modify any record by passing any ID
app.put('/posts/:id', async (req, res) => {
  await db.post.update({ where: { id: req.params.id }, data: req.body })
})

// GOOD: scope to authenticated user
app.put('/posts/:id', authenticate, async (req, res) => {
  const post = await db.post.findFirst({
    where: { id: req.params.id, authorId: req.user.id }  // scoped to user
  })
  if (!post) return res.status(404).json({ error: "Not found" })
  await db.post.update({ where: { id: post.id }, data: req.body })
})
```

---

## A02: Cryptographic Failures

### Passwords
```ts
// NEVER store passwords in plaintext or with MD5/SHA1
// ALWAYS use bcrypt, argon2, or scrypt
import bcrypt from 'bcrypt'

const SALT_ROUNDS = 12  // minimum 10; 12 is the recommended default
const hash = await bcrypt.hash(plainTextPassword, SALT_ROUNDS)
const isValid = await bcrypt.compare(inputPassword, storedHash)
```

### Secrets in Transit
- Enforce HTTPS everywhere — HTTP Strict Transport Security (HSTS):
  ```
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  ```
- Never send secrets in URL query parameters (they appear in logs and browser history)
- Use `Authorization: Bearer <token>` header, not `?token=` query param

### Sensitive Data at Rest
- Encrypt PII and financial data at the application or database level if the data store doesn't do it automatically
- Use AES-256-GCM for symmetric encryption; never use AES-ECB

---

## A03: Injection

### SQL Injection — Use Parameterized Queries Always
```ts
// NEVER: SQL interpolation
const query = `SELECT * FROM users WHERE email = '${email}'`

// ALWAYS: parameterized
const user = await db.query('SELECT * FROM users WHERE email = $1', [email])

// ORM (Prisma/Drizzle) — parameterized automatically
const user = await prisma.user.findFirst({ where: { email } })
```

### NoSQL Injection (MongoDB)
```ts
// BAD: user input directly as a query operator
const { username, password } = req.body
await db.users.findOne({ username, password })
// If password = { $gt: "" }, this bypasses auth!

// GOOD: validate types first
if (typeof username !== 'string' || typeof password !== 'string') {
  return res.status(400).json({ error: "Invalid input" })
}
```

### Command Injection
```ts
// NEVER: shell interpolation with user input
import { exec } from 'child_process'
exec(`convert ${userFilename} output.png`)  // path traversal + injection

// GOOD: use safe APIs and validate/sanitize filenames
import { execFile } from 'child_process'
const safeFilename = path.basename(userFilename)  // strip path traversal
execFile('convert', [safeFilename, 'output.png'])
```

### XSS Prevention
```ts
// In React: JSX escapes by default — never use dangerouslySetInnerHTML with user content
// BAD:
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// GOOD: sanitize if HTML is required
import DOMPurify from 'dompurify'
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userContent) }} />
```

---

## A07: Authentication & Session Management

### JWT Best Practices
```ts
// Sign with strong secret (HS256) or asymmetric key (RS256/ES256)
// NEVER use 'none' algorithm
import jwt from 'jsonwebtoken'

const token = jwt.sign(
  { userId: user.id, role: user.role },
  process.env.JWT_SECRET!,
  { expiresIn: '15m', algorithm: 'HS256' }
)

// Always verify on every protected request
const payload = jwt.verify(token, process.env.JWT_SECRET!, { algorithms: ['HS256'] })
```

### Session Cookie Security
```ts
res.cookie('session', token, {
  httpOnly: true,    // prevents JavaScript access (XSS protection)
  secure: true,      // HTTPS only
  sameSite: 'strict', // CSRF protection
  maxAge: 15 * 60 * 1000  // 15 minutes
})
```

### Password Reset Flow
- Generate a cryptographically random token: `crypto.randomBytes(32).toString('hex')`
- Store the **hash** of the token (not the raw token) in the database
- Expire tokens after 15–60 minutes
- Invalidate the token after first use
- Never put the reset token in a URL that gets logged (use POST with the token in the body)

### Rate Limiting
```ts
// Apply rate limiting to auth endpoints
import rateLimit from 'express-rate-limit'

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 5,  // 5 attempts per window
  message: 'Too many login attempts, please try again later'
})

app.post('/auth/login', authLimiter, loginHandler)
app.post('/auth/reset-password', authLimiter, resetHandler)
```

---

## Secrets Management

### Environment Variables
```bash
# .env.local (never commit to git)
DATABASE_URL=postgresql://...
JWT_SECRET=use-a-long-random-string-at-least-32-chars
API_KEY=...

# .gitignore — always include:
.env
.env.local
.env.*.local
```

### Generating Secure Secrets
```bash
# Generate a 32-byte random secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# or
openssl rand -hex 32
```

### Secret Rotation Pattern
- Secrets should be rotatable without downtime
- Support multiple valid signing keys during rotation window
- Automate rotation with secrets managers (AWS Secrets Manager, Vault, Doppler)

### Anti-Patterns to Never Do
```ts
// NEVER hardcode secrets
const jwtSecret = "my-secret-key"

// NEVER commit .env files
// NEVER log sensitive values
console.log("User authenticated:", { password: req.body.password })

// NEVER expose service role keys client-side
// NEVER use short, guessable secrets
```

---

## Security Headers
```ts
// Apply via middleware (Next.js example in next.config.ts)
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self'" },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
]
```

---

## Security Checklist
- [ ] All endpoints verify authentication server-side before returning data
- [ ] Authorization is scoped to the authenticated user (can't access other users' data)
- [ ] All user input is validated and typed before use
- [ ] SQL/NoSQL queries use parameterized statements — never string interpolation
- [ ] Passwords hashed with bcrypt/argon2 (cost factor ≥ 10)
- [ ] JWTs use HS256 or RS256, never `none`; have short expiry (≤ 15 min for access tokens)
- [ ] Session cookies: `httpOnly`, `secure`, `sameSite: strict`
- [ ] Auth endpoints rate-limited
- [ ] No secrets in source code or committed `.env` files
- [ ] Security headers configured (CSP, HSTS, X-Frame-Options, etc.)
- [ ] Dependencies audited (`npm audit`) — no known critical vulnerabilities
- [ ] Error responses don't leak stack traces or internal details to the client
- [ ] Logging captures security events but never logs passwords, tokens, or PII
