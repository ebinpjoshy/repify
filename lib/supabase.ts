import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lrgnphsqowjvhavtkcnc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxyZ25waHNxb3dqdmhhdnRrY25jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTI1NTEsImV4cCI6MjA4MjY2ODU1MX0.-3NLQ3SWlRknqJRanmDrQn8seI9OW8JxzZC-x6Vkjjc';

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
