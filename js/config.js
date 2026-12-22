/* ใส่ค่าจาก Supabase → Project Settings → API (โปรเจกต์ใหม่ ไม่ใช่ของ SPB-PMB)
   ⚠️ ใช้ได้เฉพาะ anon / publishable key — ห้ามใส่ service_role / secret key */
const SUPABASE_URL      = 'https://wtxzkovogwllmhwtxkmd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Gj_gAEr9dt98fESVNNUIeQ_5FaNN7XE';

/* ล็อกอินด้วย username: ระบบแปลงเป็น <username>@AUTH_EMAIL_DOMAIN (ไม่มีการส่งอีเมลจริง)
   ⚠️ อย่าเปลี่ยนหลังมีผู้ใช้แล้ว */
const AUTH_EMAIL_DOMAIN = 'diocese-registry.local';
