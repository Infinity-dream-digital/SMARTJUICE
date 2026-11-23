let smartJuiceSupabasePromise;

window.getSmartJuiceSupabase = async () => {
  const config = window.SMARTJUICE_SUPABASE_CONFIG;
  if (!config
    || typeof config.url !== 'string'
    || !config.url.startsWith('https://')
    || typeof config.anonKey !== 'string'
    || config.anonKey.length === 0
    || config.anonKey.startsWith('PASTE_')) {
    throw new Error('Ajoute l’URL du projet et la clé publishable Supabase dans supabase-config.js.');
  }

  if (!smartJuiceSupabasePromise) {
    smartJuiceSupabasePromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
      .then(({ createClient }) => createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }))
      .catch((error) => {
        smartJuiceSupabasePromise = null;
        throw error;
      });
  }

  return smartJuiceSupabasePromise;
};
