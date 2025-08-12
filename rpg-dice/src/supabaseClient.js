import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://ukjtvkgaybgyjpcdfsoi.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVranR2a2dheWJneWpwY2Rmc29pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUwMjg3NDcsImV4cCI6MjA3MDYwNDc0N30.qEDQmIgTxWGWQDN64Wg4zmO1yQBgA5ZG8mSEnhkyPHQ";
export const supabase = createClient(supabaseUrl, supabaseKey);
