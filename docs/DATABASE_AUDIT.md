# AKHILAM PSC — Database Audit

**Date:** January 2, 2027  
**Source:** Static inspection of `c:\Users\vvakh\Herd\akhilam-psc-app-admin-panel\database\migrations\` (110+ migration files spanning `2026_01_01` through `2027_01_01`) and domain models/services.

## 1. Schema Domain Coverage

| Domain | Key Tables | Notes |
|---|---|---|
| **Identity & RBAC** | `users`, `roles`, `permissions`, `role_user`, `permission_role`, `admin_profiles`, `audit_logs`, `admin_login_events`, `staff_invitations`, `passkeys`, `export_jobs` | Full RBAC + immutable audit logs + DPDP export jobs |
| **Mobile Auth & Security** | `devices`, `user_consents`, `mobile_sessions`, `mobile_refresh_tokens`, `mobile_otp_challenges`, `mobile_api_tokens`, `api_idempotency_keys` | Dedicated session, refresh-token rotation, OTP challenge, and idempotency tables |
| **Geo & Reference** | `states`, `districts` | Seeded with Kerala districts |
| **Exam Taxonomy** | `exam_domains`, `exam_categories`, `examinations`, `exam_cycles`, `exam_stages`, `exam_syllabus`, `exam_papers`, `subjects`, `chapters`, `topics`, `subtopics`, `exam_subjects`, `exam_topic_mappings`, `canonical_concepts`, `syllabus_node_concept_mappings` | Multi-exam reuse architecture |
| **Feature Rollout** | `features`, `feature_overrides`, `rollout_events` | Supports safe Phase 1 feature gating |
| **Question Bank & PYQ** | `question_media`, `question_papers`, `questions`, `question_translations`, `question_options`, `question_option_translations` (+ answer_key_pdf & composer fields `2026_12_29`) | Bilingual EN/ML schema with official paper/answer-key PDF columns |
| **Mock Exams & Quizzes** | `mock_exam_results`, `mock_exam_analytics_snapshots`, `regrade_jobs`, `daily_quizzes`, `daily_quiz_questions`, `daily_quiz_attempts`, `daily_quiz_attempt_answers`, `daily_quiz_leaderboard_snapshots`, `topic_quizzes`, `topic_quiz_questions`, `topic_quiz_attempts`, `topic_quiz_attempt_answers` (+ `attempt_number` `2026_12_14_100007`) | Snapshot-based versioned grading protects historical attempts when keys change |
| **Study Materials & Media** | `study_material_content_blocks` (`2026_12_31`), `video_classes`, `video_playback_progress`, `media_assets`, `audio_tracks` | Rich bilingual study blocks |
| **User Workspace & Activity** | `user_bookmarks_and_notes`, `user_topic_mastery`, `user_activity_sessions` (`2027_01_01`), `student_profiles`, `student_preferences` | Daily mastery & active study tracking |
| **Community & Billing** | `community_threads`, `communities` (district added `2026_12_18`), `subscription_plans`, `user_subscriptions`, `payment_transactions` | Present for Phase 2 |
| **Alerts & Notifications** | `psc_alerts`, `user_psc_alert_reads`, `current_affairs`, notification system tables (`2026_12_14_180001`) | Full read-tracking & push prefs |

## 2. Integrity, Indexing & Risks

| Check | Status | Details |
|---|---|---|
| **Performance Indexes** | **GOOD** | Dedicated index optimization migrations exist: `2026_12_14_100008_optimize_database_indexes.php` and `2026_12_15_000001_add_admin_performance_indexes.php`. |
| **Attempt Locking & Uniqueness** | **GOOD (Mock & Daily)** | `MockGradingService` uses `lockForUpdate()` inside `DB::transaction()`. `DailyQuizController` catches `UniqueConstraintViolationException`. **Gap:** `TopicQuizAttempt` creation should also verify prior submission or use a unique constraint if single-attempt semantics are desired. |
| **Pagination** | **GOOD** | API list endpoints (`mock-exams`, `mock-exam-attempts`, etc.) use Eloquent `paginate($perPage)` with `current_page`, `last_page`, `total` metadata. |
| **Live DB / Migration Execution** | **NOT TESTED** | Cannot execute `php artisan migrate:status` or MySQL inspection inside sandbox because `php` is not on the sandboxed PATH. Must be verified in staging/production before launch. |
| **Backup & Restore Procedure** | **REQUIRED** | Automated daily MySQL backups + tested restore drill required before January 26 launch (documented in release readiness report). |
