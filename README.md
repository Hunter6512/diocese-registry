# Diocesan Registry — ระบบรายชื่อสังฆมณฑล

เว็บเก็บรายชื่อพระสงฆ์และสมาชิกของแต่ละสังฆมณฑลในกลุ่ม รวมถึงสามเณราลัยส่วนกลาง (Pontifical Roman Major Seminary)
Static site + **Supabase** (คนละโปรเจกต์กับ SPB-PMB)

| หน้า | ใครเข้าได้ | ทำอะไร |
|---|---|---|
| `index.html` | ทุกคน | รายชื่อสังฆมณฑลแยกตามทวีป + สามเณราลัยส่วนกลาง ค้นหาได้ |
| `diocese.html?id=…` | ทุกคน | รายชื่อพระสงฆ์ของแห่งนั้น พิมพ์ / บันทึก PDF ได้ |
| `register.html` / `login.html` | ทุกคน | ผู้ดูแลสมัคร (รอแอดมินอนุมัติ) / ล็อกอิน |
| `manage.html` | ผู้ดูแล + แอดมิน | เพิ่ม แก้ ลบ รายชื่อ, วางทีละหลายคนจาก Google Sheets, ดาวน์โหลด CSV |
| `admin.html` | แอดมิน | เพิ่มสังฆมณฑลไม่จำกัด, อนุมัติผู้ดูแล, กำหนดว่าใครดูแลที่ไหน |

## ภาษา
อังกฤษ ไทย อิตาลี เวียดนาม โครเอเชีย สเปน — เลือกตามเครื่องผู้ใช้ เปลี่ยนได้จากเมนูที่แถบบน
แก้คำแปลหรือเพิ่มภาษาได้ที่ `js/i18n.js` (ชื่อสังฆมณฑลและชื่อคนแสดงตามที่กรอก)

## ใครเห็นอะไร (บังคับด้วย RLS ในฐานข้อมูล)
- ชื่อ**พระสงฆ์ (Clergy)** — ทุกคนเห็น
- ชื่อ**สมาชิก (Member)** — เฉพาะผู้ดูแลแห่งนั้นและแอดมิน คนทั่วไปเห็นแค่จำนวน
- ผู้ดูแลแก้ได้เฉพาะแห่งที่แอดมินกำหนดให้

## ติดตั้ง (ครั้งแรก)
1. <https://supabase.com> → **New project** (โปรเจกต์ใหม่ อย่าใช้ของ SPB-PMB)
2. **SQL Editor** → วางทั้งไฟล์ `supabase/schema.sql` → Run แล้ววาง `supabase/seed_dioceses.sql` → Run
3. **Authentication → Sign In / Providers → Email**: เปิด Email และ **ปิด "Confirm email"**
4. **Project Settings → API** → คัดลอก Project URL และ publishable key ใส่ใน `js/config.js` (ห้ามใส่ service_role / secret key)
5. เปิดเว็บ → สมัครบัญชีของคุณ → SQL Editor รัน (เปลี่ยน `YOUR_USERNAME`):
   ```sql
   update public.profiles set role = 'admin', status = 'approved'
    where lower(username) = lower('YOUR_USERNAME');
   ```

ทดลองในเครื่อง: `npx serve .` (เปิดไฟล์ตรงๆ แบบ `file://` ไม่ได้)
