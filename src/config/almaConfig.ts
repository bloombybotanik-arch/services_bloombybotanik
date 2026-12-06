// Le champ libre d'ALMA appelle /api/chat (Gemini + Firestore), qui n'existe que dans server.ts.
// Le site est publié en statique (Hostinger) : cet endpoint n'y répond pas. Tant qu'un backend
// séparé n'est pas branché, le champ libre reste désactivé et ALMA propose le bilan guidé,
// la FAQ et le contact. Repasser à true uniquement quand /api/chat répond en production.
export const ALMA_FREE_CHAT_ENABLED = false;
