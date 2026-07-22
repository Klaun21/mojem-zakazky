import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hgzvyusrrngsexbwnqpg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnenZ5dXNycm5nc2V4YnducXBnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3NDc1OTgsImV4cCI6MjEwMDMyMzU5OH0.yJGtXIYeXoC7X-iIDrwe07R4YWUiFEjA3_g4JRH8oPw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);