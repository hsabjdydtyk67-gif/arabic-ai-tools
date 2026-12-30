'use strict';
/* MUSLIM | مُسْلِم v2.0.0 — client app. Quran text/audio & prayer times from verified public APIs; never generated. */
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem('muslim:'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('muslim:'+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)}

const I18N={
 ar:{language:'اللغة',skip:'تخطي',next:'التالي',start:'ابدأ',home:'الرئيسية',quran:'القرآن الكريم',audio:'الصوتيات',adhkar:'الأذكار',prayer:'الصلاة',learn:'تعلّم',quiz:'اختبار',search:'بحث',profile:'حسابي',nextPrayer:'الصلاة القادمة',dailyVerse:'آية اليوم',dailyDhikr:'ذكر اليوم',continueReading:'متابعة القراءة',continue:'متابعة',quickAccess:'وصول سريع',dailyChecklist:'قائمة عبادة اليوم',surahs:'السور',fontSize:'حجم الخط',translation:'الترجمة',reciter:'القارئ',surah:'السورة',speed:'السرعة',repeat:'تكرار',history:'سجل الاستماع',loadTimes:'جلب المواقيت',myLocation:'موقعي',qibla:'اتجاه القبلة',hijriCalendar:'التقويم الهجري',library:'المكتبة الإسلامية',halalHaram:'الحلال والحرام — تعليم',scores:'نتائجك',myData:'بياناتي',notifications:'الإشعارات',more:'المزيد',changeCity:'تغيير المدينة',remaining:'المتبقي'},
 en:{language:'Language',skip:'Skip',next:'Next',start:'Start',home:'Home',quran:'Holy Quran',audio:'Audio',adhkar:'Adhkar',prayer:'Prayer',learn:'Learn',quiz:'Quiz',search:'Search',profile:'Profile',nextPrayer:'Next prayer',dailyVerse:'Verse of the day',dailyDhikr:'Dhikr of the day',continueReading:'Continue reading',continue:'Continue',quickAccess:'Quick access',dailyChecklist:'Daily worship checklist',surahs:'Surahs',fontSize:'Font size',translation:'Translation',reciter:'Reciter',surah:'Surah',speed:'Speed',repeat:'Repeat',history:'Listening history',loadTimes:'Load times',myLocation:'My location',qibla:'Qibla direction',hijriCalendar:'Hijri calendar',library:'Islamic library',halalHaram:'Halal & Haram — education',scores:'Your scores',myData:'My data',notifications:'Notifications',more:'More',changeCity:'Change city',remaining:'Remaining'},
 fr:{language:'Langue',skip:'Passer',next:'Suivant',start:'Commencer',home:'Accueil',quran:'Saint Coran',audio:'Audio',adhkar:'Adhkar',prayer:'Prière',learn:'Apprendre',quiz:'Quiz',search:'Recherche',profile:'Profil',nextPrayer:'Prochaine prière',dailyVerse:'Verset du jour',dailyDhikr:'Dhikr du jour',continueReading:'Continuer la lecture',continue:'Continuer',quickAccess:'Accès rapide',dailyChecklist:'Liste de culte du jour',surahs:'Sourates',fontSize:'Taille du texte',translation:'Traduction',reciter:'Récitateur',surah:'Sourate',speed:'Vitesse',repeat:'Répéter',history:'Historique',loadTimes:'Charger les horaires',myLocation:'Ma position',qibla:'Direction de la Qibla',hijriCalendar:'Calendrier hégirien',library:'Bibliothèque islamique',halalHaram:'Halal & Haram — éducation',scores:'Vos résultats',myData:'Mes données',notifications:'Notifications',more:'More',changeCity:'Change city',remaining:'Remaining'}
};
let lang=store.get('lang','ar');
function applyLang(){
  document.documentElement.lang=lang; document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(I18N[lang][k])el.textContent=I18N[lang][k]});
  $('langSelect').value=lang; $('obLang').value=lang; renderNav(); renderQuick();
}

/* ---------- Surah metadata (names/counts only; text fetched from API) ---------- */
const SURAHS=[[1,'الفاتحة','Al-Faatiha',7,'Meccan'],[2,'البقرة','Al-Baqara',286,'Medinan'],[3,'آل عمران','Aal-i-Imraan',200,'Medinan'],[4,'النساء','An-Nisaa',176,'Medinan'],[5,'المائدة','Al-Maaida',120,'Medinan'],[6,'الأنعام',"Al-An'aam",165,'Meccan'],[7,'الأعراف',"Al-A'raaf",206,'Meccan'],[8,'الأنفال','Al-Anfaal',75,'Medinan'],[9,'التوبة','At-Tawba',129,'Medinan'],[10,'يونس','Yunus',109,'Meccan'],[11,'هود','Hud',123,'Meccan'],[12,'يوسف','Yusuf',111,'Meccan'],[13,'الرعد',"Ar-Ra'd",43,'Medinan'],[14,'إبراهيم','Ibrahim',52,'Meccan'],[15,'الحجر','Al-Hijr',99,'Meccan'],[16,'النحل','An-Nahl',128,'Meccan'],[17,'الإسراء','Al-Israa',111,'Meccan'],[18,'الكهف','Al-Kahf',110,'Meccan'],[19,'مريم','Maryam',98,'Meccan'],[20,'طه','Taa-Haa',135,'Meccan'],[21,'الأنبياء','Al-Anbiyaa',112,'Meccan'],[22,'الحج','Al-Hajj',78,'Medinan'],[23,'المؤمنون',"Al-Mu'minoon",118,'Meccan'],[24,'النور','An-Noor',64,'Medinan'],[25,'الفرقان','Al-Furqaan',77,'Meccan'],[26,'الشعراء',"Ash-Shu'araa",227,'Meccan'],[27,'النمل','An-Naml',93,'Meccan'],[28,'القصص','Al-Qasas',88,'Meccan'],[29,'العنكبوت','Al-Ankaboot',69,'Meccan'],[30,'الروم','Ar-Room',60,'Meccan'],[31,'لقمان','Luqman',34,'Meccan'],[32,'السجدة','As-Sajda',30,'Meccan'],[33,'الأحزاب','Al-Ahzaab',73,'Medinan'],[34,'سبأ','Saba',54,'Meccan'],[35,'فاطر','Faatir',45,'Meccan'],[36,'يس','Yaseen',83,'Meccan'],[37,'الصافات','As-Saaffaat',182,'Meccan'],[38,'ص','Saad',88,'Meccan'],[39,'الزمر','Az-Zumar',75,'Meccan'],[40,'غافر','Ghafir',85,'Meccan'],[41,'فصلت','Fussilat',54,'Meccan'],[42,'الشورى','Ash-Shura',53,'Meccan'],[43,'الزخرف','Az-Zukhruf',89,'Meccan'],[44,'الدخان','Ad-Dukhaan',59,'Meccan'],[45,'الجاثية','Al-Jaathiya',37,'Meccan'],[46,'الأحقاف','Al-Ahqaf',35,'Meccan'],[47,'محمد','Muhammad',38,'Medinan'],[48,'الفتح','Al-Fath',29,'Medinan'],[49,'الحجرات','Al-Hujuraat',18,'Medinan'],[50,'ق','Qaaf',45,'Meccan'],[51,'الذاريات','Adh-Dhaariyat',60,'Meccan'],[52,'الطور','At-Tur',49,'Meccan'],[53,'النجم','An-Najm',62,'Meccan'],[54,'القمر','Al-Qamar',55,'Meccan'],[55,'الرحمن','Ar-Rahmaan',78,'Medinan'],[56,'الواقعة',"Al-Waaqi'a",96,'Meccan'],[57,'الحديد','Al-Hadid',29,'Medinan'],[58,'المجادلة','Al-Mujaadila',22,'Medinan'],[59,'الحشر','Al-Hashr',24,'Medinan'],[60,'الممتحنة','Al-Mumtahana',13,'Medinan'],[61,'الصف','As-Saff',14,'Medinan'],[62,'الجمعة',"Al-Jumu'a",11,'Medinan'],[63,'المنافقون','Al-Munaafiqoon',11,'Medinan'],[64,'التغابن','At-Taghaabun',18,'Medinan'],[65,'الطلاق','At-Talaaq',12,'Medinan'],[66,'التحريم','At-Tahrim',12,'Medinan'],[67,'الملك','Al-Mulk',30,'Meccan'],[68,'القلم','Al-Qalam',52,'Meccan'],[69,'الحاقة','Al-Haaqqa',52,'Meccan'],[70,'المعارج',"Al-Ma'aarij",44,'Meccan'],[71,'نوح','Nooh',28,'Meccan'],[72,'الجن','Al-Jinn',28,'Meccan'],[73,'المزمل','Al-Muzzammil',20,'Meccan'],[74,'المدثر','Al-Muddaththir',56,'Meccan'],[75,'القيامة','Al-Qiyaama',40,'Meccan'],[76,'الإنسان','Al-Insaan',31,'Medinan'],[77,'المرسلات','Al-Mursalaat',50,'Meccan'],[78,'النبأ','An-Naba',40,'Meccan'],[79,'النازعات',"An-Naazi'aat",46,'Meccan'],[80,'عبس','Abasa',42,'Meccan'],[81,'التكوير','At-Takwir',29,'Meccan'],[82,'الانفطار','Al-Infitaar',19,'Meccan'],[83,'المطففين','Al-Mutaffifin',36,'Meccan'],[84,'الانشقاق','Al-Inshiqaaq',25,'Meccan'],[85,'البروج','Al-Burooj',22,'Meccan'],[86,'الطارق','At-Taariq',17,'Meccan'],[87,'الأعلى',"Al-A'laa",19,'Meccan'],[88,'الغاشية','Al-Ghaashiya',26,'Meccan'],[89,'الفجر','Al-Fajr',30,'Meccan'],[90,'البلد','Al-Balad',20,'Meccan'],[91,'الشمس','Ash-Shams',15,'Meccan'],[92,'الليل','Al-Layl',21,'Meccan'],[93,'الضحى','Ad-Duhaa',11,'Meccan'],[94,'الشرح','Ash-Sharh',8,'Meccan'],[95,'التين','At-Tin',8,'Meccan'],[96,'العلق','Al-Alaq',19,'Meccan'],[97,'القدر','Al-Qadr',5,'Meccan'],[98,'البينة','Al-Bayyina',8,'Medinan'],[99,'الزلزلة','Az-Zalzala',8,'Medinan'],[100,'العاديات',"Al-Aadiyaat",11,'Meccan'],[101,'القارعة',"Al-Qaari'a",11,'Meccan'],[102,'التكاثر','At-Takaathur',8,'Meccan'],[103,'العصر','Al-Asr',3,'Meccan'],[104,'الهمزة','Al-Humaza',9,'Meccan'],[105,'الفيل','Al-Fil',5,'Meccan'],[106,'قريش','Quraish',4,'Meccan'],[107,'الماعون',"Al-Maa'oon",7,'Meccan'],[108,'الكوثر','Al-Kawthar',3,'Meccan'],[109,'الكافرون','Al-Kaafiroon',6,'Meccan'],[110,'النصر','An-Nasr',3,'Medinan'],[111,'المسد','Al-Masad',5,'Meccan'],[112,'الإخلاص','Al-Ikhlaas',4,'Meccan'],[113,'الفلق','Al-Falaq',5,'Meccan'],[114,'الناس','An-Naas',6,'Meccan']];
const RECITERS=[
 {id:'ar.alafasy',name:'مشاري راشد العفاسي',mode:'surah'},
 {id:'ar.abdulbasitmurattal',name:'عبد الباسط عبد الصمد (مرتل)',mode:'surah'},
 {id:'ar.mahermuaiqly-2',name:'ماهر المعيقلي',mode:'ayah'},
 {id:'ar.husary-2',name:'محمود خليل الحصري',mode:'ayah'},
 {id:'ar.minshawi-2',name:'محمد صديق المنشاوي',mode:'ayah'},
 {id:'ar.shaatree',name:'أبو بكر الشاطري',mode:'ayah'},
 {id:'ar.hudhaify-2',name:'علي الحذيفي',mode:'ayah'}
];
/* Verified 2026-12-30: surah MP3 returns 206 only for alafasy & abdulbasitmurattal;
   ayah MP3 returns 206 for the -2/shaatree editions above. Sudais/Shuraim returned 403 and are omitted. */

const ADHKAR={
 morning:{label:'أذكار الصباح',items:[
  {text:'أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',source:'رواه مسلم',count:1},
  {text:'اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور',source:'رواه الترمذي',count:1},
  {text:'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً',source:'رواه أبو داود والترمذي',count:3},
  {text:'سبحان الله وبحمده',source:'رواه مسلم',count:100},
  {text:'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم',source:'رواه أبو داود والترمذي',count:3}]},
 evening:{label:'أذكار المساء',items:[
  {text:'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',source:'رواه مسلم',count:1},
  {text:'اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير',source:'رواه الترمذي',count:1},
  {text:'أعوذ بكلمات الله التامات من شر ما خلق',source:'رواه مسلم',count:3},
  {text:'حسبي الله لا إله إلا هو، عليه توكلت وهو رب العرش العظيم',source:'رواه أبو داود',count:7}]},
 sleep:{label:'أذكار النوم',items:[
  {text:'باسمك اللهم أموت وأحيا',source:'متفق عليه',count:1},
  {text:'اللهم قني عذابك يوم تبعث عبادك',source:'رواه أبو داود والترمذي',count:3},
  {text:'سبحان الله، والحمد لله، والله أكبر',source:'متفق عليه',count:33}]},
 waking:{label:'أذكار الاستيقاظ',items:[
  {text:'الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور',source:'رواه البخاري',count:1},
  {text:'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، الحمد لله وسبحان الله ولا إله إلا الله والله أكبر ولا حول ولا قوة إلا بالله',source:'رواه البخاري',count:1}]},
 prayer:{label:'بعد الصلاة',items:[
  {text:'أستغفر الله (ثلاثاً)، اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام',source:'رواه مسلم',count:1},
  {text:'سبحان الله، والحمد لله، والله أكبر',source:'رواه مسلم',count:33},
  {text:'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',source:'رواه مسلم',count:1}]},
 travel:{label:'أدعية السفر',items:[
  {text:'الله أكبر، الله أكبر، الله أكبر، سبحان الذي سخر لنا هذا وما كنا له مقرنين، وإنا إلى ربنا لمنقلبون، اللهم إنا نسألك في سفرنا هذا البر والتقوى، ومن العمل ما ترضى',source:'رواه مسلم',count:1},
  {text:'أستودع الله دينك وأمانتك وخواتيم عملك',source:'رواه الترمذي',count:1}]},
 food:{label:'أدعية الطعام',items:[
  {text:'بسم الله، وعلى بركة الله',source:'رواه أبو داود والترمذي',count:1},
  {text:'الحمد لله الذي أطعمني هذا ورزقنيه من غير حول مني ولا قوة',source:'رواه أبو داود والترمذي',count:1}]},
 home:{label:'دخول المنزل وخروجه',items:[
  {text:'بسم الله ولجنا، وبسم الله خرجنا، وعلى ربنا توكلنا',source:'رواه أبو داود',count:1},
  {text:'بسم الله، توكلت على الله، ولا حول ولا قوة إلا بالله',source:'رواه أبو داود والترمذي',count:1}]},
 prophetic:{label:'أدعية نبوية',items:[
  {text:'اللهم إني أسألك العفو والعافية في الدنيا والآخرة',source:'رواه أبو داود وابن ماجه',count:1},
  {text:'يا مقلب القلوب ثبت قلبي على دينك',source:'رواه الترمذي',count:1},
  {text:'اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار',source:'متفق عليه',count:1}]},
 quranic:{label:'أدعية قرآنية',items:[
  {text:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',source:'البقرة 201',count:1},
  {text:'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',source:'طه 25-26',count:1},
  {text:'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',source:'الأنبياء 87',count:1}]},
 repentance:{label:'التوبة والمغفرة',items:[
  {text:'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ، وأبوء بذنبي فاغفر لي، فإنه لا يغفر الذنوب إلا أنت',source:'رواه البخاري — سيد الاستغفار',count:1},
  {text:'أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه',source:'رواه أبو داود والترمذي',count:3}]},
 hardship:{label:'الكرب والشدة',items:[
  {text:'لا إله إلا الله العظيم الحليم، لا إله إلا الله رب العرش العظيم، لا إله إلا الله رب السماوات ورب الأرض ورب العرش الكريم',source:'متفق عليه',count:1},
  {text:'اللهم إني أعوذ بك من الهم والحزن، والعجز والكسل، والبخل والجبن، وضلع الدين وغلبة الرجال',source:'رواه البخاري',count:1},
  {text:'حسبنا الله ونعم الوكيل',source:'آل عمران 173',count:7}]}
};

const ARTICLES=[
 {cat:'الأنبياء',title:'نوح عليه السلام — الصبر والدعوة',body:'دعا نوح عليه السلام قومه قروناً طويلة إلى توحيد الله، وصبر على أذاهم، وبنى السفينة بأمر الله. قصته تعلّمنا الثبات على الحق، وأن الهداية بيد الله، وأن عاقبة الصبر النجاة.',source:'القرآن: هود 25-49، نوح 1-28'},
 {cat:'الأنبياء',title:'إبراهيم عليه السلام — أبو الأنبياء',body:'ترك إبراهيم عليه السلام عبادة الأصنام ودعا قومه بالحكمة، وابتلاه الله بذبح ابنه فامتثل، ففداه الله بذبح عظيم. وهو باني الكعبة مع ابنه إسماعيل، وأسوة في التوحيد والتسليم.',source:'القرآن: الأنعام 74-83، الصافات 99-113، البقرة 127'},
 {cat:'الأنبياء',title:'يوسف عليه السلام — من الجب إلى الملك',body:'أُلقي يوسف في الجب صغيراً، ثم بيع عبداً، ثم سُجن ظلماً، فصبر وعفّ، فرفعه الله وجعله على خزائن مصر، وعفا عن إخوته. قصته أحسن القصص في الصبر والعفو وحسن العاقبة للمتقين.',source:'القرآن: يوسف 1-111'},
 {cat:'الأنبياء',title:'موسى عليه السلام — كليم الله',body:'وُلد موسى في زمن ظلم فرعون، فحفظه الله، وكلّمه عند الطور، وأرسله إلى فرعون بالآيات، فنجّى الله بني إسرائيل وأغرق فرعون. قصته تعلّم الثقة بالله عند الشدائد.',source:'القرآن: طه، القصص، الشعراء'},
 {cat:'الأنبياء',title:'عيسى عليه السلام — روح الله وكلمته',body:'وُلد عيسى ابن مريم بمعجزة من غير أب، وتكلم في المهد، وأيّده الله بالبينات، ودعا بني إسرائيل إلى عبادة الله وحده. يؤمن المسلمون أنه نبي الله ورسوله، لا إله ولا ابن إله.',source:'القرآن: آل عمران 45-59، مريم 16-36'},
 {cat:'السيرة النبوية',title:'محمد ﷺ — المولد والبعثة',body:'وُلد النبي محمد ﷺ في مكة عام الفيل، ونشأ يتيماً فربّاه جده ثم عمه أبو طالب، وعُرف بالصادق الأمين. نزل عليه الوحي في غار حراء وهو في الأربعين، فبدأ دعوة التوحيد في مكة ثلاث عشرة سنة.',source:'ابن هشام، السيرة النبوية؛ صحيح البخاري، بدء الوحي'},
 {cat:'السيرة النبوية',title:'الهجرة إلى المدينة وبناء المجتمع',body:'هاجر النبي ﷺ إلى المدينة، فبنى المسجد، وآخى بين المهاجرين والأنصار، وكتب صحيفة تنظم العلاقة بين أهل المدينة. قامت بذلك أول مجتمع مسلم على العدل والتعاون.',source:'ابن هشام؛ صحيح البخاري، مناقب الأنصار'},
 {cat:'السيرة النبوية',title:'فتح مكة والعفو العام',body:'دخل النبي ﷺ مكة فاتحاً في السنة الثامنة للهجرة، فعفا عن أهلها قائلاً: اذهبوا فأنتم الطلقاء. كان الفتح درساً عظيماً في الرحمة عند المقدرة.',source:'ابن هشام؛ سنن النسائي'},
 {cat:'الصحابة',title:'أبو بكر الصديق رضي الله عنه',body:'أول الخلفاء الراشدين، ورفيق النبي ﷺ في الهجرة، صدّق النبي حين كذّبه الناس فسمي الصديق. جمع القرآن في مصحف واحد في عهده، وثبّت الأمة بعد وفاة النبي ﷺ.',source:'صحيح البخاري، فضائل أصحاب النبي ﷺ'},
 {cat:'الصحابة',title:'عمر بن الخطاب رضي الله عنه',body:'ثاني الخلفاء الراشدين، لُقّب بالفاروق لعدله، دوّن الدواوين، ووضع التاريخ الهجري، واتسعت الفتوحات في عهده. كان شديداً في الحق رحيماً بالرعية.',source:'صحيح البخاري ومسلم، فضائل عمر'},
 {cat:'الصحابة',title:'خديجة بنت خويلد رضي الله عنها',body:'أول من آمن بالنبي ﷺ، زوجته وأم أولاده، واسته بمالها ونفسها في بداية الدعوة، فبشّرها جبريل ببيت في الجنة من قصب لا صخب فيه ولا نصب.',source:'صحيح البخاري، مناقب خديجة'},
 {cat:'الصحابة',title:'عائشة بنت أبي بكر رضي الله عنها',body:'أم المؤمنين، من أعلم نساء الأمة، روت عن النبي ﷺ أحاديث كثيرة، وكان الصحابة يرجعون إليها في الفقه. توفي النبي ﷺ في بيتها ودُفن فيه.',source:'صحيح البخاري ومسلم، فضائل عائشة'},
 {cat:'التاريخ الإسلامي',title:'بناء بغداد وازدهار العلم',body:'أسس الخليفة العباسي أبو جعفر المنصور بغداد سنة 145هـ، فصارت عاصمة للعلم والترجمة، وازدهرت فيها الرياضيات والطب والفلك، ومنها انتقلت معارف كثيرة إلى العالم.',source:'تاريخ الطبري؛ ابن خلدون، المقدمة'},
 {cat:'الأخلاق',title:'الصدق',body:'قال النبي ﷺ: «عليكم بالصدق، فإن الصدق يهدي إلى البر، وإن البر يهدي إلى الجنة». الصدق في القول والعمل أساس الثقة وصلاح المجتمع.',source:'متفق عليه'},
 {cat:'الأخلاق',title:'الصبر',body:'الصبر ثلاثة أنواع: صبر على الطاعة، وصبر عن المعصية، وصبر على البلاء. قال الله تعالى: «إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ» (الزمر 10).',source:'القرآن: الزمر 10؛ رياض الصالحين، باب الصبر'},
 {cat:'الأخلاق',title:'بر الوالدين',body:'قرن الله بر الوالدين بتوحيده في قوله: «وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا» (الإسراء 23). البر يكون بالكلمة الطيبة والخدمة والدعاء لهما أحياءً وأمواتاً.',source:'القرآن: الإسراء 23-24'}
];
const GUIDES=[
 {title:'الوضوء خطوة بخطوة',body:'1) النية والتسمية. 2) غسل الكفين ثلاثاً. 3) المضمضة والاستنشاق ثلاثاً. 4) غسل الوجه ثلاثاً. 5) غسل اليدين إلى المرفقين ثلاثاً. 6) مسح الرأس والأذنين مرة. 7) غسل الرجلين إلى الكعبين ثلاثاً. قال ﷺ: «لا يقبل الله صلاة أحدكم إذا أحدث حتى يتوضأ» (متفق عليه).'},
 {title:'الصلاة خطوة بخطوة',body:'القيام مع النية وتكبيرة الإحرام، قراءة الفاتحة وما تيسر، الركوع، الرفع منه، السجود مرتين، الجلوس للتشهد، ثم التسليم. الصلوات الخمس: الفجر ركعتان، الظهر أربع، العصر أربع، المغرب ثلاث، العشاء أربع.'},
 {title:'صلاة الجمعة',body:'فرض عين على الرجال المقيمين، ركعتان بعد خطبتين، وتسقط بها صلاة الظهر. يُستحب الاغتسال والتطيب والتبكير وقراءة سورة الكهف يومها.'},
 {title:'صلاة العيدين',body:'ركعتان في المصلى صباح عيد الفطر وعيد الأضحى، بتكبيرات زائدة، وخطبة بعد الصلاة. يُستحب إظهار الفرح وصلة الأرحام وإخراج زكاة الفطر قبل صلاة عيد الفطر.'},
 {title:'الصيام',body:'صوم رمضان ركن من أركان الإسلام، من الفجر إلى غروب الشمس، مع ترك المفطرات. من أفطر لعذر شرعي كالمرض والسفر فعليه القضاء، ومن عجز عجزاً دائماً أطعم مسكيناً عن كل يوم.'},
 {title:'الزكاة',body:'ركن عظيم، تجب في المال إذا بلغ النصاب وحال عليه الحول، ومقدارها ربع العشر (2.5%) في النقدين وعروض التجارة. مصارفها الثمانية مذكورة في سورة التوبة 60.'},
 {title:'الحج والعمرة',body:'الحج مرة في العمر على المستطيع، أركانه: الإحرام، الوقوف بعرفة، طواف الإفاضة، السعي. العمرة: إحرام وطواف وسعي وحلق أو تقصير، وتشرع في كل وقت.'}
];
const FIQH=[
 {title:'العقيدة',body:'أركان الإيمان الستة: الإيمان بالله وملائكته وكتبه ورسله واليوم الآخر والقدر خيره وشره. مصدر العقيدة القرآن والسنة الصحيحة بفهم السلف.'},
 {title:'الطهارة',body:'تشمل الوضوء والغسل والتيمم وإزالة النجاسة. اختلف الفقهاء في بعض الفروع كمسح الجوربين ونقض الوضوء بمس الذكر، ولكل قول أدلته.'},
 {title:'الصلاة',body:'أعظم الأركان بعد الشهادتين، خمس صلوات في اليوم والليلة. اختلف الفقهاء في بعض الهيئات كرفع اليدين والقبض، وكلها ثابتة بأدلة معتبرة عند أصحابها.'},
 {title:'الصيام',body:'صوم رمضان فرض، ويحرم صوم يومي العيد. اختلف الفقهاء في مسائل كالحجامة للصائم وقضاء رمضان متتابعاً أو متفرقاً.'},
 {title:'الزكاة',body:'تجب بشروطها في الأموال الزكوية، ولا تجب في الحاجات الأصلية كالسكن والسيارة الشخصية. اختلف الفقهاء في زكاة الحلي المعد للبس.'},
 {title:'المعاملات المالية',body:'الأصل في المعاملات الحل، وحرم الله الربا والغرر الفاحش والغش. قال تعالى: «وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا» (البقرة 275).'},
 {title:'الأسرة',body:'الزواج ميثاق غليظ يقوم على المودة والرحمة، ولكل من الزوجين حقوق وواجبات. قال تعالى: «وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً» (الروم 21).'},
 {title:'المحرمات والتوبة',body:'من المحرمات: الشرك، قتل النفس، عقوق الوالدين، الزنا، السرقة، شرب الخمر، أكل الربا، الغيبة والنميمة. باب التوبة مفتوح ما لم تطلع الشمس من مغربها، وشروطها: الإقلاع والندم والعزم على عدم العودة ورد الحقوق.'}
];
const PATHS=[
 {id:'beginners',title:'الإسلام من الصفر',lessons:['ما معنى الإسلام والإيمان والإحسان؟','من هو الله؟ معرفة الخالق بأسمائه وصفاته','من هو محمد ﷺ ولماذا نتبعه؟','القرآن: كلام الله وهدايته للناس']},
 {id:'pillars',title:'أركان الإسلام الخمسة',lessons:['الشهادتان: مفتاح الإسلام','الصلاة: عمود الدين','الزكاة: طهرة للمال','الصوم: مدرسة التقوى','الحج: رحلة العمر']},
 {id:'faith',title:'أركان الإيمان الستة',lessons:['الإيمان بالله','الإيمان بالملائكة','الإيمان بالكتب','الإيمان بالرسل','الإيمان باليوم الآخر','الإيمان بالقدر']},
 {id:'prayer',title:'تعلّم الصلاة',lessons:['شروط الصلاة وأركانها','الفاتحة وما تيسر من القرآن','الركوع والسجود والتشهد','أذكار ما بعد الصلاة']},
 {id:'wudu',title:'تعلّم الوضوء',lessons:['فضل الوضوء','خطوات الوضوء الصحيحة','نواقض الوضوء','التيمم عند فقد الماء']},
 {id:'quranread',title:'قراءة القرآن',lessons:['الحروف العربية ومخارجها','أحكام النون الساكنة والتنوين','المدود وعلامات الوقف','خطة ختمة في شهر']},
 {id:'aqeedah',title:'العقيدة الأساسية',lessons:['توحيد الربوبية والألوهية والأسماء والصفات','نواقض الإسلام','الولاء والبراء بميزان الشرع']},
 {id:'seerah',title:'السيرة النبوية',lessons:['المولد والنشأة','البعثة والدعوة في مكة','الهجرة وبناء المدينة','الغزوات والدروس','حجة الوداع والوفاة']},
 {id:'manners',title:'الأخلاق والآداب',lessons:['الصدق والأمانة','بر الوالدين وصلة الرحم','حفظ اللسان وترك الغيبة','الرفق والرحمة بالناس']}
];
const QUIZ=[
 {cat:'القرآن',diff:'easy',q:'ما أطول سورة في القرآن؟',opts:['البقرة','آل عمران','النساء','المائدة'],a:0,why:'سورة البقرة 286 آية، وهي أطول سور القرآن.'},
 {cat:'القرآن',diff:'easy',q:'كم عدد سور القرآن الكريم؟',opts:['110','114','120','99'],a:1,why:'عدد سور القرآن 114 سورة.'},
 {cat:'القرآن',diff:'medium',q:'ما السورة التي تسمى قلب القرآن؟',opts:['الكهف','يس','الملك','الرحمن'],a:1,why:'قال ﷺ: «إن لكل شيء قلباً، وقلب القرآن يس» (رواه الترمذي).'},
 {cat:'الأنبياء',diff:'easy',q:'من النبي الذي بنى السفينة؟',opts:['هود','صالح','نوح','لوط'],a:2,why:'نوح عليه السلام بنى السفينة بأمر الله.'},
 {cat:'الأنبياء',diff:'medium',q:'من النبي الملقب بكليم الله؟',opts:['عيسى','موسى','إبراهيم','يوسف'],a:1,why:'كلّم الله موسى تكليماً (النساء 164).'},
 {cat:'الأنبياء',diff:'hard',q:'كم لبث أصحاب الكهف نائمين؟',opts:['100 سنة','300 سنة','309 سنين','40 سنة'],a:2,why:'«وَلَبِثُوا فِي كَهْفِهِمْ ثَلَاثَ مِائَةٍ سِنِينَ وَازْدَادُوا تِسْعًا» (الكهف 25).'},
 {cat:'الصحابة',diff:'easy',q:'من أول الخلفاء الراشدين؟',opts:['عمر بن الخطاب','علي بن أبي طالب','أبو بكر الصديق','عثمان بن عفان'],a:2,why:'أبو بكر الصديق رضي الله عنه أول الخلفاء الراشدين.'},
 {cat:'الصحابة',diff:'medium',q:'من الصحابي الملقب بسيف الله المسلول؟',opts:['خالد بن الوليد','حمزة بن عبد المطلب','سعد بن أبي وقاص','طلحة بن عبيد الله'],a:0,why:'لقّب النبي ﷺ خالد بن الوليد بسيف الله المسلول.'},
 {cat:'التاريخ',diff:'medium',q:'في أي سنة هجرية كان فتح مكة؟',opts:['6هـ','7هـ','8هـ','10هـ'],a:2,why:'كان فتح مكة في رمضان سنة 8 للهجرة.'},
 {cat:'التاريخ',diff:'hard',q:'من أسس مدينة بغداد؟',opts:['هارون الرشيد','أبو جعفر المنصور','المأمون','عبد الملك بن مروان'],a:1,why:'أسسها الخليفة العباسي أبو جعفر المنصور سنة 145هـ.'},
 {cat:'العبادات',diff:'easy',q:'كم عدد الصلوات المفروضة في اليوم؟',opts:['3','4','5','6'],a:2,why:'الصلوات المفروضة خمس في اليوم والليلة.'},
 {cat:'العبادات',diff:'medium',q:'ما مقدار زكاة المال؟',opts:['2.5%','5%','10%','20%'],a:0,why:'زكاة النقدين ربع العشر، أي 2.5%.'},
 {cat:'العبادات',diff:'hard',q:'ما ركن الحج الأعظم؟',opts:['الطواف','السعي','الوقوف بعرفة','رمي الجمرات'],a:2,why:'قال ﷺ: «الحج عرفة» (رواه الترمذي).'}
];
const DAILY_VERSES=[{ref:'الشرح 5-6'},{ref:'البقرة 286'},{ref:'الطلاق 3'},{ref:'آل عمران 139'},{ref:'الزمر 53'},{ref:'الرعد 28'},{ref:'البقرة 152'}];
const CHECK_ITEMS=['صلاة الفجر','أذكار الصباح','قراءة ورد من القرآن','صلاة الظهر','صلاة العصر','أذكار المساء','صلاة المغرب','صلاة العشاء','درس أو محاضرة','صدقة أو عمل خير'];

/* ---------- Navigation ---------- */
const PAGES=[['home','🏠'],['quran','📖'],['audio','🎧'],['adhkar','🤲'],['prayer','🕌'],['learn','🎓'],['quiz','🏆'],['search','🔍'],['profile','👤']];
const NAV_PAGES=['home','quran','adhkar','prayer'];
const NAV_LABELS={ar:{quran:'القرآن'},en:{quran:'Quran'},fr:{quran:'Coran'}};
function renderNav(){
  const active=document.querySelector('.page.active')?.id.replace('page-','');
  const tabs=NAV_PAGES.map(p=>[p,PAGES.find(x=>x[0]===p)[1]]);
  $('bottomNav').innerHTML=tabs.map(([p,ic])=>`<button data-page="${p}" class="${active===p?'on':''}" aria-label="${esc(I18N[lang][p]||p)}"><span>${ic}</span>${esc((NAV_LABELS[lang]||{})[p]||I18N[lang][p]||p)}</button>`).join('')
    +`<button data-more="1" class="${active&&!NAV_PAGES.includes(active)?'on':''}" aria-label="${esc(I18N[lang].more)}"><span>☰</span>${esc(I18N[lang].more)}</button>`;
  $('bottomNav').querySelectorAll('button[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));
  $('bottomNav').querySelector('[data-more]').onclick=()=>{$('moreSheet').classList.remove('hidden');renderMore()};
  renderMore();
}
function renderMore(){
  const rest=PAGES.filter(([p])=>!NAV_PAGES.includes(p));
  $('moreGrid').innerHTML=rest.map(([p,ic])=>`<button class="quick" data-page="${p}"><span>${ic}</span>${esc(I18N[lang][p]||p)}</button>`).join('');
  $('moreGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('moreSheet').classList.add('hidden');go(b.dataset.page)});
}
function go(page){
  document.querySelectorAll('.page').forEach(s=>s.classList.toggle('active',s.id==='page-'+page));
  renderNav(); window.scrollTo({top:0,behavior:'smooth'});
}
function renderQuick(){
  $('quickGrid').innerHTML=PAGES.slice(1).map(([p,ic])=>`<button class="quick" data-page="${p}"><span>${ic}</span>${esc(I18N[lang][p]||p)}</button>`).join('');
  $('quickGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.page));
}

/* ---------- Onboarding ---------- */
const OB=[['🌙','مرحباً بك في مُسْلِم','كل ما يحتاجه المسلم في مكان واحد جميل.'],
['📖','اقرأ واستمع إلى القرآن الكريم','المصحف كاملاً مع التلاوة والترجمة والعلامات.'],
['🤲','اكتشف الأذكار والأدعية الصحيحة','أذكار موثقة بالمصادر مع عدّاد تفاعلي.'],
['🎓','تعلّم الإسلام واستكشف تعاليمه','دروس ومسارات وقصص واختبارات ممتعة.'],
['📈','تابع عبادتك وتقدمك اليومي','قائمة يومية وحفظ لموضع قراءتك وتقدمك.']];
let obIdx=0;
function renderOb(){
  $('obSlides').innerHTML=`<div class="ob-slide"><div class="ob-emoji">${OB[obIdx][0]}</div><h2>${OB[obIdx][1]}</h2><p class="muted">${OB[obIdx][2]}</p></div>`;
  $('obDots').innerHTML=OB.map((_,i)=>`<button aria-label="${i+1}" data-i="${i}" class="${i===obIdx?'on':''}"></button>`).join('');
  $('obDots').querySelectorAll('button').forEach(d=>d.onclick=()=>{obIdx=+d.dataset.i;renderOb()});
  $('obNext').textContent=obIdx===OB.length-1?(lang==='ar'?'ابدأ الآن':lang==='fr'?'Commencer':'Get Started'):I18N[lang].next;
}
function finishOb(){store.set('onboarded',true);$('onboarding').classList.add('hidden')}

/* ---------- Home ---------- */
function dayIndex(){const n=new Date();return Math.floor((n-new Date(n.getFullYear(),0,0))/864e5)}
async function loadDailyVerse(){
  const ref=DAILY_VERSES[dayIndex()%DAILY_VERSES.length].ref;
  try{
    const [s,a]=ref.split(' ')[0]==='الشرح'?[94,5]:null;
    const map={'البقرة 286':[2,286],'الطلاق 3':[65,3],'آل عمران 139':[3,139],'الزمر 53':[39,53],'الرعد 28':[13,28],'البقرة 152':[2,152]};
    const [sn,an]=s?[s,a]:map[ref];
    const r=await fetch(`https://api.alquran.cloud/v1/ayah/${sn}:${an}`);
    const d=await r.json();
    if(d.data){$('dailyVerse').textContent=d.data.text;$('dailyVerseRef').textContent='سورة '+d.data.surah.name+' — الآية '+an;return}
  }catch(e){}
  $('dailyVerse').textContent='﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾';$('dailyVerseRef').textContent='الشرح 6';
}
function renderHome(){
  const h=new Date().getHours();
  const user=currentUser();
  $('greeting').textContent=(h<12?'صباح الخير':'مساء الخير')+(user?'، '+user.name:'')+' 🌿';
  try{$('hijriDate').textContent=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())}catch(e){$('hijriDate').textContent=''}
  $('gregDate').textContent=new Intl.DateTimeFormat(lang==='ar'?'ar':lang,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
  const cats=Object.values(ADHKAR);const cat=cats[dayIndex()%cats.length];
  $('dailyDhikr').textContent=cat.items[0].text;
  $('dailyDua').textContent=cat.label+' — '+cat.items[0].source;
  const last=store.get('lastRead',null);
  $('continueText').textContent=last?`سورة ${SURAHS[last.surah-1][1]} — الآية ${last.ayah}`:'لم تبدأ القراءة بعد — ابدأ من سورة الفاتحة.';
  $('quranProgress').style.width=(last?Math.round(last.surah/114*100):0)+'%';
  renderChecklist();
}
function renderChecklist(){
  const key='checklist:'+new Date().toISOString().slice(0,10);
  const done=store.get(key,{});
  $('checklist').innerHTML=CHECK_ITEMS.map((it,i)=>`<label class="check" style="padding:8px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-i="${i}" ${done[i]?'checked':''}> ${esc(it)}</label>`).join('');
  const doneCount=CHECK_ITEMS.filter((_,i)=>done[i]).length;
  const bar=$('checklistProgress');if(bar)bar.style.width=Math.round(doneCount/CHECK_ITEMS.length*100)+'%';
  const txt=$('checklistText');if(txt)txt.textContent=doneCount===CHECK_ITEMS.length?'🌟 أتممت قائمة اليوم — تقبل الله منك':`أنجزت ${doneCount} من ${CHECK_ITEMS.length}`;
  $('checklist').querySelectorAll('input').forEach(cb=>cb.onchange=()=>{done[cb.dataset.i]=cb.checked;store.set(key,done);renderChecklist();toast('حُفظ تقدمك ✓')});
}

/* ---------- Prayer ---------- */
let prayerTimes=store.get('prayerTimes',null), countdownTimer=null, userCoords=store.get('coords',null);
const PRAYER_NAMES={Fajr:'الفجر',Sunrise:'الشروق',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
function nextPrayer(times,now=new Date()){
  const order=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
  for(const k of order){
    if(!times||!times[k])continue;
    const [hh,mm]=times[k].slice(0,5).split(':').map(Number);
    const t=new Date(now);t.setHours(hh,mm,0,0);
    if(t>now)return{name:k,at:t};
  }
  if(times&&times.Fajr){const [hh,mm]=times.Fajr.slice(0,5).split(':').map(Number);const t=new Date(now);t.setDate(t.getDate()+1);t.setHours(hh,mm,0,0);return{name:'Fajr',at:t}}
  return null;
}
function renderPrayer(){
  const times=prayerTimes;
  const place=store.get('prayerPlace',null);
  const lbl=$('prayerPlaceLabel');
  if(lbl)lbl.textContent='📍 '+(place?(place.city==='Algiers'?'الجزائر العاصمة':place.city+(place.country?'، '+place.country:'')):'الجزائر العاصمة');
  const cells=times?Object.keys(PRAYER_NAMES).map(k=>`<div class="prayer-cell" data-p="${k}"><span>${PRAYER_NAMES[k]}</span><strong>${esc((times[k]||'').slice(0,5))}</strong></div>`).join(''):'<p class="muted" style="grid-column:1/-1;text-align:center">جارٍ جلب مواقيت الصلاة… إن لم تظهر، تحقق من الاتصال أو اختر مدينتك.</p>';
  $('prayerGrid').innerHTML=cells;
  $('prayerList').innerHTML=times?Object.keys(PRAYER_NAMES).map(k=>`<div class="item row"><strong class="grow">${PRAYER_NAMES[k]}</strong><span>${esc((times[k]||'').slice(0,5))}</span></div>`).join(''):'';
  clearInterval(countdownTimer);
  const tick=()=>{
    const np=nextPrayer(times);
    if(!np){$('nextPrayerName').textContent='—';$('countdown').textContent='--:--:--';return}
    $('nextPrayerName').textContent=PRAYER_NAMES[np.name];
    $('nextPrayerTime').textContent=np.at.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
    document.querySelectorAll('.prayer-cell').forEach(c=>c.classList.toggle('next',c.dataset.p===np.name));
    let s=Math.max(0,Math.floor((np.at-Date.now())/1000));
    const hh=String(Math.floor(s/3600)).padStart(2,'0'),mm=String(Math.floor(s%3600/60)).padStart(2,'0'),ss=String(s%60).padStart(2,'0');
    $('countdown').textContent=`${hh}:${mm}:${ss}`;
    maybeNotify(np,s);
  };
  tick();countdownTimer=setInterval(tick,1000);
}
async function fetchPrayerByCity(){
  const city=$('cityInput').value.trim(),country=$('countryInput').value.trim(),method=$('methodSel').value;
  if(!city||!country){toast('اكتب المدينة والدولة أولاً');return}
  $('prayerStatus').textContent='جارٍ جلب المواقيت...';
  try{
    const r=await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`);
    const d=await r.json();
    if(!d.data)throw new Error('no data');
    prayerTimes=d.data.timings;store.set('prayerTimes',prayerTimes);store.set('prayerDate',new Date().toISOString().slice(0,10));
    store.set('prayerPlace',{city,country,method});
    $('prayerStatus').textContent=`مواقيت ${city}، ${country} — ${d.data.date.readable} (${d.data.date.hijri.date} هـ)`;
    renderPrayer();toast('تم تحديث مواقيت الصلاة ✓');
  }catch(e){$('prayerStatus').textContent='تعذر جلب المواقيت — تحقق من الاتصال واسم المدينة.'}
}
async function fetchPrayerByCoords(lat,lon){
  const method=$('methodSel').value;
  const r=await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=${method}`);
  const d=await r.json();if(!d.data)throw new Error('no data');
  prayerTimes=d.data.timings;store.set('prayerTimes',prayerTimes);store.set('prayerDate',new Date().toISOString().slice(0,10));store.set('prayerPlace',{city:'موقعي الحالي',country:'',method});renderPrayer();
}
function qiblaBearing(lat,lon){
  const kaabaLat=21.4225*Math.PI/180,kaabaLon=39.8262*Math.PI/180;
  const phi=lat*Math.PI/180,dLon=kaabaLon-lon*Math.PI/180;
  const y=Math.sin(dLon),x=Math.cos(phi)*Math.tan(kaabaLat)-Math.sin(phi)*Math.cos(dLon);
  return (Math.atan2(y,x)*180/Math.PI+360)%360;
}
function renderQibla(){
  if(!userCoords){$('qiblaText').textContent='فعّل موقعك من زر «موقعي» لحساب اتجاه القبلة.';return}
  const b=qiblaBearing(userCoords.lat,userCoords.lon);
  $('qiblaNeedle').style.transform=`rotate(${b-90}deg)`;
  $('qiblaText').textContent=`اتجاه القبلة من موقعك: ${b.toFixed(1)}° من الشمال.`;
}
function renderHijriCal(){
  const now=new Date();let y,m,today;
  try{
    const parts=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(now);
    const get=t=>+parts.find(p=>p.type===t).value;today=get('day');m=get('month');y=get('year');
  }catch(e){$('hijriCal').innerHTML='<p class="muted">التقويم الهجري غير مدعوم في هذا المتصفح.</p>';return}
  const months=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
  let html=`<div style="grid-column:1/-1;font-weight:900">${months[m-1]} ${y} هـ</div>`;
  for(let d=1;d<=30;d++)html+=`<div class="${d===today?'today':''}">${d}</div>`;
  $('hijriCal').innerHTML=html;
}

/* ---------- Quran ---------- */
let currentSurah=null,currentAyahs=[];
function renderSurahs(){
  const q=($('surahSearch').value||'').trim().toLowerCase();
  const juz=$('juzFilter').value;
  const juzStart=[1,2,2,3,4,4,5,6,7,8,9,11,12,15,17,18,21,23,25,27,29,33,36,39,41,46,51,58,67,78];
  const list=SURAHS.filter(s=>{
    if(q&&!(s[1].includes(q)||s[2].toLowerCase().includes(q)||String(s[0])===q))return false;
    if(juz){const j=+juz;const start=juzStart[j-1],end=j<30?juzStart[j]:114;if(s[0]<start||s[0]>end)return false}
    return true;
  });
  $('surahList').innerHTML=list.map(s=>`<div class="item surah-row" data-n="${s[0]}"><div class="surah-num">${s[0]}</div><div class="grow"><strong>سورة ${esc(s[1])}</strong><div class="meta">${esc(s[2])} • ${s[3]} آية • ${s[4]==='Meccan'?'مكية':'مدنية'}</div></div><span>›</span></div>`).join('')||'<p class="muted">لا توجد نتائج.</p>';
  $('surahList').querySelectorAll('.surah-row').forEach(r=>r.onclick=()=>openSurah(+r.dataset.n));
}
async function openSurah(n){
  currentSurah=n;go('quran');
  $('surahList').classList.add('hidden');$('surahTools').classList.add('hidden');$('reader').classList.remove('hidden');window.scrollTo({top:0});
  $('readerTitle').textContent='سورة '+SURAHS[n-1][1];
  $('ayahs').innerHTML='<p class="muted">جارٍ تحميل السورة من مصدر موثق...</p>';
  try{
    const trans=$('translationSel').value;
    const reqs=[fetch(`https://api.alquran.cloud/v1/surah/${n}`).then(r=>r.json())];
    if(trans)reqs.push(fetch(`https://api.alquran.cloud/v1/surah/${n}/${trans}`).then(r=>r.json()));
    const [ar,tr]=await Promise.all(reqs);
    if(!ar.data)throw new Error('no data');
    currentAyahs=ar.data.ayahs;
    const bookmarks=store.get('bookmarks',[]),favs=store.get('favVerses',[]);
    $('ayahs').innerHTML=currentAyahs.map((a,i)=>{
      const marked=bookmarks.some(b=>b.surah===n&&b.ayah===a.numberInSurah);
      const fav=favs.some(b=>b.surah===n&&b.ayah===a.numberInSurah);
      return `<p class="ayah" style="font-size:${$('fontRange').value}px">${esc(a.text)} <span class="num">${a.numberInSurah}</span></p>
      ${tr&&tr.data?`<p class="translation">${esc(tr.data.ayahs[i].text)}</p>`:''}
      <div class="ayah-actions">
        <button class="mini-btn" data-act="bookmark" data-ayah="${a.numberInSurah}">${marked?'🔖 محفوظة':'🔖 علامة'}</button>
        <button class="mini-btn" data-act="fav" data-ayah="${a.numberInSurah}">${fav?'⭐ مفضلة':'☆ تفضيل'}</button>
        <button class="mini-btn" data-act="share" data-ayah="${a.numberInSurah}">مشاركة</button>
      </div>`;
    }).join('');
    $('ayahs').querySelectorAll('button').forEach(b=>b.onclick=()=>{ayahAction(b.dataset.act,n,+b.dataset.ayah);if(b.dataset.act==='bookmark')b.textContent=b.textContent.includes('محفوظة')?'🔖 علامة':'🔖 محفوظة';if(b.dataset.act==='fav')b.textContent=b.textContent.includes('⭐')?'☆ تفضيل':'⭐ مفضلة'});
    store.set('lastRead',{surah:n,ayah:1});renderHome();
  }catch(e){
    $('ayahs').innerHTML='<p class="note">تعذر تحميل السورة — تحقق من الاتصال ثم أعد المحاولة. السور المحملة سابقاً تبقى متاحة دون اتصال.</p>';
  }
}
function ayahAction(act,surah,ayah){
  if(act==='bookmark'||act==='fav'){
    const key=act==='bookmark'?'bookmarks':'favVerses';
    let arr=store.get(key,[]);
    if(arr.some(b=>b.surah===surah&&b.ayah===ayah))arr=arr.filter(b=>!(b.surah===surah&&b.ayah===ayah));
    else arr.push({surah,ayah});
    store.set(key,arr);store.set('lastRead',{surah,ayah});toast('حُفظ ✓');renderMyData();renderHome();
  }else{
    const a=currentAyahs.find(x=>x.numberInSurah===ayah);
    shareText(`سورة ${SURAHS[surah-1][1]} — الآية ${ayah}\n${a?a.text:''}`);
  }
}
function shareText(text){
  if(navigator.share)navigator.share({text}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast('نُسخ النص ✓'));
}

/* ---------- Audio ---------- */
let ayahQueue=[],ayahIdx=0;
function reciter(){return RECITERS.find(r=>r.id===$('reciterSel').value)||RECITERS[0]}
function surahAudioUrl(n){return `https://cdn.islamic.network/quran/audio-surah/128/${reciter().id}/${n}.mp3`}
async function loadAudio(n,autoplay=false){
  const player=$('player');ayahQueue=[];ayahIdx=0;
  $('audioSurahSel').value=n;
  if(reciter().mode==='surah'){
    player.src=surahAudioUrl(n);
    $('downloadAudio').href=player.src;
    $('audioStatus').textContent=`سورة ${SURAHS[n-1][1]} — ${reciter().name}`;
  }else{
    $('audioStatus').textContent='جارٍ تجهيز تلاوة الآيات...';
    try{
      const r=await fetch(`https://api.alquran.cloud/v1/surah/${n}`);const d=await r.json();
      ayahQueue=d.data.ayahs.map(a=>a.number);
      player.src=`https://cdn.islamic.network/quran/audio/128/${reciter().id}/${ayahQueue[0]}.mp3`;
      $('downloadAudio').href=player.src;
      $('audioStatus').textContent=`سورة ${SURAHS[n-1][1]} — ${reciter().name} (تلاوة آية آية، ${ayahQueue.length} آية)`;
    }catch(e){$('audioStatus').textContent='تعذر تجهيز التلاوة — تحقق من الاتصال.';return}
  }
  player.playbackRate=+$('speedSel').value;
  const hist=store.get('audioHistory',[]).filter(h=>h.surah!==n);
  hist.unshift({surah:n,reciter:reciter().name,at:Date.now()});
  store.set('audioHistory',hist.slice(0,10));renderAudioHistory();
  if(autoplay)player.play().catch(()=>toast('اضغط زر التشغيل'));
}
function renderAudioHistory(){
  const hist=store.get('audioHistory',[]);
  $('audioHistory').innerHTML=hist.length?hist.map(h=>`<div class="item row"><span class="grow">سورة ${esc(SURAHS[h.surah-1][1])} — ${esc(h.reciter)}</span><button class="mini-btn" data-n="${h.surah}">تشغيل</button></div>`).join(''):'<p class="muted">لا يوجد سجل بعد.</p>';
  $('audioHistory').querySelectorAll('button').forEach(b=>b.onclick=()=>loadAudio(+b.dataset.n,true));
}

/* ---------- Adhkar ---------- */
let adhkarCat='morning';
function renderAdhkar(){
  $('adhkarCats').innerHTML=Object.entries(ADHKAR).map(([k,v])=>`<button class="chip ${k===adhkarCat?'on':''}" data-k="${k}">${esc(v.label)}</button>`).join('');
  $('adhkarCats').querySelectorAll('button').forEach(b=>b.onclick=()=>{adhkarCat=b.dataset.k;renderAdhkar()});
  const favs=store.get('favAdhkar',[]);
  $('adhkarList').innerHTML=ADHKAR[adhkarCat].items.map((it,i)=>{
    const id=adhkarCat+':'+i;const fav=favs.includes(id);
    return `<div class="item"><p class="big-ar">${esc(it.text)}</p>
    <p class="meta">المصدر: ${esc(it.source)} • التكرار: ${it.count}</p>
    <div class="row wrap">
      <button class="counter-btn" data-count="${it.count}" data-left="${it.count}">${it.count}</button>
      <button class="mini-btn" data-fav="${id}">${fav?'⭐ مفضل':'☆ تفضيل'}</button>
      <button class="mini-btn" data-share="${i}">مشاركة</button>
    </div></div>`;
  }).join('');
  $('adhkarList').querySelectorAll('.counter-btn').forEach(b=>b.onclick=()=>{
    let left=+b.dataset.left-1;if(left<0)left=+b.dataset.count;
    b.dataset.left=left;b.textContent=left;
    b.classList.toggle('done',left===0);if(left===0)toast('أتممت العدد — تقبل الله ✓');
  });
  $('adhkarList').querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{
    let f=store.get('favAdhkar',[]);
    f=f.includes(b.dataset.fav)?f.filter(x=>x!==b.dataset.fav):[...f,b.dataset.fav];
    store.set('favAdhkar',f);renderAdhkar();renderMyData();
  });
  $('adhkarList').querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{
    const it=ADHKAR[adhkarCat].items[+b.dataset.share];
    shareText(it.text+'\nالمصدر: '+it.source);
  });
}

/* ---------- Library / Learn / Fiqh ---------- */
let libCat='الكل';
function allArticles(){return [...ARTICLES,...store.get('customArticles',[])]}
function renderLibrary(){
  const cats=['الكل',...new Set(allArticles().map(a=>a.cat))];
  $('libraryCats').innerHTML=cats.map(c=>`<button class="chip ${c===libCat?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  $('libraryCats').querySelectorAll('button').forEach(b=>b.onclick=()=>{libCat=b.dataset.c;renderLibrary()});
  const favs=store.get('favArticles',[]);
  $('libraryList').innerHTML=allArticles().filter(a=>libCat==='الكل'||a.cat===libCat).map(a=>`
    <article class="item"><span class="meta">${esc(a.cat)}</span><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p>
    <p class="meta">المرجع: ${esc(a.source)}</p>
    <div class="row"><button class="mini-btn" data-fav="${esc(a.title)}">${favs.includes(a.title)?'⭐ مفضل':'☆ تفضيل'}</button>
    <button class="mini-btn" data-share="${esc(a.title)}">مشاركة</button></div></article>`).join('');
  $('libraryList').querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{
    let f=store.get('favArticles',[]);f=f.includes(b.dataset.fav)?f.filter(x=>x!==b.dataset.fav):[...f,b.dataset.fav];
    store.set('favArticles',f);renderLibrary();renderMyData();
  });
  $('libraryList').querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{
    const a=allArticles().find(x=>x.title===b.dataset.share);if(a)shareText(a.title+'\n'+a.body+'\nالمرجع: '+a.source);
  });
  $('fiqhList').innerHTML=FIQH.map(f=>`<article class="item"><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></article>`).join('');
  $('guidesList').innerHTML=GUIDES.map(g=>`<article class="item"><h3>${esc(g.title)}</h3><p>${esc(g.body)}</p></article>`).join('');
}
function renderLearn(){
  const done=store.get('completedLessons',[]);
  $('learnPaths').innerHTML=PATHS.map(p=>{
    const total=p.lessons.length,finished=p.lessons.filter((_,i)=>done.includes(p.id+':'+i)).length;
    return `<div class="item"><h3>${esc(p.title)}</h3>
    <div class="progress"><div style="width:${total?finished/total*100:0}%"></div></div>
    <p class="meta">${finished} من ${total} دروس ${finished===total?'• 🏅 أكملت المسار':''}</p>
    ${p.lessons.map((l,i)=>`<label class="check" style="padding:7px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-path="${p.id}" data-i="${i}" ${done.includes(p.id+':'+i)?'checked':''}> ${esc(l)}</label>`).join('')}
    </div>`;
  }).join('');
  $('learnPaths').querySelectorAll('input[type=checkbox]').forEach(cb=>cb.onchange=()=>{
    let d=store.get('completedLessons',[]);const id=cb.dataset.path+':'+cb.dataset.i;
    d=cb.checked?[...new Set([...d,id])]:d.filter(x=>x!==id);
    store.set('completedLessons',d);renderLearn();toast('حُفظ تقدمك ✓');
  });
}

/* ---------- Quiz ---------- */
let quizState=null;
function scoreQuiz(answers,questions){return answers.reduce((s,a,i)=>s+(a===questions[i].a?1:0),0)}
function renderQuizCats(){
  const cats=['الكل',...new Set(QUIZ.map(q=>q.cat))];
  $('quizCat').innerHTML=cats.map(c=>`<option>${esc(c)}</option>`).join('');
  renderQuizScores();
}
function renderQuizScores(){
  const scores=store.get('quizScores',[]);
  $('quizScores').innerHTML=scores.length?scores.slice(0,8).map(s=>`<div class="item row"><span class="grow">${esc(s.cat)}</span><strong>${s.score}/${s.total}</strong></div>`).join(''):'<p class="muted">لا توجد نتائج بعد — ابدأ أول اختبار.</p>';
}
function startQuiz(){
  const cat=$('quizCat').value,diff=$('quizDiff').value;
  let qs=QUIZ.filter(q=>(cat==='الكل'||q.cat===cat)&&(diff==='all'||q.diff===diff));
  qs=[...qs].sort(()=>Math.random()-0.5).slice(0,8);
  if(!qs.length){toast('لا توجد أسئلة بهذا الاختيار');return}
  quizState={qs,idx:0,answers:[]};renderQuestion();
}
function renderQuestion(){
  const {qs,idx}=quizState;const q=qs[idx];
  $('quizBox').innerHTML=`<p class="meta">السؤال ${idx+1} من ${qs.length} • ${esc(q.cat)} • ${{easy:'سهل',medium:'متوسط',hard:'صعب'}[q.diff]||esc(q.diff)}</p>
  <h3>${esc(q.q)}</h3>
  ${q.opts.map((o,i)=>`<button class="quiz-opt" data-i="${i}">${esc(o)}</button>`).join('')}
  <div id="quizWhy"></div>`;
  $('quizBox').querySelectorAll('.quiz-opt').forEach(b=>b.onclick=()=>{
    const chosen=+b.dataset.i;quizState.answers.push(chosen);
    $('quizBox').querySelectorAll('.quiz-opt').forEach((x,i)=>{
      x.disabled=true;
      if(i===q.a)x.classList.add('correct');else if(i===chosen)x.classList.add('wrong');
    });
    $('quizWhy').innerHTML=`<p class="note">${chosen===q.a?'✅ أحسنت!':'❌ الإجابة الصحيحة: '+esc(q.opts[q.a])}<br>${esc(q.why)}</p>
    <button class="btn primary" id="quizNext">${idx+1<qs.length?'السؤال التالي':'النتيجة'}</button>`;
    $('quizNext').onclick=()=>{
      if(idx+1<qs.length){quizState.idx++;renderQuestion()}
      else{
        const score=scoreQuiz(quizState.answers,qs);
        const scores=store.get('quizScores',[]);
        scores.unshift({cat:$('quizCat').value,score,total:qs.length,at:Date.now()});
        store.set('quizScores',scores);renderQuizScores();
        $('quizBox').innerHTML=`<div class="center"><div style="font-size:56px">${score===qs.length?'🏆':score>=qs.length/2?'🌟':'🌱'}</div>
        <h3>نتيجتك: ${score} من ${qs.length}</h3><p class="muted">${score===qs.length?'ممتاز! أكملت الاختبار بنجاح.':'واصل التعلم، فكل محاولة تقربك أكثر.'}</p></div>`;
      }
    };
  });
}

/* ---------- Search ---------- */
function doSearch(){
  const q=($('globalSearch').value||'').trim().toLowerCase();const f=$('searchFilter').value;
  if(!q){$('searchResults').innerHTML='<p class="muted">اكتب كلمة للبحث.</p>';return}
  const out=[];
  if(f==='all'||f==='surah')SURAHS.filter(s=>s[1].includes(q)||s[2].toLowerCase().includes(q)).forEach(s=>out.push({kind:'سورة',title:'سورة '+s[1],body:s[2]+' • '+s[3]+' آية',act:()=>{go('quran');openSurah(s[0])}}));
  if(f==='all'||f==='adhkar')Object.entries(ADHKAR).forEach(([k,v])=>v.items.forEach(it=>{if(it.text.includes(q)||v.label.includes(q))out.push({kind:'ذكر',title:v.label,body:it.text,act:()=>{adhkarCat=k;go('adhkar');renderAdhkar()}})}));
  if(f==='all'||f==='article')allArticles().filter(a=>(a.title+a.body).includes(q)).forEach(a=>out.push({kind:'مقال',title:a.title,body:a.body,act:()=>{libCat=a.cat;go('learn');renderLibrary()}}));
  if(f==='all'||f==='lesson')PATHS.forEach(p=>p.lessons.forEach(l=>{if((p.title+l).includes(q))out.push({kind:'درس',title:p.title,body:l,act:()=>go('learn')})}));
  $('searchResults').innerHTML=out.length?out.slice(0,30).map((r,i)=>`<div class="item" data-i="${i}" style="cursor:pointer"><span class="meta">${esc(r.kind)}</span><h3>${esc(r.title)}</h3><p>${esc(r.body)}</p></div>`).join(''):'<p class="muted">لا توجد نتائج مطابقة.</p>';
  $('searchResults').querySelectorAll('.item').forEach(el=>el.onclick=()=>out[+el.dataset.i].act());
}

/* ---------- Local auth (cloud via Supabase when configured) ---------- */
function currentUser(){return store.get('session',null)}
async function hashPw(pw){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('muslim:'+pw));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
function supabaseConfigured(){
  const c=window.MUSLIM_CONFIG||{};
  return !!(c.SUPABASE_URL&&c.SUPABASE_ANON_KEY);
}
function renderAuth(){
  const user=currentUser();const cloud=supabaseConfigured();
  if(user){
    $('authCard').innerHTML=`<h3>👤 ${esc(user.name)}</h3><p class="muted">${esc(user.email)} ${user.admin?'• مدير (محلي)':''}</p>
    <p class="muted">${cloud?'الاتصال السحابي مُهيأ في config.js.':'حساب محلي على هذا الجهاز. فعّل المزامنة السحابية بإضافة مفاتيح Supabase في config.js (انظر README).'}</p>
    <div class="row wrap"><button class="btn ghost" id="logoutBtn">تسجيل الخروج</button>
    <button class="btn ghost" id="deleteAccountBtn" style="color:#B42318">حذف الحساب</button></div>`;
    $('logoutBtn').onclick=()=>{store.set('session',null);renderAuth();renderHome();toast('تم تسجيل الخروج')};
    $('deleteAccountBtn').onclick=()=>{
      if(!confirm('حذف حسابك المحلي وبياناته على هذا الجهاز؟'))return;
      let users=store.get('users',[]);users=users.filter(u=>u.email!==user.email);
      store.set('users',users);store.set('session',null);renderAuth();renderHome();toast('حُذف الحساب');
    };
    $('adminCard').classList.toggle('hidden',!user.admin);
  }else{
    $('adminCard').classList.add('hidden');
    $('authCard').innerHTML=`<h3>تسجيل الدخول / إنشاء حساب</h3>
    <p class="muted">وضع الضيف يعمل بدون حساب. الحساب المحلي يحفظ جلستك على هذا الجهاز، والمزامنة بين الأجهزة تتفعل بعد ربط Supabase.</p>
    <input id="authName" placeholder="الاسم (عند إنشاء حساب)">
    <input id="authEmail" type="email" placeholder="البريد الإلكتروني" autocomplete="email">
    <input id="authPass" type="password" placeholder="كلمة المرور" autocomplete="current-password">
    <input id="authPass2" type="password" placeholder="تأكيد كلمة المرور (عند إنشاء حساب)" autocomplete="new-password">
    <div class="row wrap">
      <button class="btn primary" id="loginBtn">تسجيل الدخول</button>
      <button class="btn gold" id="registerBtn">إنشاء حساب</button>
      <button class="btn ghost" id="resetBtn">نسيت كلمة المرور؟</button>
    </div>
    <p class="muted" id="authStatus"></p>`;
    $('registerBtn').onclick=async()=>{
      const name=$('authName').value.trim(),email=$('authEmail').value.trim().toLowerCase(),pw=$('authPass').value,pw2=$('authPass2').value;
      if(!name||!email.includes('@')||pw.length<6){$('authStatus').textContent='أدخل الاسم وبريداً صحيحاً وكلمة مرور من 6 أحرف على الأقل.';return}
      if(pw!==pw2){$('authStatus').textContent='كلمتا المرور غير متطابقتين.';return}
      const users=store.get('users',[]);
      if(users.some(u=>u.email===email)){$('authStatus').textContent='هذا البريد مسجل مسبقاً — سجّل الدخول.';return}
      const user={name,email,pwHash:await hashPw(pw),admin:users.length===0,created:Date.now()};
      users.push(user);store.set('users',users);
      store.set('session',{name,email,admin:user.admin});
      renderAuth();renderHome();renderMyData();
      toast(user.admin?'أُنشئ حسابك (أول حساب = مدير محلي) ✓':'أُنشئ حسابك ✓');
    };
    $('loginBtn').onclick=async()=>{
      const email=$('authEmail').value.trim().toLowerCase(),pw=$('authPass').value;
      const user=store.get('users',[]).find(u=>u.email===email);
      if(!user||user.pwHash!==await hashPw(pw)){$('authStatus').textContent='بيانات الدخول غير صحيحة.';return}
      store.set('session',{name:user.name,email,admin:!!user.admin});
      renderAuth();renderHome();renderMyData();toast('مرحباً بعودتك ✓');
    };
    $('resetBtn').onclick=async()=>{
      const email=$('authEmail').value.trim().toLowerCase();
      const users=store.get('users',[]);const user=users.find(u=>u.email===email);
      if(!user){$('authStatus').textContent='لا يوجد حساب محلي بهذا البريد. إعادة التعيين عبر البريد تتفعل مع Supabase Auth.';return}
      const code=String(Math.floor(100000+Math.random()*900000));
      store.set('resetCode',{email,code});
      $('authStatus').innerHTML=`رمز إعادة التعيين المحلي (يُعرض هنا لأن لا خادم بريد بعد): <strong>${code}</strong><br>
      <input id="resetCodeInput" placeholder="أدخل الرمز"><input id="resetNewPass" type="password" placeholder="كلمة المرور الجديدة">
      <button class="btn primary" id="resetConfirmBtn">تعيين كلمة المرور</button>`;
      $('resetConfirmBtn').onclick=async()=>{
        const saved=store.get('resetCode',null);
        if(!saved||saved.email!==email||$('resetCodeInput').value.trim()!==saved.code){toast('الرمز غير صحيح');return}
        const np=$('resetNewPass').value;if(np.length<6){toast('كلمة المرور قصيرة');return}
        user.pwHash=await hashPw(np);store.set('users',users);store.set('resetCode',null);
        toast('تم تعيين كلمة مرور جديدة ✓ سجّل الدخول الآن');renderAuth();
      };
    };
  }
}
function renderMyData(){
  const b=store.get('bookmarks',[]),fv=store.get('favVerses',[]),fa=store.get('favAdhkar',[]),
        far=store.get('favArticles',[]),lessons=store.get('completedLessons',[]),last=store.get('lastRead',null);
  $('myData').innerHTML=`
    <p>📖 آخر قراءة: ${last?'سورة '+esc(SURAHS[last.surah-1][1])+' — الآية '+last.ayah:'—'}</p>
    <p>🔖 علامات الآيات: ${b.length} • ⭐ آيات مفضلة: ${fv.length}</p>
    <p>🤲 أذكار مفضلة: ${fa.length} • 📰 مقالات مفضلة: ${far.length}</p>
    <p>🎓 دروس مكتملة: ${lessons.length}</p>
    ${b.length?'<h4>علاماتك</h4>'+b.map(x=>`<div class="item row"><span class="grow">سورة ${esc(SURAHS[x.surah-1][1])} — الآية ${x.ayah}</span><button class="mini-btn" data-open="${x.surah}">فتح</button></div>`).join(''):''}`;
  $('myData').querySelectorAll('[data-open]').forEach(btn=>btn.onclick=()=>{go('quran');openSurah(+btn.dataset.open)});
}

/* ---------- Notifications ---------- */
const NOTIF_KEYS=[['prayer','تذكير الصلاة'],['morning','أذكار الصباح'],['evening','أذكار المساء'],['verse','آية اليوم'],['learn','تذكير التعلم']];
function renderNotif(){
  const s=store.get('notifSettings',{prayer:true,morning:true,evening:true,verse:false,learn:false});
  $('notifSettings').innerHTML=NOTIF_KEYS.map(([k,label])=>`<label class="check" style="padding:8px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-k="${k}" ${s[k]?'checked':''}> ${label}</label>`).join('');
  $('notifSettings').querySelectorAll('input').forEach(cb=>cb.onchange=()=>{s[cb.dataset.k]=cb.checked;store.set('notifSettings',s);toast('حُفظت إعدادات الإشعارات ✓')});
}
let lastNotified='';
function maybeNotify(np,secondsLeft){
  const s=store.get('notifSettings',{});
  if(!s.prayer||!('Notification' in window)||Notification.permission!=='granted')return;
  if(secondsLeft<=600&&secondsLeft>540){
    const key=np.name+np.at.toDateString();
    if(lastNotified===key)return;lastNotified=key;
    new Notification('مُسْلِم — اقتربت صلاة '+PRAYER_NAMES[np.name],{body:'تبقى نحو 10 دقائق على صلاة '+PRAYER_NAMES[np.name],icon:'logo.svg'});
  }
}

/* ---------- Admin (local) ---------- */
function renderAdmin(){
  const items=store.get('customArticles',[]);
  $('adminList').innerHTML=items.length?items.map((a,i)=>`<div class="item row"><span class="grow">${esc(a.title)}</span><button class="mini-btn" data-del="${i}">حذف</button></div>`).join(''):'<p class="muted">لا محتوى محلي مضاف بعد.</p>';
  $('adminList').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
    const arr=store.get('customArticles',[]);arr.splice(+b.dataset.del,1);
    store.set('customArticles',arr);renderAdmin();renderLibrary();toast('حُذف');
  });
}

/* ---------- Init ---------- */
function init(){
  if(store.get('theme','light')==='dark')document.body.classList.add('dark');
  const syncThemeIcon=()=>$('themeBtn').textContent=document.body.classList.contains('dark')?'☀️':'🌙';
  syncThemeIcon();
  $('themeBtn').onclick=()=>{
    document.body.classList.toggle('dark');syncThemeIcon();
    store.set('theme',document.body.classList.contains('dark')?'dark':'light');
  };
  $('changeCityBtn').onclick=()=>{go('prayer');setTimeout(()=>$('cityInput').focus(),350)};
  $('moreClose').onclick=()=>$('moreSheet').classList.add('hidden');
  $('moreSheet').addEventListener('click',e=>{if(e.target.id==='moreSheet')$('moreSheet').classList.add('hidden')});
  $('langSelect').onchange=e=>{lang=e.target.value;store.set('lang',lang);applyLang()};
  $('obLang').onchange=e=>{lang=e.target.value;store.set('lang',lang);applyLang();renderOb()};
  $('obSkip').onclick=finishOb;
  $('obNext').onclick=()=>{if(obIdx<OB.length-1){obIdx++;renderOb()}else finishOb()};
  setTimeout(()=>{$('splash').classList.add('done');
    if(!store.get('onboarded',false)){$('onboarding').classList.remove('hidden');renderOb()}
  },1500);

  const juzSel=$('juzFilter');
  for(let j=1;j<=30;j++){const o=document.createElement('option');o.value=j;o.textContent='الجزء '+j;juzSel.appendChild(o)}
  $('surahSearch').oninput=renderSurahs;juzSel.onchange=renderSurahs;
  $('backToSurahs').onclick=()=>{$('reader').classList.add('hidden');$('surahList').classList.remove('hidden');$('surahTools').classList.remove('hidden')};
  $('fontRange').value=store.get('fontSize',30);
  $('fontRange').oninput=e=>{store.set('fontSize',+e.target.value);document.querySelectorAll('.ayah').forEach(a=>a.style.fontSize=e.target.value+'px')};
  $('translationSel').onchange=()=>{if(currentSurah)openSurah(currentSurah)};
  $('readerThemeBtn').onclick=()=>$('ayahs').classList.toggle('dark');
  $('continueBtn').onclick=()=>{const last=store.get('lastRead',null);go('quran');openSurah(last?last.surah:1)};

  $('reciterSel').innerHTML=RECITERS.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('');
  $('reciterSel').value=store.get('reciter','ar.alafasy');
  $('audioSurahSel').innerHTML=SURAHS.map(s=>`<option value="${s[0]}">${s[0]}. سورة ${esc(s[1])}</option>`).join('');
  $('reciterSel').onchange=e=>{store.set('reciter',e.target.value);loadAudio(+$('audioSurahSel').value)};
  $('audioSurahSel').onchange=e=>loadAudio(+e.target.value);
  const player=$('player');
  $('playBtn').onclick=()=>{
    if(!player.src)loadAudio(+$('audioSurahSel').value,true);
    else if(player.paused)player.play();else player.pause();
  };
  player.onplay=()=>{$('playBtn').textContent='⏸';$('wave').classList.add('playing')};
  player.onpause=()=>{$('playBtn').textContent='▶';$('wave').classList.remove('playing')};
  player.onended=()=>{
    if(ayahQueue.length&&ayahIdx<ayahQueue.length-1){
      ayahIdx++;player.src=`https://cdn.islamic.network/quran/audio/128/${reciter().id}/${ayahQueue[ayahIdx]}.mp3`;
      player.play().catch(()=>{});
      $('audioStatus').textContent=`الآية ${ayahIdx+1} من ${ayahQueue.length}`;
    }else if($('repeatChk').checked){loadAudio(+$('audioSurahSel').value,true)}
  };
  $('speedSel').onchange=e=>player.playbackRate=+e.target.value;
  $('prevSurahBtn').onclick=()=>loadAudio(Math.max(1,+$('audioSurahSel').value-1),true);
  $('nextSurahBtn').onclick=()=>loadAudio(Math.min(114,+$('audioSurahSel').value+1),true);

  $('loadPrayerBtn').onclick=fetchPrayerByCity;
  $('geoBtn').onclick=()=>{
    if(!navigator.geolocation){toast('الموقع الجغرافي غير متاح');return}
    navigator.geolocation.getCurrentPosition(async pos=>{
      userCoords={lat:pos.coords.latitude,lon:pos.coords.longitude};
      store.set('coords',userCoords);renderQibla();
      try{await fetchPrayerByCoords(userCoords.lat,userCoords.lon);toast('تم تحديث المواقيت من موقعك ✓')}
      catch(e){toast('تعذر جلب المواقيت من الموقع')}
    },()=>toast('رفضت إذن الموقع — اختر مدينتك يدوياً'));
  };
  $('compassBtn').onclick=async()=>{
    const handler=e=>{
      if(e.alpha==null||!userCoords)return;
      const b=qiblaBearing(userCoords.lat,userCoords.lon);
      $('qiblaNeedle').style.transform=`rotate(${b-e.alpha-90}deg)`;
    };
    if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'){
      try{if(await DeviceOrientationEvent.requestPermission()==='granted')window.addEventListener('deviceorientation',handler)}catch(e){}
    }else window.addEventListener('deviceorientation',handler);
    toast('البوصلة مفعلة إن كان جهازك يدعمها');
  };

  $('startQuizBtn').onclick=startQuiz;
  $('globalSearch').oninput=doSearch;$('searchFilter').onchange=doSearch;
  $('notifPermBtn').onclick=async()=>{
    if(!('Notification' in window)){toast('الإشعارات غير مدعومة في هذا المتصفح');return}
    const p=await Notification.requestPermission();
    toast(p==='granted'?'تم منح إذن الإشعارات ✓':'لم يُمنح إذن الإشعارات');
  };
  $('adminAddBtn').onclick=()=>{
    const title=$('adminTitle').value.trim(),body=$('adminBody').value.trim(),source=$('adminSource').value.trim()||'محتوى محلي';
    if(!title||!body){toast('اكتب العنوان والنص');return}
    const arr=store.get('customArticles',[]);
    arr.unshift({cat:'محتوى مضاف',title,body,source});
    store.set('customArticles',arr);
    $('adminTitle').value='';$('adminBody').value='';$('adminSource').value='';
    renderAdmin();renderLibrary();toast('أُضيف المقال ✓');
  };

  let deferredInstall=null;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
  $('installBtn').onclick=async()=>{
    if(deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null}
    else toast('للتثبيت: افتح قائمة المتصفح واختر «إضافة إلى الشاشة الرئيسية»');
  };
  const setOffline=()=>$('offlineBadge').classList.toggle('hidden',navigator.onLine);
  window.addEventListener('online',setOffline);window.addEventListener('offline',setOffline);setOffline();

  const place=store.get('prayerPlace',null);
  if(place){$('cityInput').value=place.city;$('countryInput').value=place.country;$('methodSel').value=place.method}
  else{$('cityInput').value='Algiers';$('countryInput').value='Algeria'}

  applyLang();renderHome();loadDailyVerse();renderPrayer();renderQibla();renderHijriCal();
  renderSurahs();renderAdhkar();renderLibrary();renderLearn();renderQuizCats();
  renderAuth();renderMyData();renderNotif();renderAdmin();renderAudioHistory();
  loadAudio(store.get('lastRead',{surah:1}).surah||1);
  if(!prayerTimes||store.get('prayerDate','')!==new Date().toISOString().slice(0,10))fetchPrayerByCity();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
document.addEventListener('DOMContentLoaded',init);
if(typeof module!=='undefined')module.exports={qiblaBearing,nextPrayer,scoreQuiz,SURAHS,RECITERS,ADHKAR,QUIZ};
