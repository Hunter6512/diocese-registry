-- สังฆมณฑลที่มีในกลุ่ม ณ 2026-12-22 (จากโพสต์ใน Discord) — รันครั้งเดียวหลัง schema.sql
-- ชื่อที่มีอยู่แล้วจะถูกข้าม; เพิ่ม/แก้ภายหลังทำในหน้า Admin ได้เลย
insert into public.dioceses (name, country, continent) values
  ('Archeparchy of Križevci',     'Croatia',       'Europe'),
  ('Archdiocese of Catania',      'Italy',         'Europe'),
  ('Archdiocese of San Diego',    'United States', 'North America'),
  ('Diocese of Assisi',           'Italy',         'Europe'),
  ('Archdiocese of Sassari',      'Italy',         'Europe'),
  ('Archdiocese of Naples',       'Italy',         'Europe'),
  ('Archdiocese of Monte Cassino','Italy',         'Europe'),
  ('Archdiocese of Taranto',      'Italy',         'Europe'),
  ('Archdiocese of Saigon',       'Vietnam',       'Asia'),
  ('Archdiocese of Hanoi',        'Vietnam',       'Asia'),
  ('Archdiocese of Bangkok',      'Thailand',      'Asia'),
  ('Archdiocese of Malta',        'Malta',         'Europe'),
  ('Diocese of Rome',             'Italy',         'Europe')
on conflict (name_key) do nothing;

-- สามเณราลัยส่วนกลาง
insert into public.dioceses (name, country, continent, kind) values
  ('Pontifical Roman Major Seminary', 'Italy', 'Europe', 'seminary')
on conflict (name_key) do nothing;
