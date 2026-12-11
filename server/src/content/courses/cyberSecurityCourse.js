/**
 * Complete hand-written Cyber Security Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with verified Python 3 cryptography/security code + exact outputs,
 * comparison tables, diagrams, hints & hidden solutions, and gate test questions.
 */

export const CYBER_SECURITY_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'CIA Triad, threat modeling, authentication, hashing, salting, and symmetric vs asymmetric cryptography.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'CIA Triad, Threat Modeling & Password Security',
        topic: 'Security Fundamentals & CIA Triad',
        summary: 'Apply Confidentiality, Integrity, Availability, Least Privilege, PBKDF2/bcrypt salting, and brute-force defenses.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Cybersecurity Fundamentals: CIA Triad Explained',
            channel: 'IBM Technology',
            url: 'https://www.youtube.com/watch?v=inWWhr5tnEA',
            duration: '11 min'
          }
        ],
        notesMarkdown: `# CIA Triad, Threat Modeling & Password Security

## 1. CIA Triad, Defense in Depth & Salted Key Derivation

### Definition
The **CIA Triad**—**Confidentiality** (only authorized readers), **Integrity** (no unauthorized tampering), and **Availability** (reliable uptime)—is the core framework for designing and auditing secure software systems.

### Detailed Theory: What, Why & How It Works

| Principle | Threat Example | Engineering Control |
| --- | --- | --- |
| **Confidentiality** | Stolen DB dump leaks resumes/passwords | TLS 1.3 in transit, AES-256-GCM at rest, RBAC |
| **Integrity** | Attacker modifies a test score or JWT role | HMAC/digital signatures, parameterized SQL, audit logs |
| **Availability** | DDoS or credential-stuffing flood | Rate limiting, WAF, multi-AZ redundancy, backups |

- **Password Storage Best Practice:** Never encrypt or plain-hash passwords with MD5/SHA-1. Use a slow, salted Key Derivation Function (**Argon2id**, **bcrypt**, or **PBKDF2-HMAC-SHA256** with high iterations) and compare digests in constant time (\`hmac.compare_digest\`).

### Real-Life Example
A **bank vault** uses Defense in Depth: perimeter guard (WAF/rate limit) -> ID check (Authentication + OTP) -> safety deposit box key (Encryption at rest) -> tamper-evident ledger (Integrity audit log).

### Syntax
\`\`\`python
import hashlib, hmac
dk = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 100_000)
valid = hmac.compare_digest(dk, stored_dk)
\`\`\`

### Sample Program & Output
\`\`\`python
import hashlib
import hmac

def derive_hash(password, salt, iterations=100_000):
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)

salt_a = b"unique-salt-user-a"
salt_b = b"unique-salt-user-b"

hash_a = derive_hash("SkillnaviX@2026", salt_a)
hash_b = derive_hash("SkillnaviX@2026", salt_b)

print("Same password, different salts match?:", hash_a == hash_b)
print("Correct login verifies?:", hmac.compare_digest(hash_a, derive_hash("SkillnaviX@2026", salt_a)))
print("Wrong password verifies?:", hmac.compare_digest(hash_a, derive_hash("WrongPass@1", salt_a)))
\`\`\`

**Output:**
\`\`\`output
Same password, different salts match?: False
Correct login verifies?: True
Wrong password verifies?: False
\`\`\`

### Line-by-Line Explanation
- **Lines 4–5:** Derives a 256-bit key using 100,000 PBKDF2-HMAC-SHA256 iterations.
- **Lines 10–15:** Proves two users with the exact same password get completely different hashes due to unique salts, and verifies logins safely via constant-time \`hmac.compare_digest\`.

### Key Points to Remember
- **Principle of Least Privilege:** Every user, API token, and database account should hold only the minimum permissions required for its job.
- Combine **password complexity + rate limiting + temporary lockout + MFA/OTP** for strong login security.

### Common Mistakes
- **Reusing a single global static salt for all users:** Allows attackers to tell instantly when two users share the same password.
- **Storing passwords encrypted with a reversible key:** If the server is breached, every user's plaintext password can be decrypted; always **hash** passwords one-way.

### Interview Questions & Answers
- **Q1: What is the difference between Encoding, Encryption, and Hashing?**
  **Answer:** **Encoding** (Base64) is reversible data formatting with no secret; **Encryption** (AES) is reversible *only* with a secret key (confidentiality); **Hashing** (SHA-256/bcrypt) is one-way fingerprinting (integrity/passwords).
- **Q2: Why use \`hmac.compare_digest\` instead of \`==\` for comparing secrets or hashes?**
  **Answer:** Normal \`==\` returns early on the first mismatched byte, leaking timing clues an attacker can exploit over repeated requests.

### Practice Problems

**Problem 1:** Write a password strength checker ensuring length >= 8, an uppercase letter, a digit, and a symbol, testing \`"weakpass"\` and \`"Navix@2026"\`.

<details>
<summary>Show Hint</summary>
Check \`len(p) >= 8\`, \`any(c.isupper())\`, \`any(c.isdigit())\`, and \`any(not c.isalnum())\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
def is_strong(p):
    return (
        len(p) >= 8
        and any(c.isupper() for c in p)
        and any(c.isdigit() for c in p)
        and any(not c.isalnum() for c in p)
    )

print("weakpass:", is_strong("weakpass"))
print("Navix@2026:", is_strong("Navix@2026"))
\`\`\`

**Output:**
\`\`\`output
weakpass: False
Navix@2026: True
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which CIA Triad pillar is violated if an attacker silently alters a student exam score in transit?',
            options: ['Confidentiality', 'Integrity', 'Availability', 'Scalability'],
            correctOptionIndex: 1,
            explanation: 'Integrity guarantees data has not been tampered with without authorization.'
          },
          {
            prompt: 'Why is Base64 NOT a form of encryption?',
            options: ['It uses a 256-bit key', 'It is plain reversible encoding requiring no secret key', 'It is one-way hashing', 'It only works on numbers'],
            correctOptionIndex: 1,
            explanation: 'Anyone can decode Base64 instantly; it provides zero confidentiality.'
          },
          {
            prompt: 'What is the purpose of giving every user a unique random salt before hashing their password?',
            options: ['Makes hashing faster', 'Ensures identical passwords hash differently and defeats rainbow tables', 'Enables password decryption', 'Shortens passwords'],
            correctOptionIndex: 1,
            explanation: 'Per-user salts stop attackers from precomputing hash lookup tables.'
          },
          {
            prompt: 'What does the Principle of Least Privilege state?',
            options: ['Give every user admin rights', 'Grant each identity only the minimum permissions necessary for its task', 'Share one root password', 'Disable logging'],
            correctOptionIndex: 1,
            explanation: 'Minimizing privileges limits blast radius if an account or service is compromised.'
          },
          {
            prompt: 'Why compare cryptographic MACs/hashes with constant-time comparison (hmac.compare_digest)?',
            options: ['Prevents timing side-channel leaks', 'Saves disk space', 'Encrypts the network', 'Speeds up SQL'],
            correctOptionIndex: 0,
            explanation: 'Constant-time comparison takes the same time regardless of where bytes differ.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Cryptography: Symmetric, Asymmetric, HMAC & TLS',
        topic: 'Applied Cryptography & TLS',
        summary: 'Understand AES-GCM authenticated encryption, RSA/ECDH key exchange, digital signatures, and the TLS 1.3 handshake.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'How HTTPS & TLS Handshake Work',
            channel: 'ByteByteGo',
            url: 'https://www.youtube.com/watch?v=j9QmMEWmcfo',
            duration: '9 min'
          }
        ],
        notesMarkdown: `# Cryptography: Symmetric, Asymmetric, HMAC & TLS

## 1. Hybrid Encryption, Digital Signatures & TLS 1.3

### Definition
**Symmetric cryptography** (AES-256-GCM) uses one shared key for fast bulk encryption, **asymmetric cryptography** (RSA/ECDSA/ECDH) uses a public/private key pair for key exchange and signatures, and **TLS (HTTPS)** combines both to secure web traffic.

### Detailed Theory: What, Why & How It Works

| Type | Keys | Speed | Primary Role in HTTPS (TLS 1.3) |
| --- | --- | --- | --- |
| **Asymmetric (ECDH / RSA)** | Public + Private | Slower | Server certificate verification & session key agreement |
| **Symmetric (AES-256-GCM)** | Single shared session key | Very Fast (hardware AES-NI) | Encrypts & authenticates all HTTP payload bytes |
| **Hash / HMAC (SHA-256)** | Keyless / Shared key | Very Fast | Integrity verification & key derivation (HKDF) |

- **Why Authenticated Encryption (AEAD like AES-GCM)?** Plain encryption (like AES-CBC without MAC) lets attackers flip ciphertext bits undetected. **AES-GCM** outputs ciphertext + an **authentication tag** so any single flipped bit is rejected immediately!

### Real-Life Example
HTTPS works like mailing an **open padlock** (public key) so anyone can lock a tiny box holding a shared safe combination (symmetric session key)—once both sides have that combination, they send heavy packages rapidly inside the fast symmetric safe.

### Syntax
\`\`\`python
import hmac, hashlib
mac = hmac.new(secret_key, message_bytes, hashlib.sha256).hexdigest()
\`\`\`

### Sample Program & Output
\`\`\`python
import hashlib
import hmac

# Demonstrate HMAC message authentication + Diffie-Hellman shared secret math
secret = b"session-key-256"
payload = b'{"studentId":42,"score":91}'
tag = hmac.new(secret, payload, hashlib.sha256).hexdigest()

tampered = b'{"studentId":42,"score":99}'
tampered_tag = hmac.new(secret, tampered, hashlib.sha256).hexdigest()

# Toy Diffie-Hellman key exchange (real TLS uses 256-bit ECDH curves)
p, g = 23, 5
a_priv, b_priv = 6, 15
A_pub, B_pub = pow(g, a_priv, p), pow(g, b_priv, p)
shared_alice = pow(B_pub, a_priv, p)
shared_bob = pow(A_pub, b_priv, p)

print("HMAC valid on intact payload:", hmac.compare_digest(tag, hmac.new(secret, payload, hashlib.sha256).hexdigest()))
print("HMAC valid on tampered payload:", hmac.compare_digest(tag, tampered_tag))
print("DH shared keys match:", shared_alice == shared_bob, "| value:", shared_alice)
\`\`\`

**Output:**
\`\`\`output
HMAC valid on intact payload: True
HMAC valid on tampered payload: False
DH shared keys match: True | value: 2
\`\`\`

### Line-by-Line Explanation
- **Lines 5–10:** Signs a JSON payload with HMAC-SHA256; changing even one digit (\`91 -> 99\`) produces a totally different tag.
- **Lines 13–17:** Illustrates Diffie-Hellman: Alice and Bob exchange only public values \`A_pub, B_pub\` over an eavesdropped channel yet arrive at the identical shared secret \`2\`.

### Key Points to Remember
- **Never invent your own cipher**—use audited primitives (AES-256-GCM, ChaCha20-Poly1305, Ed25519, Argon2id).
- **Never reuse an IV/nonce** with the same AES-GCM key—nonce reuse catastrophically leaks the XOR of plaintexts and breaks authentication!

### Common Mistakes
- **Using AES-ECB mode:** Encrypts identical plaintext blocks to identical ciphertext blocks, leaking visual patterns (the famous "ECB Penguin").
- **Skipping TLS certificate validation (\`verify=False\`):** Opens an immediate Man-in-the-Middle (MITM) attack!

### Interview Questions & Answers
- **Q1: Why does HTTPS use BOTH asymmetric and symmetric encryption instead of only RSA?**
  **Answer:** Asymmetric math is orders of magnitude slower and limited to tiny messages; TLS uses asymmetric crypto once during the handshake to agree on an ephemeral symmetric key, then encrypts all traffic with fast AES-GCM.
- **Q2: What is Perfect Forward Secrecy (PFS)?**
  **Answer:** Using ephemeral per-session ECDHE keys so that even if a server's long-term private key is stolen years later, past recorded traffic cannot be decrypted.

### Practice Problems

**Problem 1:** Compute the SHA-256 hex digest prefix (first 12 chars) of \`"SkillnaviX"\`.

<details>
<summary>Show Hint</summary>
Use \`hashlib.sha256(b"SkillnaviX").hexdigest()[:12]\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import hashlib
print("SHA-256 prefix:", hashlib.sha256(b"SkillnaviX").hexdigest()[:12])
\`\`\`

**Output:**
\`\`\`output
SHA-256 prefix: a2fe54f619d9
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why is AES-256-GCM preferred over AES-256-ECB for encrypting sensitive files?',
            options: ['ECB leaks repeating plaintext block patterns and provides no integrity tag, whereas GCM provides authenticated encryption', 'GCM uses no key', 'ECB is too slow', 'GCM compresses images'],
            correctOptionIndex: 0,
            explanation: 'AES-GCM provides both confidentiality and tamper-detection (AEAD) with unique random IVs.'
          },
          {
            prompt: 'What does Perfect Forward Secrecy (PFS) guarantee in TLS 1.3?',
            options: ['Zero latency', 'Compromising the long-term server private key cannot decrypt previously recorded sessions', 'Passwords never expire', 'No certificates needed'],
            correctOptionIndex: 1,
            explanation: 'Ephemeral ECDHE session keys are discarded after each connection.'
          },
          {
            prompt: 'Why must an IV/nonce NEVER be reused under the same AES-GCM key?',
            options: ['Slows CPU', 'Catastrophically compromises both confidentiality and authentication tag security', 'Changes key size', 'Causes UTF-8 errors'],
            correctOptionIndex: 1,
            explanation: 'Generate a fresh cryptographically random 96-bit nonce for every AES-GCM encryption.'
          },
          {
            prompt: 'Which mechanism verifies that a server actually owns the domain name during an HTTPS handshake?',
            options: ['Cookies', 'X.509 Digital Certificate signed by a trusted Certificate Authority (CA)', 'HTML meta tags', 'User-Agent header'],
            correctOptionIndex: 1,
            explanation: 'Browsers validate the CA certificate chain and hostname match.'
          },
          {
            prompt: 'What does an HMAC verify?',
            options: ['Both message integrity and authenticity using a shared secret key', 'Only file compression', 'Only DNS routing', 'Browser screen width'],
            correctOptionIndex: 0,
            explanation: 'HMAC combines a cryptographic hash with a secret key so attackers cannot forge valid tags.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'OWASP Top 10 web vulnerabilities (SQLi, XSS, CSRF, SSRF, IDOR) and secure network defense.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'OWASP Top 10: SQLi, XSS, CSRF & IDOR Defenses',
        topic: 'OWASP Web Security',
        summary: 'Identify and eliminate Broken Access Control (IDOR), SQL Injection, XSS, CSRF, and SSRF in real apps.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'OWASP Top 10 Vulnerabilities Explained',
            channel: 'Fireship / NetworkChuck',
            url: 'https://www.youtube.com/watch?v=rWHvp7rUka8',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# OWASP Top 10: SQLi, XSS, CSRF & IDOR Defenses

## 1. Preventing Injection, XSS & Broken Access Control

### Definition
The **OWASP Top 10** catalogs the most critical web application security risks—led by **Broken Access Control (IDOR)**, **Injection (SQLi)**, **XSS**, **CSRF**, and **SSRF**—along with concrete server-side defenses.

### Detailed Theory: What, Why & How It Works

| Vulnerability | Attack Example | Primary Fix |
| --- | --- | --- |
| **IDOR (Broken Access Control)** | Changing \`/api/resume/42\` to \`/api/resume/43\` reads another student's file | Always verify \`WHERE id = $1 AND user_id = $2\` on the server! |
| **SQL Injection** | Submitting \`' OR '1'='1\` into login query | Parameterized queries (\`$1, $2\`) only |
| **XSS (Cross-Site Scripting)** | Injecting \`<script>steal()</script>\` into a comment | Contextual HTML escaping (React default) + strict CSP |
| **CSRF** | Malicious site triggers forged cookie-authenticated POST | \`SameSite=Lax/Strict\` cookies or Bearer header + CSRF token |
| **SSRF** | App fetches attacker-supplied URL \`http://169.254.169.254/\` | Strict domain allowlist & block private/link-local IPs |

### Real-Life Example
**IDOR** is like a hotel giving you Room 204's keycard—if the lock only checks "is this a valid hotel guest?" instead of "does this keycard belong to Room 204?", anyone can open every room!

### Syntax
\`\`\`python
import html
safe_text = html.escape(untrusted_input, quote=True)
\`\`\`

### Sample Program & Output
\`\`\`python
import html
import ipaddress
from urllib.parse import urlparse

def sanitize_html(raw):
    return html.escape(raw, quote=True)

def is_safe_outbound_url(url, allowed_hosts):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in allowed_hosts:
        return False
    try:
        ip = ipaddress.ip_address(parsed.hostname)
        if ip.is_private or ip.is_loopback or ip.is_link_local:
            return False
    except ValueError:
        pass
    return True

print("Escaped XSS:", sanitize_html('<script>alert("xss")</script>'))
print("Metadata SSRF blocked:", is_safe_outbound_url("http://169.254.169.254/latest", {"api.adzuna.com"}))
print("Official API allowed:", is_safe_outbound_url("https://api.adzuna.com/v1/jobs", {"api.adzuna.com"}))
\`\`\`

**Output:**
\`\`\`output
Escaped XSS: &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;
Metadata SSRF blocked: False
Official API allowed: True
\`\`\`

### Line-by-Line Explanation
- **Lines 5–6:** Escapes \`<\`, \`>\`, \`"\`, and \`'\` so injected scripts render harmlessly as plain text.
- **Lines 8–18:** Prevents **SSRF** by enforcing \`https\`, an explicit hostname allowlist, and blocking loopback/private/cloud-metadata IPs.

### Key Points to Remember
- **Broken Access Control** is #1 on OWASP Top 10: every endpoint taking an \`id\` must verify ownership (\`req.user.id\`) or role (\`mentor\` assigned to that student!).
- Never pass untrusted user HTML into React's \`dangerouslySetInnerHTML\`.

### Common Mistakes
- **Trying to stop SQLi with a blacklist like removing the word \`SELECT\`:** Attackers trivially bypass blacklists; always use parameterized queries.
- **Using \`http://\` or allowing arbitrary redirect/webhook URLs:** Enables SSRF against internal cloud metadata services.

### Interview Questions & Answers
- **Q1: What is an IDOR vulnerability and how do you fix it?**
  **Answer:** Insecure Direct Object Reference occurs when an app trusts a client-supplied record ID without checking whether the authenticated user owns or is authorized for that record. Fix by scoping every query to \`req.user.id\` / server-side role assignments.
- **Q2: How does \`HttpOnly; Secure; SameSite=Strict\` protect session cookies?**
  **Answer:** \`HttpOnly\` blocks JavaScript (\`document.cookie\`) from reading the cookie during XSS; \`Secure\` restricts it to HTTPS; \`SameSite=Strict\` stops cross-site CSRF requests from attaching the cookie.

### Practice Problems

**Problem 1:** Write an ownership check \`can_view_record(requester_id, owner_id, role)\` returning \`True\` only if \`requester_id == owner_id\` or \`role == "admin"\`.

<details>
<summary>Show Hint</summary>
Return \`requester_id == owner_id or role == "admin"\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
def can_view_record(requester_id, owner_id, role):
    return requester_id == owner_id or role == "admin"

print("Other student:", can_view_record(10, 11, "student"))
print("Owner:", can_view_record(11, 11, "student"))
print("Admin:", can_view_record(1, 11, "admin"))
\`\`\`

**Output:**
\`\`\`output
Other student: False
Owner: True
Admin: True
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'A student changes /api/resumes/5 to /api/resumes/6 and downloads another student resume. What vulnerability is this?',
            options: ['XSS', 'IDOR (Broken Access Control)', 'DNS spoofing', 'Buffer overflow'],
            correctOptionIndex: 1,
            explanation: 'Missing server-side ownership verification on an object ID is IDOR (OWASP #1 Broken Access Control).'
          },
          {
            prompt: 'Which cookie attribute prevents client-side JavaScript from reading a session cookie during an XSS attack?',
            options: ['HttpOnly', 'Path=/', 'Max-Age', 'Domain'],
            correctOptionIndex: 0,
            explanation: 'HttpOnly hides the cookie from document.cookie.'
          },
          {
            prompt: 'What is SSRF (Server-Side Request Forgery)?',
            options: ['Forcing a server to make HTTP requests to unintended internal URLs like cloud metadata endpoints', 'Slow CSS rendering', 'Forging a user password', 'SQL table joins'],
            correctOptionIndex: 0,
            explanation: 'SSRF abuses server-side URL fetchers to reach internal services behind the firewall.'
          },
          {
            prompt: 'Why are SQL keyword blacklists an inadequate defense against SQL Injection?',
            options: ['Case variations, comments, and encodings bypass blacklists; parameterized queries eliminate injection structurally', 'Blacklists delete tables', 'SQL has no keywords', 'Only works in Java'],
            correctOptionIndex: 0,
            explanation: 'Parameterized queries separate SQL code from bound data values completely.'
          },
          {
            prompt: 'Which HTTP response header helps mitigate XSS by restricting which script sources the browser may execute?',
            options: ['Content-Security-Policy (CSP)', 'Accept-Language', 'Content-Length', 'ETag'],
            correctOptionIndex: 0,
            explanation: 'CSP whitelists allowed script/style origins and blocks inline injected scripts.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Network Security, Firewalls & Rate Limiting',
        topic: 'Network Defense & Rate Limiting',
        summary: 'Configure stateless/stateful firewalls, Zero Trust segmentation, and Token Bucket rate limiting against abuse.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Rate Limiting Algorithms Explained (Token Bucket)',
            channel: 'ByteByteGo',
            url: 'https://www.youtube.com/watch?v=FU4WlwfS3G0',
            duration: '8 min'
          }
        ],
        notesMarkdown: `# Network Security, Firewalls & Rate Limiting

## 1. Zero Trust, Firewalls & Token Bucket Rate Limiting

### Definition
**Network defense** enforces **default-deny firewalls** (allow only explicitly needed ports like 443) and **rate limiting** (such as a Token Bucket) to stop brute-force login, OTP spam, and Denial-of-Service floods.

### Detailed Theory: What, Why & How It Works
- **Token Bucket Algorithm:** A bucket holds up to \`capacity\` tokens and refills at \`refill_rate\` tokens/second. Each request consumes 1 token—allowing short legitimate bursts while capping sustained abuse cleanly!
- **Zero Trust Architecture:** Never assume a request is safe just because it came from inside the corporate LAN—verify identity, TLS encryption, and least privilege on **every** service call.

### Real-Life Example
A Token Bucket is like a **metro turnstile with a prepaid pass**: you can tap through quickly in a brief burst up to your stored tokens, after which you must wait for tokens to refill at a steady pace.

### Syntax
\`\`\`python
tokens = min(capacity, tokens + elapsed * refill_rate)
allowed = tokens >= 1
if allowed: tokens -= 1
\`\`\`

### Sample Program & Output
\`\`\`python
class TokenBucket:
    def __init__(self, capacity, refill_per_sec):
        self.capacity = float(capacity)
        self.tokens = float(capacity)
        self.refill = float(refill_per_sec)
        self.last_t = 0.0

    def allow(self, now_sec):
        elapsed = max(0.0, now_sec - self.last_t)
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill)
        self.last_t = now_sec
        if self.tokens >= 1.0:
            self.tokens -= 1.0
            return True
        return False

bucket = TokenBucket(capacity=3, refill_per_sec=1)
results = [bucket.allow(t) for t in [0.0, 0.1, 0.2, 0.3, 1.5]]
print("Request decisions:", results)
\`\`\`

**Output:**
\`\`\`output
Request decisions: [True, True, True, False, True]
\`\`\`

### Line-by-Line Explanation
- **Lines 8–15:** Refills tokens proportionally to elapsed time, caps at \`capacity = 3\`, and allows requests only when \`tokens >= 1\`.
- **Lines 17–19:** Allows the initial burst of 3 requests (\`0.0, 0.1, 0.2\`), rejects the 4th at \`0.3s\`, and allows again at \`1.5s\` after refill.

### Key Points to Remember
- Enforce stricter rate limits on **expensive or sensitive endpoints** (\`/auth/signin\`, \`/auth/otp/request\`, AI chat endpoints) than on general reads.
- Return HTTP \`429 Too Many Requests\` with a \`Retry-After\` header.

### Common Mistakes
- **Rate-limiting only by IP behind a corporate/college NAT:** One abusive student can block the entire college Wi-Fi; combine IP + account/target-number limits!
- **Leaving default ports open (\`22\`, \`5432\`, \`6379\`) to \`0.0.0.0/0\`:** Automated internet scanners probe open DB/SSH ports within minutes.

### Interview Questions & Answers
- **Q1: What is the difference between a Network Firewall (L3/L4) and a WAF (L7)?**
  **Answer:** L3/L4 firewalls filter by IP address, protocol, and port (TCP 443); a Web Application Firewall (L7) inspects HTTP headers, URLs, and bodies to block SQLi, XSS, and bot floods.
- **Q2: Why is Token Bucket often preferred over a naive Fixed Window counter?**
  **Answer:** A fixed 1-minute window allows a 2x burst right across the boundary (e.g., 100 requests at 0:59 + 100 at 1:01); Token Bucket smooths sustained traffic while gracefully allowing small bursts.

### Practice Problems

**Problem 1:** Check whether an incoming connection \`(port, proto)\` passes a default-deny allowlist \`{(443, "tcp"), (80, "tcp")}\` for ports \`443\` and \`5432\`.

<details>
<summary>Show Hint</summary>
Test membership \`(port, proto) in allowlist\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
allowlist = {(443, "tcp"), (80, "tcp")}
for req in [(443, "tcp"), (5432, "tcp")]:
    print(req, "->", "ALLOW" if req in allowlist else "DENY")
\`\`\`

**Output:**
\`\`\`output
(443, 'tcp') -> ALLOW
(5432, 'tcp') -> DENY
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which HTTP status code should a server return when a client exceeds its rate limit?',
            options: ['200', '404', '429 Too Many Requests', '500'],
            correctOptionIndex: 2,
            explanation: '429 signals throttling and is commonly paired with Retry-After.'
          },
          {
            prompt: 'What is the core principle of Zero Trust security?',
            options: ['Trust all traffic inside the internal network', 'Never trust implicitly; authenticate and authorize every request', 'Disable TLS internally', 'Use default passwords'],
            correctOptionIndex: 1,
            explanation: 'Zero Trust assumes the network may be breached and verifies every request.'
          },
          {
            prompt: 'What vulnerability does a Fixed Window rate limiter suffer from around minute boundaries?',
            options: ['Boundary burst allowing up to 2x the intended rate across two adjacent windows', 'Infinite memory usage', 'Blocks all traffic', 'Disables HTTPS'],
            correctOptionIndex: 0,
            explanation: 'Requests clustered at the end of window 1 and start of window 2 can double the rate.'
          },
          {
            prompt: 'At which OSI layer does a Web Application Firewall (WAF) inspect HTTP payloads for SQLi/XSS?',
            options: ['Layer 1 (Physical)', 'Layer 3 (Network)', 'Layer 7 (Application)', 'Layer 2 (Data Link)'],
            correctOptionIndex: 2,
            explanation: 'WAFs operate at Layer 7 to inspect HTTP URLs, headers, cookies, and request bodies.'
          },
          {
            prompt: 'What is a "default-deny" firewall policy?',
            options: ['Allow all ports except port 80', 'Block all traffic by default and explicitly allow only required ports/sources', 'Disable DNS', 'Allow all SSH logins'],
            correctOptionIndex: 1,
            explanation: 'Default-deny ensures new or unexpected services are never exposed accidentally.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Secure SDLC, supply-chain/dependency auditing, incident response, and privacy engineering.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Secure SDLC, Dependency Audits & Secret Scanning',
        topic: 'AppSec & Supply Chain Security',
        summary: 'Shift security left with SAST, dependency vulnerability audits, lockfiles, and automated secret scanning.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Software Supply Chain Security & SBOM Explained',
            channel: 'IBM Technology',
            url: 'https://www.youtube.com/watch?v=1m8Y0R7Z7yU',
            duration: '9 min'
          }
        ],
        notesMarkdown: `# Secure SDLC, Dependency Audits & Secret Scanning

## 1. Shift-Left Security, Lockfiles & Secret Detection

### Definition
**Secure SDLC** embeds automated security gates—**SAST** (static code analysis), **SCA** (dependency CVE audits like \`npm audit\`), **SBOM**, and **secret scanning**—directly into Git and CI before vulnerable code ships.

### Detailed Theory: What, Why & How It Works

| Security Check | When It Runs | What It Catches |
| --- | --- | --- |
| **Secret Scanner** | Pre-commit & CI | Accidentally committed API keys (\`AIza...\`, \`sk-...\`), private keys |
| **SCA (\`npm audit\`)** | CI & weekly schedule | Known CVEs in third-party packages |
| **SAST** | Pull Request CI | SQLi sinks, unsafe \`eval()\`, weak crypto |
| **DAST** | Staging environment | Runtime header misconfigurations, open endpoints |

### Real-Life Example
A pre-commit **secret scanner** acts like an airport X-ray for your Git commits—catching an accidentally pasted API key *before* it ever gets pushed to GitHub history where bots scrape keys within seconds.

### Syntax
\`\`\`python
import re
SECRET_PATTERN = re.compile(r"(AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9]{20,})")
\`\`\`

### Sample Program & Output
\`\`\`python
import re

PATTERNS = {
    "google_api_key": re.compile(r"AIza[0-9A-Za-z_-]{20,}"),
    "private_key_block": re.compile(r"-----BEGIN [A-Z ]+PRIVATE KEY-----"),
}

def scan_lines(lines):
    findings = []
    for line_no, text in enumerate(lines, start=1):
        for name, pat in PATTERNS.items():
            if pat.search(text):
                findings.append((line_no, name))
    return findings

sample_commit = [
    "PORT=4000",
    "GEMINI_API_KEY=AIzaSyDEMO_FAKE_TEST_KEY_1234567890",
    "NODE_ENV=development",
]
print("Secret scan findings:", scan_lines(sample_commit))
\`\`\`

**Output:**
\`\`\`output
Secret scan findings: [(2, 'google_api_key')]
\`\`\`

### Line-by-Line Explanation
- **Lines 3–6:** Defines regex signatures for common leaked credential formats.
- **Lines 8–14:** Scans every line of a proposed diff and flags line 2 (\`google_api_key\`) so CI blocks the push before the key leaks.

### Key Points to Remember
- **If a secret is ever pushed to Git, deleting it in the next commit is NOT enough**—it remains in Git history; **revoke and rotate the key immediately**!
- Always commit lockfiles (\`package-lock.json\`) and install in CI with \`npm ci\` for deterministic integrity-verified builds.

### Common Mistakes
- **Ignoring \`npm audit\` critical alerts for months:** Supply-chain compromises frequently exploit unpatched transitive dependencies.
- **Copying \`.env\` into screenshots or public issue tickets:** Treat any exposed secret as compromised immediately.

### Interview Questions & Answers
- **Q1: What is the difference between SAST and DAST?**
  **Answer:** **SAST** (white-box) scans source code statically before execution; **DAST** (black-box) probes a running application externally over HTTP like an attacker.
- **Q2: What should you do first if an API key is accidentally committed to a public repository?**
  **Answer:** Immediately **revoke/rotate** the exposed key at the provider, then purge it from Git history and audit access logs for unauthorized usage.

### Practice Problems

**Problem 1:** Filter a CVE list \`[("pkgA", 9.8), ("pkgB", 4.2), ("pkgC", 8.1)]\` to report high/critical findings (\`cvss >= 7.0\`).

<details>
<summary>Show Hint</summary>
Use a list comprehension checking \`score >= 7.0\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
cves = [("pkgA", 9.8), ("pkgB", 4.2), ("pkgC", 8.1)]
blocking = [pkg for pkg, score in cves if score >= 7.0]
print("Blocking CVEs:", blocking)
\`\`\`

**Output:**
\`\`\`output
Blocking CVEs: ['pkgA', 'pkgC']
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What is the VERY FIRST action to take if an API key is accidentally pushed to a public GitHub repo?',
            options: ['Make a second commit deleting the line and stop', 'Immediately revoke and rotate the exposed key at the provider', 'Rename the branch', 'Clear browser cache'],
            correctOptionIndex: 1,
            explanation: 'Bots scrape public pushes within seconds and Git history retains old commits; revoke and rotate immediately.'
          },
          {
            prompt: 'What does SAST analyze?',
            options: ['Source code statically without running the app', 'Live network packets only', 'Hardware voltage', 'DNS records'],
            correctOptionIndex: 0,
            explanation: 'Static Application Security Testing analyzes source/bytecode directly in CI.'
          },
          {
            prompt: 'Why use npm ci instead of npm install in CI/CD pipelines?',
            options: ['Skips lockfile', 'Installs exact hash-verified versions from package-lock.json reproducibly', 'Installs dev tools globally', 'Disables HTTPS'],
            correctOptionIndex: 1,
            explanation: 'npm ci guarantees clean, reproducible, integrity-checked installs from the lockfile.'
          },
          {
            prompt: 'What is an SBOM (Software Bill of Materials)?',
            options: ['A billing invoice', 'A machine-readable inventory of every component and dependency inside an application', 'A firewall rule', 'A password manager'],
            correctOptionIndex: 1,
            explanation: 'SBOMs let teams rapidly verify if they are affected whenever a new CVE drops.'
          },
          {
            prompt: 'What does SCA (Software Composition Analysis) detect?',
            options: ['CSS alignment issues', 'Known CVEs and license risks in third-party dependencies', 'Slow SQL joins', 'Missing alt text'],
            correctOptionIndex: 1,
            explanation: 'SCA tools like npm audit/Dependabot track vulnerable open-source dependencies.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Incident Response, Privacy by Design & Audit Logging',
        topic: 'Incident Response & Privacy',
        summary: 'Follow NIST incident response phases, enforce explicit consent & data minimization, and build tamper-evident audit logs.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Incident Response Lifecycle (NIST) Explained',
            channel: 'Professor Messer',
            url: 'https://www.youtube.com/watch?v=9nG7Y0R8g8w',
            duration: '12 min'
          }
        ],
        notesMarkdown: `# Incident Response, Privacy by Design & Audit Logging

## 1. NIST Incident Lifecycle, Privacy Minimization & Hash-Chained Audit Logs

### Definition
**Incident Response** is the structured playbook (**Prepare -> Detect -> Contain -> Eradicate -> Recover -> Post-Mortem**) for handling breaches calmly, while **Privacy by Design** collects minimal data with explicit consent and lets users delete their data cleanly.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Prepare ---> Detect & Triage ---> Contain Blast Radius ---> Eradicate Root Cause ---> Recover ---> Blameless Post-Mortem
\`\`\`

- **Privacy by Design Principles:**
  1. **Data Minimization:** Don't store raw voice audio if you only need the text transcript—delete audio immediately!
  2. **Explicit Consent & Opt-In:** Require clear opt-in before sharing student profiles with companies or analyzing resumes.
  3. **Right to Erasure:** Provide a clean delete button that removes encrypted files and DB rows.
  4. **Anonymous Analytics:** Never include emails, phone numbers, or user IDs in usage telemetry.

### Real-Life Example
A **hash-chained audit log** works like numbered, sealed pages in a physical ledger: each entry hashes \`prev_hash + entry_data\`, so if an insider later edits Entry #2, every hash from Entry #2 onward breaks immediately!

### Syntax
\`\`\`python
entry_hash = hashlib.sha256(f"{prev_hash}|{event}".encode()).hexdigest()
\`\`\`

### Sample Program & Output
\`\`\`python
import hashlib

def build_audit_chain(events):
    chain = []
    prev = "GENESIS"
    for ev in events:
        h = hashlib.sha256(f"{prev}|{ev}".encode()).hexdigest()[:16]
        chain.append((ev, prev, h))
        prev = h
    return chain

def verify_chain(chain):
    prev = "GENESIS"
    for ev, stored_prev, stored_h in chain:
        expected = hashlib.sha256(f"{prev}|{ev}".encode()).hexdigest()[:16]
        if stored_prev != prev or stored_h != expected:
            return False
        prev = stored_h
    return True

log = build_audit_chain(["LOGIN_OK", "CONSENT_GRANTED", "RESUME_DELETED"])
print("Intact audit chain valid:", verify_chain(log))
tampered = list(log)
tampered[1] = ("CONSENT_FORGED", log[1][1], log[1][2])
print("Tampered audit chain valid:", verify_chain(tampered))
\`\`\`

**Output:**
\`\`\`output
Intact audit chain valid: True
Tampered audit chain valid: False
\`\`\`

### Line-by-Line Explanation
- **Lines 3–10:** Links each security event cryptographically to the previous event's hash.
- **Lines 12–25:** Verifies intact logs as \`True\` and immediately detects any retroactive tampering as \`False\`.

### Key Points to Remember
- **Containment comes before wiping evidence:** Isolate the compromised token/host and preserve forensic logs before rebuilding!
- Practice **blameless post-mortems** focused on fixing systemic gaps (missing tests, missing alerts, overbroad permissions) rather than blaming individuals.

### Common Mistakes
- **Collecting extra sensitive PII "just in case":** Increases breach liability and regulatory exposure under GDPR / India's DPDP Act.
- **Leaving no backup restore drill:** Untested backups often fail when you actually need them during recovery!

### Interview Questions & Answers
- **Q1: Why is Data Minimization one of the strongest security controls?**
  **Answer:** Data you never collect or immediately purge after processing (like transient voice audio) cannot be leaked in a breach.
- **Q2: Why must backups be tested regularly with restore drills?**
  **Answer:** Corrupted dumps, missing encryption keys, or broken permissions are only caught when you actually restore a backup into an isolated test environment.

### Practice Problems

**Problem 1:** Strip PII keys (\`"email"\`, \`"phone"\`, \`"name"\`) from an analytics event dict before storing anonymous telemetry.

<details>
<summary>Show Hint</summary>
Return \`{k: v for k, v in event.items() if k not in {"email", "phone", "name"}}\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
PII = {"email", "phone", "name"}
raw = {"event": "test_passed", "score": 85, "email": "a@b.com", "name": "Aarav"}
anon = {k: v for k, v in raw.items() if k not in PII}
print("Anonymous event:", anon)
\`\`\`

**Output:**
\`\`\`output
Anonymous event: {'event': 'test_passed', 'score': 85}
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'In incident response, what should happen right after detecting a compromised server?',
            options: ['Immediately delete all logs', 'Contain the blast radius while preserving forensic logs', 'Tweet about it first', 'Turn off monitoring'],
            correctOptionIndex: 1,
            explanation: 'Containment stops ongoing damage while preserving evidence for root-cause eradication.'
          },
          {
            prompt: 'Which privacy principle is applied by transcribing voice audio and immediately deleting the raw audio buffer?',
            options: ['Data Minimization', 'Maximal Retention', 'Public Disclosure', 'Denormalization'],
            correctOptionIndex: 0,
            explanation: 'Data minimization avoids storing unnecessary sensitive artifacts.'
          },
          {
            prompt: 'What property does hash-chaining give to an audit log?',
            options: ['Faster UI rendering', 'Tamper-evidence: altering any historical entry breaks downstream hashes', 'Automatic encryption', 'Zero disk space'],
            correctOptionIndex: 1,
            explanation: 'Any modification invalidates the hash chain from that entry onward.'
          },
          {
            prompt: 'What is the purpose of a blameless post-mortem after an outage or security incident?',
            options: ['Fire the developer', 'Identify systemic root causes and add concrete preventive safeguards', 'Hide the incident', 'Skip testing'],
            correctOptionIndex: 1,
            explanation: 'Blameless post-mortems improve systems and encourage honest, fast reporting.'
          },
          {
            prompt: 'Which fields must be EXCLUDED from strictly anonymous usage analytics?',
            options: ['Event type and pass rate', 'Emails, phone numbers, names, and user IDs', 'Date bucket', 'Anonymous aggregate counts'],
            correctOptionIndex: 1,
            explanation: 'Personal identifiers (PII) must never be mixed into anonymous usage analytics.'
          }
        ]
      }
    ]
  }
];
