const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL || "https://lzujcfptslakotqjxtwu.supabase.co",
  process.env.SUPABASE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx6dWpjZnB0c2xha290cWp4dHd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUzMzU3MTQsImV4cCI6MjA5MDkxMTcxNH0.MejQ8OWgfBX244Uet_9LKJRGlkGw2Ihwzrb6UyBXxRA"
);

module.exports = supabase;
