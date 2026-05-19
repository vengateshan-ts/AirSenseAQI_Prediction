import { supabase } from '../../lib/supabase';

/**
 * Saves a city search record for the authenticated user.
 * Table: search_history (user_id, city, admin2, country, lat, lng, us_aqi, pm2_5, pm10, searched_at)
 */
export async function saveSearchHistory({ userId, city, admin2, country, lat, lng, us_aqi, pm2_5, pm10 }) {
  if (!userId) return;
  try {
    const { error } = await supabase.from('search_history').insert({
      user_id: userId,
      city,
      admin2: admin2 || null,
      country: country || null,
      lat,
      lng,
      us_aqi: us_aqi ?? null,
      pm2_5: pm2_5 ?? null,
      pm10: pm10 ?? null,
      searched_at: new Date().toISOString(),
    });
    if (error) console.warn('Search history save failed:', error.message);
  } catch (err) {
    console.warn('Search history save error:', err);
  }
}

/**
 * Loads the last N search history records for the user.
 */
export async function loadSearchHistory(userId, limit = 10) {
  if (!userId) return [];
  try {
    const { data, error } = await supabase
      .from('search_history')
      .select('*')
      .eq('user_id', userId)
      .order('searched_at', { ascending: false })
      .limit(limit);
    if (error) return [];
    return data || [];
  } catch (_) {
    return [];
  }
}
