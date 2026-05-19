import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://mvbuilddxmkbovsognst.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12YnVpbGRkeG1rYm92c29nbnN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4MDU5NjQsImV4cCI6MjA4OTM4MTk2NH0.1ABeA1PA5muoNex-7Dh46ieBn0y2jcI-QA5YlF5GvAg';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
