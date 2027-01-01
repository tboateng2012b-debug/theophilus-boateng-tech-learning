// Public configuration endpoint. Only the Supabase project URL and anon/publishable key may be returned.
// Never put a Supabase service-role key in browser code or return it from this route.
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  if (!url || !anonKey) return res.status(503).json({ error: 'Supabase is not configured.' });
  return res.status(200).json({ url, anonKey });
};
