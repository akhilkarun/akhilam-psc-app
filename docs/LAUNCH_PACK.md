# AKHILAM PSC — Launch Pack (Draft — Do Not Publish Yet)

**Target Public Launch:** January 26, 2027 (Republic Day)  
**Status:** DRAFT — awaiting final blockers, closed test, and owner approval.

## 1. Launch Announcement (Draft)

> **AKHILAM PSC is live on Google Play!**  
> Prepare for Kerala PSC exams with bilingual (Malayalam & English) mock exams, accurate negative marking, PYQ papers, daily quizzes, and syllabus-aligned study notes — all in one clean app.  
> Download now: `[PLAY STORE LINK]`

## 2. Student Onboarding Flow (Day 1)

1. Install & open app → choose preferred language (Malayalam / English).
2. Register with mobile/email (or continue as Guest to browse).
3. Select target exam domain & primary Kerala PSC exam (e.g., LDC / Degree Level).
4. Take today's Daily Quiz (5–10 mins) to establish baseline streak.
5. Attempt 1 full or sectional Mock Exam and review solutions + Mistake Pool.

## 3. Support Process

- **Channels:** `[support@yourdomain]` + WhatsApp community / in-app Help screen.
- **SLAs:** P0 (outage / login broken / scoring wrong) < 2 hrs; P1 (content typo / PDF broken) < 24 hrs; P2 (feature request) logged for Phase 2.
- **Question Error Reports:** Triaged daily via Admin Panel (`/admin/questions/reports`).

## 4. Launch Monitoring Checklist (Jan 26)

- [ ] API uptime & HTTP 5xx rate (< 0.5%)
- [ ] Auth OTP delivery rate (> 95% within 30s)
- [ ] Mock exam submit success rate & latency (p95 < 1.5s)
- [ ] Queue worker health & failed jobs count (`failed_jobs = 0`)
- [ ] Reverb WebSocket availability (if community enabled)
- [ ] Push notification delivery via Expo Push
- [ ] Disk space, MySQL CPU/connections, automated daily backup verified
- [ ] Google Play Console vitals: crash-free sessions (> 99%), ANR rate (< 0.47%)

## 5. First-Week Maintenance Plan (Jan 26 – Feb 2)

- **Daily:** Review `laravel.log` / error tracker, failed jobs, question error reports, Play reviews, and daily quiz schedule for the next 7 days.
- **Day 2–3:** Ship fast OTA JS patch (via EAS Update) only for critical non-native UI/text fixes.
- **Day 7:** Retrospective on signups, mock completion rate, top crashes, and Phase 2 prioritization (payments/subscriptions, full Malayalam UI chrome, community rollout).
