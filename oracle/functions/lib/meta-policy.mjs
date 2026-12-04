// JISR_CB_FIX61: Meta ToS (facebook.com/terms, reproduced in Meta's own filing) says: "You may not access or collect data from our Products using automated means (without our prior permission)".
// Automated reading of facebook.com / instagram.com pages (Jina reader, headless embed/plugin rendering) is therefore OFF by default.
// Set JISR_META_AUTOMATION=1 to re-enable the previous behaviour (dev comparison only). Non-Meta discovery (qou.edu news, Telegram) is unaffected.
export const META_AUTOMATION = process.env.JISR_META_AUTOMATION === '1';
