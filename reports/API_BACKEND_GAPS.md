# APIs Required by Existing Screens but Missing in Backend

1. **AI Mentor Chat & Explanations (`AiBilingualChatScreen.tsx`, `AiExplanationsScreen.tsx`)**:
   - Existing screens explicitly display an unavailable notice for `/api/v1/ai/chat/*`, `/api/v1/ai/explain`, and `/api/v1/ai/generate`.
   - Backend currently implements `POST /api/v1/ai/explain-notification` (for PSC alerts).
   - **Status**: Intentionally gated in UI until AI chat backend service is provisioned.
