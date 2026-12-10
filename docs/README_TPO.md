# SkillnaviX Guide — TPO (Placement Cell) Role

## Sign In
- Sign in at `/signin` with your TPO account (sample account: `tpo.sample@skillnavix.local` / `Tpo@Sample1`).
- You are automatically routed to `/tpo`.

## Capabilities
- **Batch Readiness Dashboard (`/tpo`)**:
  - View **most common missing skills** across consenting students.
  - Monitor **average roadmap progress**, average skill scores, and aptitude pass rates, filterable by study year and domain.
  - Track **number of students ready for each target role** (≥50% and ≥75% thresholds) and inspect an **anonymised cohort snapshot** (`STU-001`, etc. — zero PII).
  - Trigger **Sync Official Job Feeds** (`POST /api/jobs/sync`) to refresh Adzuna, Jooble, NCS, and curated recruiter listings.
- **Anonymous Usage Analytics (`/analytics`)**:
  - Track 7-day / 30-day active student counts, test pass rates, chapter drop-off points, student journey funnel, and anonymised pilot feedback.
- **Privacy Compliance**: Students who opt out of TPO consent are automatically excluded from batch analytics, and personal identifiers (names, emails, mobile numbers, AUIDs) are never exposed.
