/* หลายภาษา — โหลดเป็นไฟล์แรกของทุกหน้า
   - กุญแจคือข้อความอังกฤษ; ไม่มีคำแปล = แสดงอังกฤษ
   - ข้อความใน HTML แปลอัตโนมัติ; ใน JS ใช้ t('Text {name}', { name })
   - เพิ่มภาษา: เพิ่มใน LANGS แล้วเติมคอลัมน์ท้ายทุกแถวของ STRINGS */
const LANGS = { en: 'English', th: 'ไทย', it: 'Italiano', vi: 'Tiếng Việt', hr: 'Hrvatski', es: 'Español' };

/* [en, th, it, vi, hr, es] */
const STRINGS = [
  // ── ส่วนที่ใช้ทุกหน้า ──
  ['Language', 'ภาษา', 'Lingua', 'Ngôn ngữ', 'Jezik', 'Idioma'],
  ['Main', 'เมนูหลัก', 'Principale', 'Trình đơn chính', 'Glavni izbornik', 'Principal'],
  ['Dioceses', 'สังฆมณฑล', 'Diocesi', 'Giáo phận', 'Biskupije', 'Diócesis'],
  ['Diocese', 'สังฆมณฑล', 'Diocesi', 'Giáo phận', 'Biskupija', 'Diócesis'],
  ['Edit lists', 'แก้ไขรายชื่อ', 'Modifica elenchi', 'Sửa danh sách', 'Uredi popise', 'Editar listas'],
  ['Administration', 'ผู้ดูแลระบบ', 'Amministrazione', 'Quản trị', 'Administracija', 'Administración'],
  ['Manager log in', 'ผู้ดูแลเข้าสู่ระบบ', 'Accesso responsabili', 'Người phụ trách đăng nhập', 'Prijava voditelja', 'Acceso de responsables'],
  ['Log out', 'ออกจากระบบ', 'Esci', 'Đăng xuất', 'Odjava', 'Cerrar sesión'],
  ['A Roblox community portal, not affiliated with the Holy See.', 'เว็บของชุมชน Roblox ไม่มีส่วนเกี่ยวข้องกับสันตะสำนัก', 'Portale di una comunità Roblox, non affiliato alla Santa Sede.', 'Cổng thông tin của một cộng đồng Roblox, không trực thuộc Tòa Thánh.', 'Portal Roblox zajednice, nije povezan sa Svetom Stolicom.', 'Portal de una comunidad de Roblox, no afiliado a la Santa Sede.'],
  ['Clergy', 'พระสงฆ์', 'Clero', 'Giáo sĩ', 'Klerici', 'Clero'],
  ['Member', 'สมาชิก', 'Membro', 'Thành viên', 'Član', 'Miembro'],
  ['Members', 'สมาชิก', 'Membri', 'Thành viên', 'Članovi', 'Miembros'],
  ['Position', 'ตำแหน่ง', 'Incarico', 'Chức vụ', 'Služba', 'Cargo'],
  ['Name', 'ชื่อ', 'Nome', 'Tên', 'Ime', 'Nombre'],
  ['Roblox username', 'ชื่อผู้ใช้ Roblox', 'Nome utente Roblox', 'Tên người dùng Roblox', 'Roblox korisničko ime', 'Usuario de Roblox'],
  ['Parish', 'วัด', 'Parrocchia', 'Giáo xứ', 'Župa', 'Parroquia'],
  ['Home diocese', 'สังฆมณฑลต้นสังกัด', 'Diocesi di origine', 'Giáo phận gốc', 'Matična biskupija', 'Diócesis de origen'],
  ['Country', 'ประเทศ', 'Paese', 'Quốc gia', 'Država', 'País'],
  ['Continent', 'ทวีป', 'Continente', 'Châu lục', 'Kontinent', 'Continente'],
  ['Search', 'ค้นหา', 'Cerca', 'Tìm kiếm', 'Traži', 'Buscar'],
  ['(optional)', '(ไม่บังคับ)', '(facoltativo)', '(không bắt buộc)', '(neobavezno)', '(opcional)'],
  ['Edit', 'แก้ไข', 'Modifica', 'Sửa', 'Uredi', 'Editar'],
  ['Remove', 'ลบออก', 'Rimuovi', 'Xóa', 'Ukloni', 'Quitar'],
  ['Delete', 'ลบ', 'Elimina', 'Xóa', 'Izbriši', 'Eliminar'],
  ['Save changes', 'บันทึกการแก้ไข', 'Salva modifiche', 'Lưu thay đổi', 'Spremi promjene', 'Guardar cambios'],
  ['Cancel editing', 'ยกเลิกการแก้ไข', 'Annulla modifica', 'Hủy chỉnh sửa', 'Odustani od uređivanja', 'Cancelar edición'],

  // ── ทวีป ──
  ['Africa', 'แอฟริกา', 'Africa', 'Châu Phi', 'Afrika', 'África'],
  ['Asia', 'เอเชีย', 'Asia', 'Châu Á', 'Azija', 'Asia'],
  ['Europe', 'ยุโรป', 'Europa', 'Châu Âu', 'Europa', 'Europa'],
  ['North America', 'อเมริกาเหนือ', 'America del Nord', 'Bắc Mỹ', 'Sjeverna Amerika', 'América del Norte'],
  ['Oceania', 'โอเชียเนีย', 'Oceania', 'Châu Đại Dương', 'Oceanija', 'Oceanía'],
  ['South America', 'อเมริกาใต้', 'America del Sud', 'Nam Mỹ', 'Južna Amerika', 'América del Sur'],

  // ── ตำแหน่ง (ฐานข้อมูลเก็บเป็นอังกฤษ ดู canonicalPosition) ──
  ['Cardinal', 'พระคาร์ดินัล', 'Cardinale', 'Hồng y', 'Kardinal', 'Cardenal'],
  ['Archbishop', 'พระอัครสังฆราช', 'Arcivescovo', 'Tổng giám mục', 'Nadbiskup', 'Arzobispo'],
  ['Bishop', 'พระสังฆราช', 'Vescovo', 'Giám mục', 'Biskup', 'Obispo'],
  ['Auxiliary Bishop', 'พระสังฆราชผู้ช่วย', 'Vescovo ausiliare', 'Giám mục phụ tá', 'Pomoćni biskup', 'Obispo auxiliar'],
  ['Monsignor', 'มองซินญอร์', 'Monsignore', 'Đức ông', 'Monsinjor', 'Monseñor'],
  ['Vicar General', 'อุปสังฆราช', 'Vicario generale', 'Tổng đại diện', 'Generalni vikar', 'Vicario general'],
  ['Priest', 'บาทหลวง', 'Sacerdote', 'Linh mục', 'Svećenik', 'Sacerdote'],
  ['Deacon', 'สังฆานุกร', 'Diacono', 'Phó tế', 'Đakon', 'Diácono'],
  ['Seminarian', 'สามเณร', 'Seminarista', 'Chủng sinh', 'Bogoslov', 'Seminarista'],
  ['Altar server', 'ผู้ช่วยมิสซา', 'Ministrante', 'Người giúp lễ', 'Ministrant', 'Monaguillo'],

  // ── ตำแหน่งเพิ่มเติมและหมวด ──
  ['Pope', 'พระสันตะปาปา', 'Papa', 'Giáo hoàng', 'Papa', 'Papa'],
  ['Pope Emeritus', 'พระสันตะปาปากิตติคุณ', 'Papa emerito', 'Nguyên Giáo hoàng', 'Papa emeritus', 'Papa emérito'],
  ['Dean of the College of Cardinals', 'หัวหน้าคณะพระคาร์ดินัล', 'Decano del Collegio cardinalizio', 'Niên trưởng Hồng y đoàn', 'Dekan Kardinalskog zbora', 'Decano del Colegio Cardenalicio'],
  ['Cardinal Bishop', 'พระคาร์ดินัลชั้นสังฆราช', 'Cardinale vescovo', 'Hồng y đẳng Giám mục', 'Kardinal biskup', 'Cardenal obispo'],
  ['Cardinal Priest', 'พระคาร์ดินัลชั้นสงฆ์', 'Cardinale presbitero', 'Hồng y đẳng Linh mục', 'Kardinal prezbiter', 'Cardenal presbítero'],
  ['Cardinal Deacon', 'พระคาร์ดินัลชั้นสังฆานุกร', 'Cardinale diacono', 'Hồng y đẳng Phó tế', 'Kardinal đakon', 'Cardenal diácono'],
  ['Cardinals', 'พระคาร์ดินัล (ทุกชั้น)', 'Cardinali', 'Các hồng y', 'Kardinali', 'Cardenales'],
  ['Patriarch', 'พระอัยกา', 'Patriarca', 'Thượng phụ', 'Patrijarh', 'Patriarca'],
  ['Major Archbishop', 'พระอัครสังฆราชใหญ่', 'Arcivescovo maggiore', 'Tổng giám mục trưởng', 'Veliki nadbiskup', 'Arzobispo mayor'],
  ['Metropolitan Archbishop', 'พระอัครสังฆราชมหานคร', 'Arcivescovo metropolita', 'Tổng giám mục giáo tỉnh', 'Nadbiskup metropolit', 'Arzobispo metropolitano'],
  ['Coadjutor Archbishop', 'พระอัครสังฆราชรอง (มีสิทธิสืบตำแหน่ง)', 'Arcivescovo coadiutore', 'Tổng giám mục phó', 'Nadbiskup koadjutor', 'Arzobispo coadjutor'],
  ['Archbishop Emeritus', 'พระอัครสังฆราชกิตติคุณ', 'Arcivescovo emerito', 'Nguyên Tổng giám mục', 'Nadbiskup u miru', 'Arzobispo emérito'],
  ['Archeparch', 'พระอัครสังฆราชจารีตตะวันออก', 'Arcieparca', 'Tổng giám mục Đông phương', 'Arhieparh', 'Archieparca'],
  ['Eparch', 'พระสังฆราชจารีตตะวันออก', 'Eparca', 'Giám mục Đông phương', 'Eparh', 'Eparca'],
  ['Coadjutor Bishop', 'พระสังฆราชรอง (มีสิทธิสืบตำแหน่ง)', 'Vescovo coadiutore', 'Giám mục phó', 'Biskup koadjutor', 'Obispo coadjutor'],
  ['Titular Bishop', 'พระสังฆราชเกียรตินาม', 'Vescovo titolare', 'Giám mục hiệu tòa', 'Naslovni biskup', 'Obispo titular'],
  ['Bishop Emeritus', 'พระสังฆราชกิตติคุณ', 'Vescovo emerito', 'Nguyên Giám mục', 'Biskup u miru', 'Obispo emérito'],
  ['Bishops', 'พระสังฆราช (ทุกชั้น)', 'Vescovi', 'Các giám mục', 'Biskupi', 'Obispos'],
  ['Apostolic Nuncio', 'เอกอัครสมณทูต', 'Nunzio apostolico', 'Sứ thần Tòa Thánh', 'Apostolski nuncij', 'Nuncio apostólico'],
  ['Apostolic Administrator', 'ผู้บริหารปกครองจากสันตะสำนัก', 'Amministratore apostolico', 'Giám quản Tông tòa', 'Apostolski upravitelj', 'Administrador apostólico'],
  ['Diocesan Administrator', 'ผู้รักษาการแทนพระสังฆราช', 'Amministratore diocesano', 'Giám quản giáo phận', 'Dijecezanski upravitelj', 'Administrador diocesano'],
  ['Ordinary', 'ผู้ปกครองสังฆมณฑล', 'Ordinario', 'Đấng bản quyền', 'Ordinarij', 'Ordinario'],
  ['Apostolic Vicar', 'ผู้แทนพระสันตะปาปาประจำเขต', 'Vicario apostolico', 'Đại diện Tông tòa', 'Apostolski vikar', 'Vicario apostólico'],
  ['Apostolic Prefect', 'ผู้ปกครองเขตมิสซัง', 'Prefetto apostolico', 'Phủ doãn Tông tòa', 'Apostolski prefekt', 'Prefecto apostólico'],
  ['Territorial Abbot', 'อธิการอารามผู้ปกครองเขต', 'Abate territoriale', 'Viện phụ tòng thổ', 'Teritorijalni opat', 'Abad territorial'],
  ['Abbot', 'อธิการอาราม', 'Abate', 'Viện phụ', 'Opat', 'Abad'],
  ['Prior', 'รองอธิการอาราม', 'Priore', 'Bề trên tu viện', 'Prior', 'Prior'],
  ['Episcopal Vicar', 'ผู้แทนพระสังฆราช', 'Vicario episcopale', 'Đại diện Giám mục', 'Biskupski vikar', 'Vicario episcopal'],
  ['Judicial Vicar', 'ผู้แทนฝ่ายตุลาการ', 'Vicario giudiziale', 'Đại diện tư pháp', 'Sudski vikar', 'Vicario judicial'],
  ['Chancellor', 'เลขาธิการสังฆมณฑล', 'Cancelliere', 'Chưởng ấn', 'Kancelar', 'Canciller'],
  ['Vicar Forane', 'หัวหน้าเขตวัด', 'Vicario foraneo', 'Quản hạt', 'Dekan', 'Arcipreste'],
  ['Cathedral Rector', 'อธิการอาสนวิหาร', 'Rettore della cattedrale', 'Quản đốc nhà thờ chính tòa', 'Rektor katedrale', 'Rector de la catedral'],
  ['Canon', 'พระสงฆ์ประจำอาสนวิหาร', 'Canonico', 'Kinh sĩ', 'Kanonik', 'Canónigo'],
  ['Master of Ceremonies', 'พิธีกรพิธีกรรม', 'Maestro delle cerimonie', 'Trưởng ban nghi lễ', 'Ceremonijar', 'Maestro de ceremonias'],
  ['Governance', 'ฝ่ายปกครอง', 'Governo', 'Quản trị giáo phận', 'Uprava', 'Gobierno'],
  ['Protonotary Apostolic', 'มองซินญอร์ชั้นโปรโตโนตารี', 'Protonotario apostolico', 'Đức ông Đệ nhất Lục sự', 'Apostolski protonotar', 'Protonotario apostólico'],
  ['Prelate of Honour', 'มองซินญอร์ชั้นพระราชาคณะเกียรติยศ', 'Prelato d’onore', 'Đức ông Giám chức danh dự', 'Počasni prelat', 'Prelado de honor'],
  ['Chaplain of His Holiness', 'มองซินญอร์ชั้นอนุศาสกพระสันตะปาปา', 'Cappellano di Sua Santità', 'Đức ông Tuyên úy của Đức Thánh Cha', 'Kapelan Njegove Svetosti', 'Capellán de Su Santidad'],
  ['Parish Priest', 'เจ้าอาวาส', 'Parroco', 'Cha xứ', 'Župnik', 'Párroco'],
  ['Parish Administrator', 'ผู้รักษาการเจ้าอาวาส', 'Amministratore parrocchiale', 'Quản nhiệm giáo xứ', 'Župni upravitelj', 'Administrador parroquial'],
  ['Parochial Vicar', 'ผู้ช่วยเจ้าอาวาส', 'Vicario parrocchiale', 'Cha phó', 'Župni vikar', 'Vicario parroquial'],
  ['Chaplain', 'จิตตาธิการ', 'Cappellano', 'Cha tuyên úy', 'Kapelan', 'Capellán'],
  ['Religious Priest', 'พระสงฆ์นักบวช', 'Sacerdote religioso', 'Linh mục dòng', 'Redovnik svećenik', 'Sacerdote religioso'],
  ['Priests', 'พระสงฆ์ (ทุกตำแหน่ง)', 'Sacerdoti', 'Các linh mục', 'Svećenici', 'Sacerdotes'],
  ['Transitional Deacon', 'สังฆานุกรเตรียมบวชพระสงฆ์', 'Diacono transeunte', 'Phó tế chuyển tiếp', 'Prijelazni đakon', 'Diácono transitorio'],
  ['Permanent Deacon', 'สังฆานุกรถาวร', 'Diacono permanente', 'Phó tế vĩnh viễn', 'Trajni đakon', 'Diácono permanente'],
  ['Deacons', 'สังฆานุกร (ทุกประเภท)', 'Diaconi', 'Các phó tế', 'Đakoni', 'Diáconos'],
  ['Seminary Rector', 'อธิการสามเณราลัย', 'Rettore del seminario', 'Giám đốc chủng viện', 'Rektor sjemeništa', 'Rector del seminario'],
  ['Seminary Vice Rector', 'รองอธิการสามเณราลัย', 'Vicerettore del seminario', 'Phó giám đốc chủng viện', 'Vicerektor sjemeništa', 'Vicerrector del seminario'],
  ['Spiritual Director', 'จิตตาภิบาล', 'Direttore spirituale', 'Cha linh hướng', 'Duhovnik', 'Director espiritual'],
  ['Seminary Professor', 'อาจารย์สามเณราลัย', 'Professore del seminario', 'Giáo sư chủng viện', 'Profesor u sjemeništu', 'Profesor del seminario'],
  ['Seminary', 'สามเณราลัย', 'Seminario', 'Chủng viện', 'Sjemenište', 'Seminario'],
  ['Abbess', 'อธิการิณีอาราม', 'Badessa', 'Viện mẫu', 'Opatica', 'Abadesa'],
  ['Religious Sister', 'ซิสเตอร์', 'Suora', 'Nữ tu', 'Redovnica', 'Religiosa'],
  ['Religious Brother', 'บราเดอร์', 'Fratello religioso', 'Tu huynh', 'Redovnički brat', 'Hermano religioso'],
  ['Religious life', 'นักบวช', 'Vita religiosa', 'Đời sống tu trì', 'Redovništvo', 'Vida religiosa'],
  ['Acolyte', 'ผู้ช่วยพิธีกรรม', 'Accolito', 'Thầy giúp lễ', 'Akolit', 'Acólito'],
  ['Lector', 'ผู้อ่านพระคัมภีร์', 'Lettore', 'Người đọc sách', 'Lektor', 'Lector'],
  ['Extraordinary Minister of Holy Communion', 'ผู้ส่งศีลพิเศษ', 'Ministro straordinario della Comunione', 'Thừa tác viên ngoại thường trao Mình Thánh', 'Izvanredni djelitelj pričesti', 'Ministro extraordinario de la Comunión'],
  ['Catechist', 'ครูคำสอน', 'Catechista', 'Giáo lý viên', 'Vjeroučitelj', 'Catequista'],
  ['Sacristan', 'ผู้ดูแลห้องศักดิ์สิทธิ์', 'Sagrestano', 'Người phụ trách phòng thánh', 'Sakristan', 'Sacristán'],
  ['Choir Member', 'นักขับร้อง', 'Corista', 'Ca viên', 'Član zbora', 'Miembro del coro'],
  ['Parish Council Member', 'กรรมการสภาภิบาลวัด', 'Membro del consiglio pastorale', 'Thành viên hội đồng giáo xứ', 'Član župnog vijeća', 'Miembro del consejo parroquial'],
  ['Lay ministries', 'ฆราวาส', 'Ministeri laicali', 'Thừa tác vụ giáo dân', 'Laičke službe', 'Ministerios laicales'],
  ['Other (type it)', 'อื่นๆ (พิมพ์เอง)', 'Altro (scrivilo)', 'Khác (tự nhập)', 'Drugo (upišite)', 'Otro (escríbelo)'],
  ['Other position', 'ตำแหน่งอื่น', 'Altro incarico', 'Chức vụ khác', 'Druga služba', 'Otro cargo'],
  ['only the Diocese of Rome can list a Pope', 'พระสันตะปาปาใส่ได้เฉพาะสังฆมณฑลโรม', 'solo la Diocesi di Roma può avere un Papa', 'chỉ Giáo phận Rôma mới có Giáo hoàng', 'samo Rimska biskupija može imati Papu', 'solo la Diócesis de Roma puede tener un Papa'],
  ['Positions', 'รายการตำแหน่ง', 'Incarichi', 'Các chức vụ', 'Službe', 'Cargos'],

  // ── หน้ารายชื่อสังฆมณฑล ──
  ['Every diocese in the community and the people who serve in it.', 'ทุกสังฆมณฑลในชุมชน และผู้ที่รับใช้ในแต่ละแห่ง', 'Tutte le diocesi della comunità e le persone che vi prestano servizio.', 'Mọi giáo phận trong cộng đồng và những người phục vụ tại đó.', 'Sve biskupije u zajednici i ljudi koji u njima služe.', 'Todas las diócesis de la comunidad y las personas que sirven en ellas.'],
  ['Diocese or country', 'ชื่อสังฆมณฑลหรือประเทศ', 'Diocesi o Paese', 'Giáo phận hoặc quốc gia', 'Biskupija ili država', 'Diócesis o país'],
  ['All continents', 'ทุกทวีป', 'Tutti i continenti', 'Tất cả châu lục', 'Svi kontinenti', 'Todos los continentes'],
  ['Loading dioceses…', 'กำลังโหลดสังฆมณฑล…', 'Caricamento delle diocesi…', 'Đang tải các giáo phận…', 'Učitavanje biskupija…', 'Cargando diócesis…'],
  ['Central seminary', 'สามเณราลัยส่วนกลาง', 'Seminario centrale', 'Chủng viện trung ương', 'Središnje sjemenište', 'Seminario central'],
  ['Dioceses: {d} · Clergy: {c} · Members: {m}', 'สังฆมณฑล {d} แห่ง · พระสงฆ์ {c} คน · สมาชิก {m} คน', 'Diocesi: {d} · Clero: {c} · Membri: {m}', 'Giáo phận: {d} · Giáo sĩ: {c} · Thành viên: {m}', 'Biskupije: {d} · Klerici: {c} · Članovi: {m}', 'Diócesis: {d} · Clero: {c} · Miembros: {m}'],
  ['No diocese matches your search.', 'ไม่พบสังฆมณฑลที่ค้นหา', 'Nessuna diocesi corrisponde alla ricerca.', 'Không tìm thấy giáo phận phù hợp.', 'Nijedna biskupija ne odgovara pretrazi.', 'Ninguna diócesis coincide con la búsqueda.'],
  ['No dioceses have been added yet.', 'ยังไม่มีสังฆมณฑล', 'Non è stata ancora aggiunta nessuna diocesi.', 'Chưa có giáo phận nào.', 'Još nema dodanih biskupija.', 'Aún no se ha añadido ninguna diócesis.'],

  // ── หน้าสังฆมณฑลเดียว ──
  ['Print or save as PDF', 'พิมพ์หรือบันทึกเป็น PDF', 'Stampa o salva in PDF', 'In hoặc lưu thành PDF', 'Ispiši ili spremi kao PDF', 'Imprimir o guardar como PDF'],
  ['That diocese was not found. Choose one from the list of dioceses.', 'ไม่พบสังฆมณฑลนี้ เลือกจากหน้ารายชื่อสังฆมณฑล', 'Diocesi non trovata. Scegline una dall’elenco delle diocesi.', 'Không tìm thấy giáo phận này. Hãy chọn từ danh sách giáo phận.', 'Ta biskupija nije pronađena. Odaberite je s popisa biskupija.', 'No se encontró esa diócesis. Elige una de la lista de diócesis.'],
  ['Clergy: {c} · Members: {m}', 'พระสงฆ์ {c} คน · สมาชิก {m} คน', 'Clero: {c} · Membri: {m}', 'Giáo sĩ: {c} · Thành viên: {m}', 'Klerici: {c} · Članovi: {m}', 'Clero: {c} · Miembros: {m}'],
  ['Members’ names are visible only to managers.', 'ชื่อสมาชิกเห็นเฉพาะผู้ดูแล', 'I nomi dei membri sono visibili solo ai responsabili.', 'Chỉ người phụ trách mới thấy tên thành viên.', 'Imena članova vide samo voditelji.', 'Solo los responsables ven los nombres de los miembros.'],
  ['No clergy have been added yet.', 'ยังไม่มีรายชื่อพระสงฆ์', 'Non è stato ancora aggiunto nessun membro del clero.', 'Chưa có giáo sĩ nào.', 'Još nema dodanih klerika.', 'Aún no se ha añadido clero.'],

  // ── หน้าแก้ไขรายชื่อ ──
  ['Add clergy and members to your diocese. Clergy are shown to everyone; members only to managers.', 'เพิ่มพระสงฆ์และสมาชิกในสังฆมณฑลของคุณ ทุกคนเห็นชื่อพระสงฆ์ แต่ชื่อสมาชิกเห็นเฉพาะผู้ดูแล', 'Aggiungi clero e membri alla tua diocesi. Il clero è visibile a tutti, i membri solo ai responsabili.', 'Thêm giáo sĩ và thành viên vào giáo phận của bạn. Mọi người đều thấy giáo sĩ; chỉ người phụ trách thấy thành viên.', 'Dodajte klerike i članove u svoju biskupiju. Klerike vide svi, a članove samo voditelji.', 'Añade clero y miembros a tu diócesis. El clero es visible para todos; los miembros, solo para los responsables.'],
  ['Diocese or seminary', 'สังฆมณฑลหรือสามเณราลัย', 'Diocesi o seminario', 'Giáo phận hoặc chủng viện', 'Biskupija ili sjemenište', 'Diócesis o seminario'],
  ['Add a person', 'เพิ่มรายชื่อ', 'Aggiungi una persona', 'Thêm một người', 'Dodaj osobu', 'Añadir una persona'],
  ['Edit person', 'แก้ไขรายชื่อ', 'Modifica persona', 'Sửa thông tin', 'Uredi osobu', 'Editar persona'],
  ['Add person', 'เพิ่มคนนี้', 'Aggiungi persona', 'Thêm người', 'Dodaj osobu', 'Añadir persona'],
  ['Group', 'กลุ่ม', 'Gruppo', 'Nhóm', 'Skupina', 'Grupo'],
  ['Add many people at once', 'เพิ่มหลายคนพร้อมกัน', 'Aggiungi più persone insieme', 'Thêm nhiều người cùng lúc', 'Dodaj više osoba odjednom', 'Añadir varias personas a la vez'],
  ['One person per line, or paste rows from a spreadsheet:', 'บรรทัดละ 1 คน หรือวางแถวจากสเปรดชีต:', 'Una persona per riga, oppure incolla righe da un foglio di calcolo:', 'Mỗi dòng một người, hoặc dán các hàng từ bảng tính:', 'Jedna osoba po retku ili zalijepite retke iz tablice:', 'Una persona por línea, o pega filas de una hoja de cálculo:'],
  ['username, position, {parish}, name', 'ชื่อผู้ใช้, ตำแหน่ง, {parish}, ชื่อ', 'nome utente, incarico, {parish}, nome', 'tên người dùng, chức vụ, {parish}, tên', 'korisničko ime, služba, {parish}, ime', 'usuario, cargo, {parish}, nombre'],
  ['Group for all lines', 'กลุ่มของทุกบรรทัด', 'Gruppo per tutte le righe', 'Nhóm cho mọi dòng', 'Skupina za sve retke', 'Grupo para todas las líneas'],
  ['People', 'รายชื่อ', 'Persone', 'Danh sách người', 'Osobe', 'Personas'],
  ['Add these people', 'เพิ่มรายชื่อเหล่านี้', 'Aggiungi queste persone', 'Thêm những người này', 'Dodaj ove osobe', 'Añadir estas personas'],
  ['Search this list', 'ค้นหาในรายชื่อนี้', 'Cerca in questo elenco', 'Tìm trong danh sách này', 'Pretraži ovaj popis', 'Buscar en esta lista'],
  ['Download CSV', 'ดาวน์โหลด CSV', 'Scarica CSV', 'Tải CSV', 'Preuzmi CSV', 'Descargar CSV'],
  ['No one matches your search.', 'ไม่พบคนที่ค้นหา', 'Nessuna persona corrisponde alla ricerca.', 'Không tìm thấy ai phù hợp.', 'Nitko ne odgovara pretrazi.', 'Nadie coincide con la búsqueda.'],
  ['This list is empty. Add the first person with the form.', 'ยังไม่มีรายชื่อ เพิ่มคนแรกได้จากแบบฟอร์ม', 'L’elenco è vuoto. Aggiungi la prima persona con il modulo.', 'Danh sách đang trống. Hãy thêm người đầu tiên bằng biểu mẫu.', 'Popis je prazan. Dodajte prvu osobu pomoću obrasca.', 'La lista está vacía. Añade la primera persona con el formulario.'],
  ['Edit {name}', 'แก้ไข {name}', 'Modifica {name}', 'Sửa {name}', 'Uredi {name}', 'Editar {name}'],
  ['Remove {name}', 'ลบ {name}', 'Rimuovi {name}', 'Xóa {name}', 'Ukloni {name}', 'Quitar {name}'],
  ['Remove {name} from this diocese?', 'ลบ {name} ออกจากรายชื่อนี้ไหม?', 'Rimuovere {name} da questo elenco?', 'Xóa {name} khỏi danh sách này?', 'Ukloniti {name} s ovog popisa?', '¿Quitar a {name} de esta lista?'],
  ['Saved: {name}', 'บันทึก {name} แล้ว', 'Salvato: {name}', 'Đã lưu: {name}', 'Spremljeno: {name}', 'Guardado: {name}'],
  ['Added: {name}', 'เพิ่ม {name} แล้ว', 'Aggiunto: {name}', 'Đã thêm: {name}', 'Dodano: {name}', 'Añadido: {name}'],
  ['This person is no longer on the list. Refresh the page.', 'คนนี้ไม่อยู่ในรายชื่อแล้ว รีเฟรชหน้านี้', 'Questa persona non è più nell’elenco. Ricarica la pagina.', 'Người này không còn trong danh sách. Hãy tải lại trang.', 'Ova osoba više nije na popisu. Osvježite stranicu.', 'Esta persona ya no está en la lista. Recarga la página.'],
  ['There are no dioceses yet. Add them in Administration first.', 'ยังไม่มีสังฆมณฑล เพิ่มในหน้าผู้ดูแลระบบก่อน', 'Non ci sono ancora diocesi. Aggiungile prima in Amministrazione.', 'Chưa có giáo phận nào. Hãy thêm trong trang Quản trị trước.', 'Još nema biskupija. Najprije ih dodajte u Administraciji.', 'Aún no hay diócesis. Añádelas primero en Administración.'],
  ['You are approved, but no diocese has been assigned to you yet. Ask an administrator.', 'บัญชีคุณอนุมัติแล้ว แต่ยังไม่ได้กำหนดสังฆมณฑลให้ โปรดแจ้งแอดมิน', 'Il tuo account è approvato, ma non ti è ancora stata assegnata una diocesi. Chiedi a un amministratore.', 'Tài khoản đã được duyệt nhưng chưa được giao giáo phận nào. Hãy hỏi quản trị viên.', 'Odobreni ste, ali vam još nije dodijeljena biskupija. Obratite se administratoru.', 'Tu cuenta está aprobada, pero aún no tienes una diócesis asignada. Pregunta a un administrador.'],

  // ── วางหลายบรรทัด ──
  ['"{name}" is not a Roblox username (3–20 letters, numbers or underscore)', '"{name}" ไม่ใช่ชื่อผู้ใช้ Roblox (ตัวอักษรอังกฤษ ตัวเลข หรือ _ 3–20 ตัว)', '"{name}" non è un nome utente Roblox (3–20 lettere, numeri o trattino basso)', '"{name}" không phải tên người dùng Roblox (3–20 chữ cái, số hoặc dấu gạch dưới)', '"{name}" nije Roblox korisničko ime (3–20 slova, brojeva ili podvlaka)', '"{name}" no es un usuario de Roblox (3–20 letras, números o guion bajo)'],
  ['the position is missing', 'ไม่ได้ใส่ตำแหน่ง', 'manca l’incarico', 'thiếu chức vụ', 'nedostaje služba', 'falta el cargo'],
  ['the text is too long', 'ข้อความยาวเกินไป', 'il testo è troppo lungo', 'nội dung quá dài', 'tekst je predug', 'el texto es demasiado largo'],
  ['the name or country is missing', 'ไม่ได้ใส่ชื่อหรือประเทศ', 'manca il nome o il Paese', 'thiếu tên hoặc quốc gia', 'nedostaje ime ili država', 'falta el nombre o el país'],
  ['the continent must be one of: {list}', 'ทวีปต้องเป็นหนึ่งใน: {list}', 'il continente deve essere uno tra: {list}', 'châu lục phải là một trong: {list}', 'kontinent mora biti jedan od: {list}', 'el continente debe ser uno de: {list}'],
  ['Line {n}: {reason}', 'บรรทัดที่ {n}: {reason}', 'Riga {n}: {reason}', 'Dòng {n}: {reason}', 'Redak {n}: {reason}', 'Línea {n}: {reason}'],
  ['Paste at least one line.', 'วางข้อมูลอย่างน้อย 1 บรรทัด', 'Incolla almeno una riga.', 'Hãy dán ít nhất một dòng.', 'Zalijepite barem jedan redak.', 'Pega al menos una línea.'],
  ['Nothing was added. Fix these lines first:', 'ยังไม่ได้เพิ่มอะไร แก้บรรทัดเหล่านี้ก่อน:', 'Non è stato aggiunto nulla. Correggi prima queste righe:', 'Chưa thêm gì. Hãy sửa các dòng này trước:', 'Ništa nije dodano. Najprije ispravite ove retke:', 'No se añadió nada. Corrige primero estas líneas:'],
  ['More lines with problems: {n}', 'บรรทัดที่มีปัญหาอีก: {n}', 'Altre righe con problemi: {n}', 'Số dòng lỗi khác: {n}', 'Ostali retci s greškama: {n}', 'Otras líneas con problemas: {n}'],
  ['Added: {n}.', 'เพิ่มแล้ว {n} รายการ', 'Aggiunti: {n}.', 'Đã thêm: {n}.', 'Dodano: {n}.', 'Añadidos: {n}.'],
  ['Skipped (already on the list or repeated): {n}.', 'ข้าม {n} รายการ (มีอยู่แล้วหรือซ้ำกัน)', 'Saltati (già in elenco o ripetuti): {n}.', 'Bỏ qua (đã có hoặc bị trùng): {n}.', 'Preskočeno (već na popisu ili ponovljeno): {n}.', 'Omitidos (ya en la lista o repetidos): {n}.'],

  // ── หน้าแอดมิน ──
  ['Add dioceses, approve managers and choose which dioceses they look after.', 'เพิ่มสังฆมณฑล อนุมัติผู้ดูแล และกำหนดว่าใครดูแลที่ไหน', 'Aggiungi diocesi, approva i responsabili e scegli quali diocesi seguono.', 'Thêm giáo phận, duyệt người phụ trách và chọn giáo phận họ phụ trách.', 'Dodajte biskupije, odobrite voditelje i odredite o kojim biskupijama brinu.', 'Añade diócesis, aprueba responsables y elige qué diócesis atienden.'],
  ['Managers', 'ผู้ดูแล', 'Responsabili', 'Người phụ trách', 'Voditelji', 'Responsables'],
  ['Add a diocese', 'เพิ่มสังฆมณฑล', 'Aggiungi una diocesi', 'Thêm giáo phận', 'Dodaj biskupiju', 'Añadir una diócesis'],
  ['Edit diocese', 'แก้ไขสังฆมณฑล', 'Modifica diocesi', 'Sửa giáo phận', 'Uredi biskupiju', 'Editar diócesis'],
  ['Add diocese', 'เพิ่มแห่งนี้', 'Aggiungi diocesi', 'Thêm giáo phận', 'Dodaj biskupiju', 'Añadir diócesis'],
  ['Type', 'ประเภท', 'Tipo', 'Loại', 'Vrsta', 'Tipo'],
  ['Add many dioceses at once', 'เพิ่มหลายสังฆมณฑลพร้อมกัน', 'Aggiungi più diocesi insieme', 'Thêm nhiều giáo phận cùng lúc', 'Dodaj više biskupija odjednom', 'Añadir varias diócesis a la vez'],
  ['One diocese per line, or paste rows from a spreadsheet:', 'บรรทัดละ 1 แห่ง หรือวางแถวจากสเปรดชีต:', 'Una diocesi per riga, oppure incolla righe da un foglio di calcolo:', 'Mỗi dòng một giáo phận, hoặc dán các hàng từ bảng tính:', 'Jedna biskupija po retku ili zalijepite retke iz tablice:', 'Una diócesis por línea, o pega filas de una hoja de cálculo:'],
  ['name, country, continent', 'ชื่อ, ประเทศ, ทวีป', 'nome, Paese, continente', 'tên, quốc gia, châu lục', 'ime, država, kontinent', 'nombre, país, continente'],
  ['Add these dioceses', 'เพิ่มสังฆมณฑลเหล่านี้', 'Aggiungi queste diocesi', 'Thêm các giáo phận này', 'Dodaj ove biskupije', 'Añadir estas diócesis'],
  ['Search dioceses', 'ค้นหาสังฆมณฑล', 'Cerca diocesi', 'Tìm giáo phận', 'Traži biskupije', 'Buscar diócesis'],
  ['No dioceses yet. Add the first one with the form.', 'ยังไม่มีสังฆมณฑล เพิ่มแห่งแรกได้จากแบบฟอร์ม', 'Ancora nessuna diocesi. Aggiungi la prima con il modulo.', 'Chưa có giáo phận nào. Hãy thêm bằng biểu mẫu.', 'Još nema biskupija. Dodajte prvu pomoću obrasca.', 'Aún no hay diócesis. Añade la primera con el formulario.'],
  ['Username', 'ชื่อผู้ใช้', 'Nome utente', 'Tên người dùng', 'Korisničko ime', 'Usuario'],
  ['Asked for', 'ขอดูแล', 'Richiesta', 'Xin phụ trách', 'Zatraženo', 'Solicitó'],
  ['Status', 'สถานะ', 'Stato', 'Trạng thái', 'Status', 'Estado'],
  ['Looks after', 'ดูแล', 'Segue', 'Phụ trách', 'Brine o', 'Atiende'],
  ['Pending', 'รออนุมัติ', 'In attesa', 'Chờ duyệt', 'Na čekanju', 'Pendiente'],
  ['Approved', 'อนุมัติแล้ว', 'Approvato', 'Đã duyệt', 'Odobreno', 'Aprobado'],
  ['Declined', 'ไม่อนุมัติ', 'Rifiutato', 'Đã từ chối', 'Odbijeno', 'Rechazado'],
  ['Approve', 'อนุมัติ', 'Approva', 'Duyệt', 'Odobri', 'Aprobar'],
  ['Decline', 'ไม่อนุมัติ', 'Rifiuta', 'Từ chối', 'Odbij', 'Rechazar'],
  ['Remove access', 'ยกเลิกสิทธิ์', 'Revoca accesso', 'Thu hồi quyền', 'Ukloni pristup', 'Quitar acceso'],
  ['All dioceses (administrator)', 'ทุกแห่ง (แอดมิน)', 'Tutte le diocesi (amministratore)', 'Mọi giáo phận (quản trị viên)', 'Sve biskupije (administrator)', 'Todas las diócesis (administrador)'],
  ['Add a diocese…', 'เพิ่มแห่งที่ดูแล…', 'Aggiungi una diocesi…', 'Thêm giáo phận…', 'Dodaj biskupiju…', 'Añadir una diócesis…'],
  ['Add a diocese for {user}', 'เพิ่มแห่งที่ {user} ดูแล', 'Aggiungi una diocesi per {user}', 'Thêm giáo phận cho {user}', 'Dodaj biskupiju za: {user}', 'Añadir una diócesis para {user}'],
  ['Remove {diocese} from {user}', 'ยกเลิก {diocese} จาก {user}', 'Togli {diocese} a {user}', 'Gỡ {diocese} khỏi {user}', 'Ukloni {diocese} (voditelj: {user})', 'Quitar {diocese} a {user}'],
  ['Delete {name} and everyone on its list ({n})? This cannot be undone.', 'ลบ {name} และรายชื่อทั้งหมด {n} คนไหม? ลบแล้วกู้คืนไม่ได้', 'Eliminare {name} e tutte le persone in elenco ({n})? L’operazione è irreversibile.', 'Xóa {name} và mọi người trong danh sách ({n})? Không thể hoàn tác.', 'Izbrisati {name} i sve osobe s popisa ({n})? To se ne može poništiti.', '¿Eliminar {name} y a todas las personas de su lista ({n})? No se puede deshacer.'],
  ['Deleted: {name}', 'ลบ {name} แล้ว', 'Eliminato: {name}', 'Đã xóa: {name}', 'Izbrisano: {name}', 'Eliminado: {name}'],
  ['{user} no longer looks after {diocese}.', '{user} ไม่ได้ดูแล {diocese} แล้ว', '{user} non segue più {diocese}.', '{user} không còn phụ trách {diocese}.', '{user} više ne brine o: {diocese}.', '{user} ya no atiende {diocese}.'],
  ['{user} now looks after {diocese}.', '{user} ดูแล {diocese} แล้ว', '{user} ora segue {diocese}.', '{user} hiện phụ trách {diocese}.', '{user} sada brine o: {diocese}.', '{user} ahora atiende {diocese}.'],
  ['Remove access for {user}?', 'ยกเลิกสิทธิ์ของ {user} ไหม?', 'Revocare l’accesso a {user}?', 'Thu hồi quyền của {user}?', 'Ukloniti pristup za {user}?', '¿Quitar el acceso a {user}?'],
  ['Decline {user}?', 'ไม่อนุมัติ {user} ไหม?', 'Rifiutare {user}?', 'Từ chối {user}?', 'Odbiti {user}?', '¿Rechazar a {user}?'],
  ['Approved: {user}', 'อนุมัติ {user} แล้ว', 'Approvato: {user}', 'Đã duyệt: {user}', 'Odobreno: {user}', 'Aprobado: {user}'],
  ['Declined: {user}', 'ไม่อนุมัติ {user}', 'Rifiutato: {user}', 'Đã từ chối: {user}', 'Odbijeno: {user}', 'Rechazado: {user}'],

  // ── นำเข้า Excel / ตั้งแอดมิน ──
  ['Import from Excel', 'นำเข้าจาก Excel', 'Importa da Excel', 'Nhập từ Excel', 'Uvezi iz Excela', 'Importar desde Excel'],
  ['Add people from an .xlsx or .csv file. You can check every row before anything is saved.', 'เพิ่มรายชื่อจากไฟล์ .xlsx หรือ .csv ตรวจได้ทุกแถวก่อนบันทึก', 'Aggiungi persone da un file .xlsx o .csv. Puoi controllare ogni riga prima di salvare.', 'Thêm người từ tệp .xlsx hoặc .csv. Bạn có thể kiểm tra từng dòng trước khi lưu.', 'Dodajte osobe iz .xlsx ili .csv datoteke. Prije spremanja možete provjeriti svaki redak.', 'Añade personas desde un archivo .xlsx o .csv. Puedes revisar cada fila antes de guardar.'],
  ['Back to the lists', 'กลับไปหน้ารายชื่อ', 'Torna agli elenchi', 'Quay lại danh sách', 'Natrag na popise', 'Volver a las listas'],
  ['File', 'ไฟล์', 'File', 'Tệp', 'Datoteka', 'Archivo'],
  ['Diocese, if the file does not say', 'สังฆมณฑล (ถ้าในไฟล์ไม่ได้ระบุ)', 'Diocesi, se il file non la indica', 'Giáo phận, nếu tệp không ghi', 'Biskupija, ako nije u datoteci', 'Diócesis, si el archivo no la indica'],
  ['Group, if the file does not say', 'กลุ่ม (ถ้าในไฟล์ไม่ได้ระบุ)', 'Gruppo, se il file non lo indica', 'Nhóm, nếu tệp không ghi', 'Skupina, ako nije u datoteci', 'Grupo, si el archivo no lo indica'],
  ['The first row must be headings. “Roblox username” and “Position” are required; group, diocese, name and parish are optional. Columns can be in any order.', 'แถวแรกต้องเป็นหัวตาราง ต้องมี “ชื่อผู้ใช้ Roblox” และ “ตำแหน่ง” ส่วนกลุ่ม สังฆมณฑล ชื่อ และวัด ไม่บังคับ เรียงคอลัมน์อย่างไรก็ได้', 'La prima riga deve contenere le intestazioni. “Nome utente Roblox” e “Incarico” sono obbligatori; gruppo, diocesi, nome e parrocchia sono facoltativi. L’ordine delle colonne è libero.', 'Dòng đầu phải là tiêu đề. Bắt buộc có “Tên người dùng Roblox” và “Chức vụ”; nhóm, giáo phận, tên và giáo xứ là tùy chọn. Các cột có thể theo thứ tự bất kỳ.', 'Prvi redak moraju biti naslovi. Obavezni su “Roblox korisničko ime” i “Služba”; skupina, biskupija, ime i župa nisu obavezni. Redoslijed stupaca nije važan.', 'La primera fila debe tener los encabezados. “Usuario de Roblox” y “Cargo” son obligatorios; grupo, diócesis, nombre y parroquia son opcionales. Las columnas pueden ir en cualquier orden.'],
  ['Download an empty template', 'ดาวน์โหลดไฟล์เปล่าสำหรับกรอก', 'Scarica un modello vuoto', 'Tải mẫu trống', 'Preuzmi prazan predložak', 'Descargar una plantilla vacía'],
  ['Check before importing', 'ตรวจก่อนนำเข้า', 'Controlla prima di importare', 'Kiểm tra trước khi nhập', 'Provjerite prije uvoza', 'Revisa antes de importar'],
  ['Row', 'แถว', 'Riga', 'Dòng', 'Redak', 'Fila'],
  ['Result', 'ผลตรวจ', 'Esito', 'Kết quả', 'Rezultat', 'Resultado'],
  ['Choose…', 'เลือก…', 'Scegli…', 'Chọn…', 'Odaberite…', 'Elige…'],
  ['Problem', 'มีปัญหา', 'Problema', 'Có lỗi', 'Problem', 'Problema'],
  ['New', 'ใหม่', 'Nuovo', 'Mới', 'Novo', 'Nuevo'],
  ['Already on the list', 'มีอยู่แล้ว', 'Già in elenco', 'Đã có trong danh sách', 'Već na popisu', 'Ya en la lista'],
  ['Repeated in the file', 'ซ้ำในไฟล์', 'Ripetuto nel file', 'Trùng trong tệp', 'Ponovljeno u datoteci', 'Repetido en el archivo'],
  ['New: {a} · Skipped: {b} · Problems: {c}', 'ใหม่ {a} · ข้าม {b} · มีปัญหา {c}', 'Nuovi: {a} · Saltati: {b} · Problemi: {c}', 'Mới: {a} · Bỏ qua: {b} · Lỗi: {c}', 'Novo: {a} · Preskočeno: {b} · Problemi: {c}', 'Nuevos: {a} · Omitidos: {b} · Problemas: {c}'],
  ['Showing the first {n} of {total} rows.', 'แสดง {n} แถวแรกจาก {total} แถว', 'Prime {n} righe su {total}.', 'Hiển thị {n} dòng đầu trong {total} dòng.', 'Prikazano prvih {n} od {total} redaka.', 'Se muestran las primeras {n} de {total} filas.'],
  ['Import new people ({n})', 'นำเข้าคนใหม่ ({n})', 'Importa le nuove persone ({n})', 'Nhập người mới ({n})', 'Uvezi nove osobe ({n})', 'Importar personas nuevas ({n})'],
  ['Rows with problems that were not imported: {n}.', 'แถวที่มีปัญหาและไม่ได้นำเข้า: {n}', 'Righe con problemi non importate: {n}.', 'Số dòng lỗi không được nhập: {n}.', 'Retci s problemima koji nisu uvezeni: {n}.', 'Filas con problemas no importadas: {n}.'],
  ['this diocese is not on your list', 'ไม่พบสังฆมณฑลนี้ในแห่งที่คุณดูแล', 'questa diocesi non è tra le tue', 'giáo phận này không thuộc danh sách của bạn', 'ova biskupija nije na vašem popisu', 'esta diócesis no está en tu lista'],
  ['the diocese is missing', 'ไม่ได้ระบุสังฆมณฑล', 'manca la diocesi', 'thiếu giáo phận', 'nedostaje biskupija', 'falta la diócesis'],
  ['the group must be Clergy or Member', 'กลุ่มต้องเป็น พระสงฆ์ หรือ สมาชิก', 'il gruppo deve essere Clero o Membro', 'nhóm phải là Giáo sĩ hoặc Thành viên', 'skupina mora biti Klerici ili Član', 'el grupo debe ser Clero o Miembro'],
  ['Choose an .xlsx or .csv file. Save older .xls files as .xlsx first.', 'เลือกไฟล์ .xlsx หรือ .csv ถ้าเป็น .xls รุ่นเก่าให้บันทึกเป็น .xlsx ก่อน', 'Scegli un file .xlsx o .csv. Salva prima i vecchi file .xls come .xlsx.', 'Hãy chọn tệp .xlsx hoặc .csv. Tệp .xls cũ cần lưu thành .xlsx trước.', 'Odaberite .xlsx ili .csv datoteku. Starije .xls datoteke najprije spremite kao .xlsx.', 'Elige un archivo .xlsx o .csv. Guarda antes los .xls antiguos como .xlsx.'],
  ['That file is larger than 5 MB. Split it into smaller files.', 'ไฟล์ใหญ่เกิน 5 MB แบ่งเป็นไฟล์เล็กลงก่อน', 'Il file supera i 5 MB. Dividilo in file più piccoli.', 'Tệp lớn hơn 5 MB. Hãy chia thành các tệp nhỏ hơn.', 'Datoteka je veća od 5 MB. Podijelite je na manje.', 'El archivo supera los 5 MB. Divídelo en archivos más pequeños.'],
  ['That file could not be read. Open it in Excel, save it as .xlsx and try again.', 'อ่านไฟล์นี้ไม่ได้ เปิดใน Excel แล้วบันทึกเป็น .xlsx ก่อนลองใหม่', 'Impossibile leggere il file. Aprilo in Excel, salvalo come .xlsx e riprova.', 'Không đọc được tệp. Hãy mở bằng Excel, lưu thành .xlsx rồi thử lại.', 'Datoteku nije moguće pročitati. Otvorite je u Excelu, spremite kao .xlsx i pokušajte ponovno.', 'No se pudo leer el archivo. Ábrelo en Excel, guárdalo como .xlsx e inténtalo de nuevo.'],
  ['That file has too many rows. The limit is {n}.', 'ไฟล์มีแถวมากเกินไป สูงสุด {n} แถว', 'Il file ha troppe righe. Il limite è {n}.', 'Tệp có quá nhiều dòng. Giới hạn là {n}.', 'Datoteka ima previše redaka. Ograničenje je {n}.', 'El archivo tiene demasiadas filas. El límite es {n}.'],
  ['No column called “Roblox username” was found. Add a heading row, or start from the template.', 'ไม่พบคอลัมน์ “ชื่อผู้ใช้ Roblox” เพิ่มแถวหัวตาราง หรือใช้ไฟล์เปล่าที่ให้ดาวน์โหลด', 'Colonna “Nome utente Roblox” non trovata. Aggiungi le intestazioni o parti dal modello.', 'Không tìm thấy cột “Tên người dùng Roblox”. Hãy thêm dòng tiêu đề hoặc dùng mẫu có sẵn.', 'Nije pronađen stupac “Roblox korisničko ime”. Dodajte naslove ili krenite od predloška.', 'No se encontró la columna “Usuario de Roblox”. Añade encabezados o usa la plantilla.'],
  ['The file has headings but no people.', 'ไฟล์มีแต่หัวตาราง ยังไม่มีรายชื่อ', 'Il file contiene solo le intestazioni, nessuna persona.', 'Tệp chỉ có tiêu đề, chưa có người nào.', 'Datoteka ima naslove, ali nema osoba.', 'El archivo tiene encabezados, pero ninguna persona.'],
  ['This is you', 'บัญชีของคุณ', 'Sei tu', 'Đây là bạn', 'Ovo ste vi', 'Eres tú'],
  ['Make administrator', 'ตั้งเป็นแอดมิน', 'Rendi amministratore', 'Đặt làm quản trị viên', 'Postavi za administratora', 'Hacer administrador'],
  ['Remove as administrator', 'ถอดจากแอดมิน', 'Togli da amministratore', 'Gỡ quyền quản trị viên', 'Ukloni kao administratora', 'Quitar como administrador'],
  ['Make {user} an administrator? They will be able to change every diocese, every list and other administrators.', 'ตั้ง {user} เป็นแอดมินไหม? จะแก้ได้ทุกสังฆมณฑล ทุกรายชื่อ และเปลี่ยนสิทธิ์แอดมินคนอื่นได้', 'Rendere {user} amministratore? Potrà modificare ogni diocesi, ogni elenco e gli altri amministratori.', 'Đặt {user} làm quản trị viên? Người này sẽ sửa được mọi giáo phận, mọi danh sách và các quản trị viên khác.', 'Postaviti {user} za administratora? Moći će mijenjati sve biskupije, popise i druge administratore.', '¿Hacer administrador a {user}? Podrá cambiar todas las diócesis, las listas y a otros administradores.'],
  ['Remove {user} as administrator? They will stay an approved manager.', 'ถอด {user} จากแอดมินไหม? จะยังเป็นผู้ดูแลที่อนุมัติแล้วอยู่', 'Togliere {user} da amministratore? Resterà un responsabile approvato.', 'Gỡ quyền quản trị viên của {user}? Người này vẫn là người phụ trách đã duyệt.', 'Ukloniti {user} kao administratora? Ostat će odobreni voditelj.', '¿Quitar a {user} como administrador? Seguirá siendo responsable aprobado.'],
  ['{user} is now an administrator.', '{user} เป็นแอดมินแล้ว', '{user} ora è amministratore.', '{user} hiện là quản trị viên.', '{user} je sada administrator.', '{user} ahora es administrador.'],
  ['{user} is no longer an administrator.', '{user} ไม่ได้เป็นแอดมินแล้ว', '{user} non è più amministratore.', '{user} không còn là quản trị viên.', '{user} više nije administrator.', '{user} ya no es administrador.'],

  // ── ประวัติ / บัญชี / ตรา ──
  ['History', 'ประวัติ', 'Cronologia', 'Lịch sử', 'Povijest', 'Historial'],
  ['Who changed what, newest first. No one can edit or delete these entries here.', 'ใครแก้อะไร เรียงจากใหม่ไปเก่า ไม่มีใครแก้หรือลบประวัติในเว็บนี้ได้', 'Chi ha modificato cosa, dal più recente. Nessuno può modificare o eliminare queste voci qui.', 'Ai đã thay đổi gì, mới nhất trước. Không ai có thể sửa hay xóa các mục này tại đây.', 'Tko je što promijenio, najnovije prvo. Ovdje nitko ne može urediti ni izbrisati te zapise.', 'Quién cambió qué, lo más reciente primero. Nadie puede editar ni borrar estas entradas aquí.'],
  ['When', 'เมื่อไร', 'Quando', 'Khi nào', 'Kada', 'Cuándo'],
  ['Who', 'ใคร', 'Chi', 'Ai', 'Tko', 'Quién'],
  ['Change', 'สิ่งที่เปลี่ยน', 'Modifica effettuata', 'Thay đổi', 'Promjena', 'Cambio'],
  ['Show older changes', 'ดูประวัติเก่ากว่านี้', 'Mostra modifiche precedenti', 'Xem thay đổi cũ hơn', 'Prikaži starije promjene', 'Ver cambios anteriores'],
  ['Nothing has been changed yet.', 'ยังไม่มีประวัติ', 'Ancora nessuna modifica.', 'Chưa có thay đổi nào.', 'Još nema promjena.', 'Aún no hay cambios.'],
  ['All', 'ทั้งหมด', 'Tutte', 'Tất cả', 'Sve', 'Todas'],
  ['Added {name}', 'เพิ่ม {name}', 'Ha aggiunto {name}', 'Đã thêm {name}', 'Dodavanje: {name}', 'Añadió a {name}'],
  ['Added {n} people: {names}', 'เพิ่ม {n} คน: {names}', 'Ha aggiunto {n} persone: {names}', 'Đã thêm {n} người: {names}', 'Dodano osoba ({n}): {names}', 'Añadió {n} personas: {names}'],
  ['Changed {name}', 'แก้ไขข้อมูล {name}', 'Ha modificato {name}', 'Đã sửa {name}', 'Izmjena: {name}', 'Cambió a {name}'],
  ['Removed {name}', 'ลบ {name} ออก', 'Ha rimosso {name}', 'Đã xóa {name}', 'Uklanjanje: {name}', 'Quitó a {name}'],
  ['Added the diocese', 'เพิ่มสังฆมณฑลนี้', 'Ha aggiunto la diocesi', 'Đã thêm giáo phận', 'Dodana biskupija', 'Añadió la diócesis'],
  ['Changed the diocese', 'แก้ไขข้อมูลสังฆมณฑล', 'Ha modificato la diocesi', 'Đã sửa giáo phận', 'Izmijenjena biskupija', 'Cambió la diócesis'],
  ['Deleted the diocese and its list ({n})', 'ลบสังฆมณฑลและรายชื่อ {n} คน', 'Ha eliminato la diocesi e il suo elenco ({n})', 'Đã xóa giáo phận và danh sách ({n})', 'Izbrisana biskupija i njezin popis ({n})', 'Eliminó la diócesis y su lista ({n})'],
  ['Changed the crest', 'เปลี่ยนตรา', 'Ha cambiato lo stemma', 'Đã đổi huy hiệu', 'Promijenjen grb', 'Cambió el escudo'],
  ['Removed the crest', 'เอาตราออก', 'Ha rimosso lo stemma', 'Đã gỡ huy hiệu', 'Uklonjen grb', 'Quitó el escudo'],
  ['Made {name} a manager here', 'ให้ {name} ดูแลแห่งนี้', 'Ha reso {name} responsabile qui', 'Đã giao {name} phụ trách nơi này', 'Novi voditelj: {name}', 'Hizo a {name} responsable aquí'],
  ['{name} is no longer a manager here', '{name} ไม่ได้ดูแลแห่งนี้แล้ว', '{name} non è più responsabile qui', '{name} không còn phụ trách nơi này', '{name} više nije voditelj ovdje', '{name} ya no es responsable aquí'],
  ['Approved the account of {name}', 'อนุมัติบัญชี {name}', 'Ha approvato l’account di {name}', 'Đã duyệt tài khoản {name}', 'Odobren račun: {name}', 'Aprobó la cuenta de {name}'],
  ['Declined the account of {name}', 'ไม่อนุมัติหรือยกเลิกสิทธิ์บัญชี {name}', 'Ha rifiutato l’account di {name}', 'Đã từ chối tài khoản {name}', 'Odbijen račun: {name}', 'Rechazó la cuenta de {name}'],
  ['Made {name} an administrator', 'ตั้ง {name} เป็นแอดมิน', 'Ha reso {name} amministratore', 'Đã đặt {name} làm quản trị viên', 'Novi administrator: {name}', 'Hizo administrador a {name}'],
  ['Removed {name} as administrator', 'ถอด {name} จากแอดมิน', 'Ha tolto {name} da amministratore', 'Đã gỡ quyền quản trị viên của {name}', 'Uklonjen administrator: {name}', 'Quitó a {name} como administrador'],
  ['Reset the password of {name}', 'รีเซ็ตรหัสผ่านของ {name}', 'Ha reimpostato la password di {name}', 'Đã đặt lại mật khẩu của {name}', 'Ponovno postavljena lozinka: {name}', 'Restableció la contraseña de {name}'],
  ['Your account', 'บัญชีของฉัน', 'Il tuo account', 'Tài khoản của bạn', 'Vaš račun', 'Tu cuenta'],
  ['Change your password', 'เปลี่ยนรหัสผ่าน', 'Cambia la tua password', 'Đổi mật khẩu của bạn', 'Promijenite lozinku', 'Cambia tu contraseña'],
  ['Change password', 'บันทึกรหัสใหม่', 'Cambia password', 'Đổi mật khẩu', 'Promijeni lozinku', 'Cambiar contraseña'],
  ['Current password', 'รหัสผ่านปัจจุบัน', 'Password attuale', 'Mật khẩu hiện tại', 'Trenutačna lozinka', 'Contraseña actual'],
  ['New password', 'รหัสผ่านใหม่', 'Nuova password', 'Mật khẩu mới', 'Nova lozinka', 'Contraseña nueva'],
  ['Fill in all three password fields.', 'กรอกรหัสผ่านให้ครบทั้งสามช่อง', 'Compila tutti e tre i campi password.', 'Hãy điền cả ba ô mật khẩu.', 'Ispunite sva tri polja za lozinku.', 'Completa los tres campos de contraseña.'],
  ['Choose a password that is different from the current one.', 'ตั้งรหัสใหม่ให้ต่างจากรหัสปัจจุบัน', 'Scegli una password diversa da quella attuale.', 'Hãy chọn mật khẩu khác mật khẩu hiện tại.', 'Odaberite lozinku različitu od trenutačne.', 'Elige una contraseña distinta de la actual.'],
  ['The current password is not right.', 'รหัสผ่านปัจจุบันไม่ถูกต้อง', 'La password attuale non è corretta.', 'Mật khẩu hiện tại không đúng.', 'Trenutačna lozinka nije točna.', 'La contraseña actual no es correcta.'],
  ['Your password was changed.', 'เปลี่ยนรหัสผ่านแล้ว', 'La password è stata cambiata.', 'Đã đổi mật khẩu.', 'Lozinka je promijenjena.', 'Tu contraseña se cambió.'],
  ['An administrator reset your password. Choose a new one to continue; the current password is the temporary one you were given.', 'แอดมินรีเซ็ตรหัสผ่านให้คุณแล้ว ตั้งรหัสใหม่ก่อนใช้งานต่อ โดยช่องรหัสผ่านปัจจุบันให้ใส่รหัสชั่วคราวที่ได้รับ', 'Un amministratore ha reimpostato la tua password. Scegline una nuova per continuare; quella attuale è la password temporanea che hai ricevuto.', 'Quản trị viên đã đặt lại mật khẩu của bạn. Hãy chọn mật khẩu mới để tiếp tục; mật khẩu hiện tại là mật khẩu tạm bạn đã nhận.', 'Administrator je ponovno postavio vašu lozinku. Za nastavak odaberite novu; trenutačna je privremena lozinka koju ste dobili.', 'Un administrador restableció tu contraseña. Elige una nueva para continuar; la actual es la temporal que recibiste.'],
  ['Crest', 'ตราประจำสังฆมณฑล', 'Stemma', 'Huy hiệu', 'Grb', 'Escudo'],
  ['Choose an image', 'เลือกรูป', 'Scegli un’immagine', 'Chọn hình', 'Odaberi sliku', 'Elegir una imagen'],
  ['Remove crest', 'เอาตราออก', 'Rimuovi stemma', 'Gỡ huy hiệu', 'Ukloni grb', 'Quitar escudo'],
  ['PNG, JPG or WebP. Everyone can see it. Use only images your community may use.', 'PNG, JPG หรือ WebP ทุกคนเห็นได้ ใช้เฉพาะรูปที่ชุมชนมีสิทธิ์ใช้', 'PNG, JPG o WebP. È visibile a tutti. Usa solo immagini che la comunità può utilizzare.', 'PNG, JPG hoặc WebP. Mọi người đều thấy. Chỉ dùng hình mà cộng đồng được phép dùng.', 'PNG, JPG ili WebP. Vide ga svi. Koristite samo slike koje zajednica smije koristiti.', 'PNG, JPG o WebP. Todos pueden verlo. Usa solo imágenes que tu comunidad pueda utilizar.'],
  ['That file is not an image this browser can open.', 'เปิดไฟล์นี้เป็นรูปไม่ได้', 'Il file non è un’immagine apribile da questo browser.', 'Trình duyệt không mở được tệp này dưới dạng hình.', 'Datoteka nije slika koju ovaj preglednik može otvoriti.', 'El archivo no es una imagen que este navegador pueda abrir.'],
  ['That image is larger than 10 MB. Choose a smaller one.', 'รูปใหญ่เกิน 10 MB เลือกรูปที่เล็กลง', 'L’immagine supera i 10 MB. Scegline una più piccola.', 'Hình lớn hơn 10 MB. Hãy chọn hình nhỏ hơn.', 'Slika je veća od 10 MB. Odaberite manju.', 'La imagen supera los 10 MB. Elige una más pequeña.'],
  ['The crest was saved.', 'บันทึกตราแล้ว', 'Lo stemma è stato salvato.', 'Đã lưu huy hiệu.', 'Grb je spremljen.', 'El escudo se guardó.'],
  ['The crest was removed.', 'เอาตราออกแล้ว', 'Lo stemma è stato rimosso.', 'Đã gỡ huy hiệu.', 'Grb je uklonjen.', 'El escudo se quitó.'],
  ['Remove the crest of {name}?', 'เอาตราของ {name} ออกไหม?', 'Rimuovere lo stemma di {name}?', 'Gỡ huy hiệu của {name}?', 'Ukloniti grb: {name}?', '¿Quitar el escudo de {name}?'],
  ['Reset password', 'รีเซ็ตรหัสผ่าน', 'Reimposta password', 'Đặt lại mật khẩu', 'Ponovno postavi lozinku', 'Restablecer contraseña'],
  ['Reset the password of {user}? Their current password will stop working and they will be logged out.', 'รีเซ็ตรหัสผ่านของ {user} ไหม? รหัสเดิมจะใช้ไม่ได้ และจะถูกออกจากระบบ', 'Reimpostare la password di {user}? Quella attuale non funzionerà più e l’utente verrà disconnesso.', 'Đặt lại mật khẩu của {user}? Mật khẩu hiện tại sẽ không dùng được nữa và họ sẽ bị đăng xuất.', 'Ponovno postaviti lozinku za {user}? Trenutačna više neće vrijediti i korisnik će biti odjavljen.', '¿Restablecer la contraseña de {user}? La actual dejará de funcionar y se cerrará su sesión.'],
  ['Temporary password for {user}:', 'รหัสชั่วคราวของ {user}:', 'Password temporanea per {user}:', 'Mật khẩu tạm của {user}:', 'Privremena lozinka za {user}:', 'Contraseña temporal de {user}:'],
  ['It is shown only once. Send it privately; they must choose a new password when they log in.', 'แสดงครั้งเดียว ส่งให้เจ้าตัวทางข้อความส่วนตัว เมื่อล็อกอินแล้วต้องตั้งรหัสใหม่', 'Viene mostrata una sola volta. Inviala in privato; all’accesso dovrà sceglierne una nuova.', 'Chỉ hiển thị một lần. Hãy gửi riêng; họ phải chọn mật khẩu mới khi đăng nhập.', 'Prikazuje se samo jednom. Pošaljite je privatno; pri prijavi korisnik mora odabrati novu.', 'Se muestra una sola vez. Envíala en privado; al iniciar sesión deberá elegir una nueva.'],
  ['Copy', 'คัดลอก', 'Copia', 'Sao chép', 'Kopiraj', 'Copiar'],
  ['Copied.', 'คัดลอกแล้ว', 'Copiata.', 'Đã sao chép.', 'Kopirano.', 'Copiada.'],
  ['It could not be copied. Select the password and copy it yourself.', 'คัดลอกไม่ได้ เลือกรหัสแล้วคัดลอกเอง', 'Impossibile copiarla. Selezionala e copiala manualmente.', 'Không sao chép được. Hãy chọn mật khẩu và tự sao chép.', 'Kopiranje nije uspjelo. Označite lozinku i kopirajte je sami.', 'No se pudo copiar. Selecciona la contraseña y cópiala tú.'],

  // ── ข้อผิดพลาด ──
  ['The database is not up to date. The site owner must run supabase/schema.sql in the Supabase SQL Editor.', 'ฐานข้อมูลยังไม่อัปเดต เจ้าของเว็บต้องรัน supabase/schema.sql ใน Supabase SQL Editor', 'Il database non è aggiornato. Il proprietario del sito deve eseguire supabase/schema.sql nel SQL Editor di Supabase.', 'Cơ sở dữ liệu chưa được cập nhật. Chủ trang phải chạy supabase/schema.sql trong Supabase SQL Editor.', 'Baza podataka nije ažurirana. Vlasnik stranice mora pokrenuti supabase/schema.sql u Supabase SQL Editoru.', 'La base de datos no está actualizada. El dueño del sitio debe ejecutar supabase/schema.sql en el SQL Editor de Supabase.'],
  ['You do not have permission to do this.', 'คุณไม่มีสิทธิ์ทำรายการนี้', 'Non hai il permesso di farlo.', 'Bạn không có quyền thực hiện việc này.', 'Nemate dopuštenje za ovo.', 'No tienes permiso para hacer esto.'],
  ['That name is already on the list.', 'ชื่อนี้มีอยู่ในรายชื่อแล้ว', 'Questo nome è già in elenco.', 'Tên này đã có trong danh sách.', 'To je ime već na popisu.', 'Ese nombre ya está en la lista.'],
  ['The server could not be reached. Check your connection and try again.', 'ติดต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่', 'Impossibile raggiungere il server. Controlla la connessione e riprova.', 'Không kết nối được máy chủ. Hãy kiểm tra mạng và thử lại.', 'Poslužitelj nije dostupan. Provjerite vezu i pokušajte ponovno.', 'No se pudo contactar con el servidor. Comprueba tu conexión e inténtalo de nuevo.'],
  ['This site is not connected to a database yet. The site owner must fill in js/config.js.', 'เว็บนี้ยังไม่ได้เชื่อมฐานข้อมูล เจ้าของเว็บต้องใส่ค่าใน js/config.js', 'Il sito non è ancora collegato a un database. Il proprietario deve compilare js/config.js.', 'Trang này chưa kết nối cơ sở dữ liệu. Chủ trang phải điền js/config.js.', 'Stranica još nije povezana s bazom podataka. Vlasnik mora ispuniti js/config.js.', 'El sitio aún no está conectado a una base de datos. El dueño debe completar js/config.js.'],

  // ── ล็อกอิน / สมัคร ──
  ['Log in', 'เข้าสู่ระบบ', 'Accedi', 'Đăng nhập', 'Prijava', 'Iniciar sesión'],
  ['Logging in…', 'กำลังเข้าสู่ระบบ…', 'Accesso in corso…', 'Đang đăng nhập…', 'Prijava u tijeku…', 'Iniciando sesión…'],
  ['View the dioceses', 'ดูรายชื่อสังฆมณฑล', 'Vedi le diocesi', 'Xem các giáo phận', 'Pogledaj biskupije', 'Ver las diócesis'],
  ['Welcome back', 'ยินดีต้อนรับ', 'Bentornato', 'Chào mừng trở lại', 'Dobro došli', 'Te damos la bienvenida'],
  ['Log in to keep your diocese’s list up to date.', 'เข้าสู่ระบบเพื่อดูแลรายชื่อของสังฆมณฑลคุณ', 'Accedi per tenere aggiornato l’elenco della tua diocesi.', 'Đăng nhập để cập nhật danh sách của giáo phận.', 'Prijavite se kako biste ažurirali popis svoje biskupije.', 'Inicia sesión para mantener al día la lista de tu diócesis.'],
  ['Password', 'รหัสผ่าน', 'Password', 'Mật khẩu', 'Lozinka', 'Contraseña'],
  ['Show', 'แสดง', 'Mostra', 'Hiện', 'Prikaži', 'Mostrar'],
  ['Hide', 'ซ่อน', 'Nascondi', 'Ẩn', 'Sakrij', 'Ocultar'],
  ['Remember my username', 'จำชื่อผู้ใช้ของฉัน', 'Ricorda il mio nome utente', 'Nhớ tên người dùng', 'Zapamti moje korisničko ime', 'Recordar mi usuario'],
  ['Looking after a diocese?', 'ดูแลสังฆมณฑลอยู่ใช่ไหม?', 'Segui una diocesi?', 'Bạn phụ trách một giáo phận?', 'Brinete o biskupiji?', '¿Atiendes una diócesis?'],
  ['Request an account', 'ขอสมัครบัญชี', 'Richiedi un account', 'Yêu cầu tài khoản', 'Zatraži račun', 'Solicitar una cuenta'],
  ['Forgot your password? Ask an administrator to reset it.', 'ลืมรหัสผ่าน? แจ้งแอดมินให้รีเซ็ตให้', 'Password dimenticata? Chiedi a un amministratore di reimpostarla.', 'Quên mật khẩu? Hãy nhờ quản trị viên đặt lại.', 'Zaboravili ste lozinku? Zamolite administratora da je ponovno postavi.', '¿Olvidaste tu contraseña? Pide a un administrador que la restablezca.'],
  ['Enter your username and password.', 'กรอกชื่อผู้ใช้และรหัสผ่าน', 'Inserisci nome utente e password.', 'Nhập tên người dùng và mật khẩu.', 'Unesite korisničko ime i lozinku.', 'Escribe tu usuario y contraseña.'],
  ['That username or password is not right.', 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', 'Nome utente o password non corretti.', 'Tên người dùng hoặc mật khẩu không đúng.', 'Korisničko ime ili lozinka nisu točni.', 'El usuario o la contraseña no son correctos.'],
  ['Your account request was declined. Contact an administrator if you think this is a mistake.', 'คำขอสมัครไม่ได้รับอนุมัติ หากคิดว่าผิดพลาดโปรดติดต่อแอดมิน', 'La tua richiesta è stata rifiutata. Se pensi sia un errore, contatta un amministratore.', 'Yêu cầu tài khoản đã bị từ chối. Nếu cho rằng có nhầm lẫn, hãy liên hệ quản trị viên.', 'Vaš je zahtjev odbijen. Ako mislite da je riječ o pogrešci, obratite se administratoru.', 'Tu solicitud fue rechazada. Si crees que es un error, contacta con un administrador.'],
  ['Your account is waiting for an administrator to approve it. Try again later.', 'บัญชีของคุณรอแอดมินอนุมัติอยู่ ลองใหม่ภายหลัง', 'Il tuo account attende l’approvazione di un amministratore. Riprova più tardi.', 'Tài khoản đang chờ quản trị viên duyệt. Hãy thử lại sau.', 'Vaš račun čeka odobrenje administratora. Pokušajte kasnije.', 'Tu cuenta está pendiente de aprobación. Inténtalo más tarde.'],
  ['Sending your request…', 'กำลังส่งคำขอ…', 'Invio della richiesta…', 'Đang gửi yêu cầu…', 'Slanje zahtjeva…', 'Enviando tu solicitud…'],
  ['An administrator approves every new manager and assigns their diocese.', 'แอดมินจะอนุมัติผู้ดูแลใหม่ทุกคนและกำหนดสังฆมณฑลให้', 'Un amministratore approva ogni nuovo responsabile e gli assegna la diocesi.', 'Quản trị viên duyệt từng người phụ trách mới và giao giáo phận cho họ.', 'Administrator odobrava svakog novog voditelja i dodjeljuje mu biskupiju.', 'Un administrador aprueba a cada nuevo responsable y le asigna su diócesis.'],
  ['3–20 characters: letters, numbers or underscore.', '3–20 ตัว: ตัวอักษรอังกฤษ ตัวเลข หรือ _', '3–20 caratteri: lettere, numeri o trattino basso.', '3–20 ký tự: chữ cái, số hoặc dấu gạch dưới.', '3–20 znakova: slova, brojevi ili podvlaka.', '3–20 caracteres: letras, números o guion bajo.'],
  ['At least 6 characters.', 'อย่างน้อย 6 ตัวอักษร', 'Almeno 6 caratteri.', 'Ít nhất 6 ký tự.', 'Najmanje 6 znakova.', 'Al menos 6 caracteres.'],
  ['Weak. A longer password is harder to guess.', 'เดาง่าย ใช้รหัสที่ยาวกว่านี้จะปลอดภัยขึ้น', 'Debole. Una password più lunga è più difficile da indovinare.', 'Yếu. Mật khẩu dài hơn sẽ khó đoán hơn.', 'Slaba. Dulju je lozinku teže pogoditi.', 'Débil. Una contraseña más larga es más difícil de adivinar.'],
  ['Good.', 'ดี', 'Buona.', 'Tốt.', 'Dobra.', 'Buena.'],
  ['Strong.', 'ปลอดภัยมาก', 'Forte.', 'Mạnh.', 'Jaka.', 'Fuerte.'],
  ['Confirm password', 'ยืนยันรหัสผ่าน', 'Conferma password', 'Xác nhận mật khẩu', 'Potvrdi lozinku', 'Confirmar contraseña'],
  ['Diocese you look after', 'สังฆมณฑลที่คุณดูแล', 'Diocesi che segui', 'Giáo phận bạn phụ trách', 'Biskupija o kojoj brinete', 'Diócesis que atiendes'],
  ['If you look after several, separate them with commas.', 'ถ้าดูแลหลายแห่ง คั่นด้วยเครื่องหมายจุลภาค', 'Se ne segui più di una, separale con virgole.', 'Nếu phụ trách nhiều nơi, hãy ngăn cách bằng dấu phẩy.', 'Ako ih je više, odvojite ih zarezima.', 'Si atiendes varias, sepáralas con comas.'],
  ['Discord username', 'ชื่อผู้ใช้ Discord', 'Nome utente Discord', 'Tên người dùng Discord', 'Discord korisničko ime', 'Usuario de Discord'],
  ['Helps administrators reach you.', 'ช่วยให้แอดมินติดต่อคุณได้', 'Aiuta gli amministratori a contattarti.', 'Giúp quản trị viên liên hệ với bạn.', 'Pomaže administratorima da vas kontaktiraju.', 'Ayuda a los administradores a contactarte.'],
  ['I will use this portal in good faith and follow the community’s rules.', 'ฉันจะใช้เว็บนี้ด้วยความสุจริตและทำตามกฎของชุมชน', 'Userò questo portale in buona fede e rispetterò le regole della comunità.', 'Tôi sẽ sử dụng trang này một cách thiện chí và tuân thủ nội quy cộng đồng.', 'Koristit ću ovaj portal u dobroj vjeri i poštovati pravila zajednice.', 'Usaré este portal de buena fe y seguiré las normas de la comunidad.'],
  ['Send request', 'ส่งคำขอ', 'Invia richiesta', 'Gửi yêu cầu', 'Pošalji zahtjev', 'Enviar solicitud'],
  ['Sending…', 'กำลังส่ง…', 'Invio…', 'Đang gửi…', 'Slanje…', 'Enviando…'],
  ['Already approved?', 'อนุมัติแล้วใช่ไหม?', 'Già approvato?', 'Đã được duyệt?', 'Već ste odobreni?', '¿Ya tienes aprobación?'],
  ['Request sent', 'ส่งคำขอแล้ว', 'Richiesta inviata', 'Đã gửi yêu cầu', 'Zahtjev je poslan', 'Solicitud enviada'],
  ['An administrator will review your account. Try logging in later; you can fill in your list once you are approved.', 'แอดมินจะตรวจสอบบัญชีของคุณ ลองเข้าสู่ระบบภายหลัง เมื่ออนุมัติแล้วจะกรอกรายชื่อได้', 'Un amministratore esaminerà il tuo account. Prova ad accedere più tardi: dopo l’approvazione potrai compilare l’elenco.', 'Quản trị viên sẽ xem xét tài khoản của bạn. Hãy thử đăng nhập sau; khi được duyệt, bạn có thể nhập danh sách.', 'Administrator će pregledati vaš račun. Pokušajte se prijaviti kasnije; nakon odobrenja možete ispuniti popis.', 'Un administrador revisará tu cuenta. Intenta iniciar sesión más tarde; cuando te aprueben podrás completar tu lista.'],
  ['Go to log in', 'ไปหน้าเข้าสู่ระบบ', 'Vai all’accesso', 'Đến trang đăng nhập', 'Idi na prijavu', 'Ir a iniciar sesión'],
  ['Fill in your username and both password fields.', 'กรอกชื่อผู้ใช้และรหัสผ่านทั้งสองช่อง', 'Compila il nome utente ed entrambi i campi password.', 'Hãy điền tên người dùng và cả hai ô mật khẩu.', 'Ispunite korisničko ime i oba polja za lozinku.', 'Completa tu usuario y los dos campos de contraseña.'],
  ['Usernames are 3–20 characters: letters, numbers or underscore.', 'ชื่อผู้ใช้ต้องมี 3–20 ตัว: ตัวอักษรอังกฤษ ตัวเลข หรือ _', 'Il nome utente ha 3–20 caratteri: lettere, numeri o trattino basso.', 'Tên người dùng gồm 3–20 ký tự: chữ cái, số hoặc dấu gạch dưới.', 'Korisničko ime ima 3–20 znakova: slova, brojevi ili podvlaka.', 'El usuario tiene 3–20 caracteres: letras, números o guion bajo.'],
  ['Use a password of at least 6 characters.', 'ใช้รหัสผ่านอย่างน้อย 6 ตัวอักษร', 'Usa una password di almeno 6 caratteri.', 'Dùng mật khẩu ít nhất 6 ký tự.', 'Upotrijebite lozinku od najmanje 6 znakova.', 'Usa una contraseña de al menos 6 caracteres.'],
  ['The two passwords are different. Type them again.', 'รหัสผ่านสองช่องไม่ตรงกัน พิมพ์ใหม่อีกครั้ง', 'Le due password sono diverse. Riscrivile.', 'Hai mật khẩu không khớp. Hãy nhập lại.', 'Lozinke se razlikuju. Upišite ih ponovno.', 'Las contraseñas no coinciden. Escríbelas de nuevo.'],
  ['Enter the diocese you look after.', 'กรอกสังฆมณฑลที่คุณดูแล', 'Inserisci la diocesi che segui.', 'Nhập giáo phận bạn phụ trách.', 'Unesite biskupiju o kojoj brinete.', 'Escribe la diócesis que atiendes.'],
  ['Tick the box to confirm you will follow the community rules.', 'ติ๊กช่องเพื่อยืนยันว่าจะทำตามกฎของชุมชน', 'Spunta la casella per confermare che rispetterai le regole.', 'Đánh dấu vào ô để xác nhận bạn sẽ tuân thủ nội quy.', 'Označite kućicu kako biste potvrdili da ćete poštovati pravila.', 'Marca la casilla para confirmar que seguirás las normas.'],
  ['That username is already taken. Choose another one.', 'ชื่อผู้ใช้นี้มีคนใช้แล้ว เลือกชื่ออื่น', 'Questo nome utente è già in uso. Scegline un altro.', 'Tên người dùng này đã có người dùng. Hãy chọn tên khác.', 'To je korisničko ime zauzeto. Odaberite drugo.', 'Ese usuario ya está en uso. Elige otro.']
];

const LANG_KEY = 'diocese_registry_lang';
const LANG = (() => {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (_) {}
  return [saved, ...(navigator.languages || [])].map(l => String(l || '').slice(0, 2).toLowerCase())
    .find(l => Object.hasOwn(LANGS, l)) || 'en';
})();

const DICT = new Map(STRINGS.map(row => [row[0], row[Object.keys(LANGS).indexOf(LANG)] || row[0]]));

/** แปลข้อความ แล้วแทน {name} ด้วยค่าใน vars */
function t(text, vars = {}) {
  return (DICT.get(text) || text).replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
}

/* ─── ค่าที่เก็บในฐานข้อมูลเป็นอังกฤษ แต่แสดง/พิมพ์ได้ทุกภาษา ─── */

/* เรียงจากสูงไปต่ำ — ใช้ทั้งเมนูเลือกตำแหน่งและการเรียงรายชื่อ; for = กลุ่มที่เลือกหมวดนี้ได้ */
const POSITION_GROUPS = [
  { title: 'Pope', for: 'clergy', romeOnly: true, positions: ['Pope', 'Pope Emeritus'] },
  { title: 'Cardinals', for: 'clergy', positions: ['Dean of the College of Cardinals', 'Cardinal Bishop', 'Cardinal Priest', 'Cardinal Deacon', 'Cardinal'] },
  { title: 'Bishops', for: 'clergy', positions: ['Patriarch', 'Major Archbishop', 'Metropolitan Archbishop', 'Archbishop', 'Coadjutor Archbishop', 'Archbishop Emeritus', 'Archeparch', 'Eparch', 'Bishop', 'Coadjutor Bishop', 'Auxiliary Bishop', 'Titular Bishop', 'Bishop Emeritus'] },
  { title: 'Governance', for: 'clergy', positions: ['Apostolic Nuncio', 'Apostolic Administrator', 'Diocesan Administrator', 'Ordinary', 'Apostolic Vicar', 'Apostolic Prefect', 'Territorial Abbot', 'Abbot', 'Prior', 'Vicar General', 'Episcopal Vicar', 'Judicial Vicar', 'Chancellor', 'Vicar Forane', 'Cathedral Rector', 'Canon', 'Master of Ceremonies'] },
  { title: 'Priests', for: 'clergy', positions: ['Protonotary Apostolic', 'Prelate of Honour', 'Chaplain of His Holiness', 'Monsignor', 'Parish Priest', 'Parish Administrator', 'Parochial Vicar', 'Chaplain', 'Religious Priest', 'Priest'] },
  { title: 'Deacons', for: 'clergy', positions: ['Transitional Deacon', 'Permanent Deacon', 'Deacon'] },
  { title: 'Seminary', for: 'clergy', positions: ['Seminary Rector', 'Seminary Vice Rector', 'Spiritual Director', 'Seminary Professor', 'Seminarian'] },
  { title: 'Religious life', for: 'laity', positions: ['Abbess', 'Religious Sister', 'Religious Brother'] },
  { title: 'Lay ministries', for: 'laity', positions: ['Acolyte', 'Lector', 'Extraordinary Minister of Holy Communion', 'Catechist', 'Sacristan', 'Choir Member', 'Parish Council Member', 'Altar server', 'Member'] }
];
const POSITIONS = POSITION_GROUPS.flatMap(g => g.positions);

/** คำแปลภาษาใดก็ได้ → คำอังกฤษใน list; ไม่รู้จัก = คืนตามที่พิมพ์ */
function canonical(list, text) {
  const key = String(text || '').trim().toLowerCase();
  const row = STRINGS.find(r => list.includes(r[0]) && r.some(v => v.toLowerCase() === key));
  return row ? row[0] : String(text || '').trim();
}
const canonicalPosition = text => canonical(POSITIONS, text);

/* ชื่อประเทศ: ใช้ข้อมูลภาษาที่มีใน browser */
const COUNTRIES = (() => {
  const en = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' });
  const local = new Intl.DisplayNames(LANG, { type: 'region', fallback: 'none' });
  const toLocal = new Map(), toEnglish = new Map();
  const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  for (const a of AZ) for (const b of AZ) {
    const e = en.of(a + b), l = local.of(a + b);
    if (!e || !l) continue;
    toLocal.set(e.toLowerCase(), l);
    toEnglish.set(l.toLowerCase(), e);
  }
  return { toLocal, toEnglish };
})();
const countryName      = c => COUNTRIES.toLocal.get(c.toLowerCase()) || c;
const canonicalCountry = c => COUNTRIES.toEnglish.get(c.toLowerCase()) || c;

/* ─── แปลหน้า HTML + เมนูเลือกภาษา ─── */
document.documentElement.lang = LANG;

function translatePage() {
  document.title = document.title.split(' · ').map(s => t(s)).join(' · ');
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.data.trim().replace(/\s+/g, ' ');
    if (DICT.has(text)) node.data = node.data.replace(/\S[\s\S]*\S|\S/, () => t(text));
  }
  for (const attr of ['placeholder', 'aria-label', 'title']) {
    document.querySelectorAll(`[${attr}]`).forEach(el => el.setAttribute(attr, t(el.getAttribute(attr))));
  }
}

function addLanguageMenu() {
  const select = document.createElement('select');
  select.className = 'lang';
  select.setAttribute('aria-label', t('Language'));
  for (const [code, name] of Object.entries(LANGS)) select.add(new Option(name, code, false, code === LANG));
  select.addEventListener('change', () => {
    try { localStorage.setItem(LANG_KEY, select.value); } catch (_) {}
    window.location.reload();
  });
  const nav = document.querySelector('.topbar__nav');
  if (nav) nav.after(select);
  else document.querySelector('.auth__top').lastElementChild.before(select);
}

translatePage();
addLanguageMenu();
