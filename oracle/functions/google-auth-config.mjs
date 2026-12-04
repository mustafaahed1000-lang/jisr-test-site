import { json } from './lib/portal.mjs';

export default async () => {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  return json({ clientId });
};
