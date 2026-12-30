/* ANIME X i18n — UI strings AR (default) / EN / FR */
(function(){
const STR={
ar:{home:'الرئيسية',anime:'أنمي',manga:'مانجا',manhwa:'مانهوا',calendar:'التقويم',mylist:'قائمتي',downloads:'التنزيلات',profile:'الملف',search:'بحث',notifications:'الإشعارات',
trending:'الأكثر رواجاً الآن',popular:'الأكثر شعبية',updated:'حُدّث مؤخراً',recent_eps:'حلقات صدرت مؤخراً',recommended:'موصى به لك',continue_watching:'متابعة المشاهدة',continue_reading:'متابعة القراءة',upcoming:'قادم قريباً',popular_manga:'مانجا ومانهوا رائجة',featured:'مميز',
watch:'▶ شاهد',details:'التفاصيل',add_list:'+ قائمتي',in_list:'في قائمتي ✓',completed:'مكتمل',watching:'أشاهده',planned:'أخطط له',paused:'متوقف مؤقتاً',dropped:'تركته',share:'مشاركة',read:'📖 اقرأ',
rating:'التقييم',year:'السنة',episodes:'الحلقات',chapters:'الفصول',status:'الحالة',genres:'التصنيفات',studio:'الاستوديو',season:'الموسم',synopsis:'القصة',related:'أعمال مرتبطة',similar:'قد يعجبك أيضاً',legal_watch:'أين تشاهده قانونياً؟',
no_source:'لا يوجد مصدر فيديو مرخّص متاح داخل التطبيق لهذا العمل حالياً. يمكنك المشاهدة عبر المزوّدين القانونيين التاليين:',test_stream:'▶ تجربة المشغّل بمحتوى اختبار قانوني',test_note:'محتوى اختبار مرخّص (Sintel trailer — Blender Foundation (CC-BY)) لإثبات عمل المشغّل فقط، وليس حلقة من هذا الأنمي.',
search_ph:'ابحث بالعربية أو الإنجليزية أو اليابانية…',genre:'التصنيف',format:'النوع',min_score:'أدنى تقييم',all:'الكل',results:'النتائج',loading:'جارٍ التحميل…',error:'حدث خطأ',retry:'حاول مجدداً',empty:'لا يوجد شيء هنا بعد',api_error:'تعذّر الاتصال بمصدر البيانات (AniList). تحقق من الإنترنت ثم حاول مجدداً.',
offline:'أنت غير متصل — تُعرض البيانات المحفوظة',attribution:'البيانات والصور من AniList. المشاهدة والقراءة عبر المزوّدين القانونيين فقط.',
login:'تسجيل الدخول',signup:'إنشاء حساب',logout:'تسجيل الخروج',email:'البريد الإلكتروني',password:'كلمة المرور',name:'الاسم',forgot:'نسيت كلمة المرور؟',guest:'أنت في وضع الضيف — سجّل الدخول لحفظ تقدمك على هذا الجهاز',local_only:'الحساب محلي على هذا الجهاز. المزامنة السحابية تحتاج إعداد Supabase من المالك (انظر README).',
stats:'إحصائياتي',collections:'مجموعاتي',new_collection:'مجموعة جديدة',settings:'الإعدادات',spoiler:'حماية من الحرق (إخفاء القصة)',reveal:'إظهار القصة',auto_next:'تشغيل الحلقة التالية تلقائياً',
episode:'الحلقة',next_ep:'التالي ⏭',prev_ep:'⏮ السابق',speed:'السرعة',quality:'الجودة',subtitles:'الترجمة',sub_size:'حجم الترجمة',sub_color:'لون الترجمة',sub_bg:'خلفية الترجمة',sub_pos:'موضع الترجمة',fullscreen:'ملء الشاشة',skip_intro:'تخطي المقدمة',skip_outro:'تخطي الخاتمة',
chapter:'الفصل',next_ch:'الفصل التالي',prev_ch:'الفصل السابق',zoom:'التكبير',vertical:'عمودي',single:'صفحة واحدة',double:'صفحتان',dark_read:'وضع ليلي للقراءة',bookmark:'إشارة مرجعية',demo_reader:'قارئ تجريبي: الصفحات التالية أصلية مولّدة محلياً للتجربة فقط وليست صفحات من هذا العمل. القراءة القانونية عبر الروابط الخارجية.',
calendar_title:'مواعيد الحلقات القادمة',downloads_note:'تنزيل الحلقات يحتاج مزوّداً مرخّصاً. هنا تدير المحتوى التجريبي والبيانات المحفوظة للعمل دون اتصال.',admin:'لوحة الإدارة',announcement:'إعلان',save:'حفظ',delete:'حذف',cancel:'إلغاء',close:'إغلاق',
notif_empty:'لا إشعارات جديدة. أضف أنمي لقائمتك لتظهر مواعيد حلقاته هنا.',enable_notif:'تفعيل إشعارات المتصفح',history:'السجل',favorites:'المفضلة',install:'لتثبيت التطبيق: افتح قائمة Chrome ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'},
en:{home:'Home',anime:'Anime',manga:'Manga',manhwa:'Manhwa',calendar:'Calendar',mylist:'My List',downloads:'Downloads',profile:'Profile',search:'Search',notifications:'Notifications',
trending:'Trending Now',popular:'Most Popular',updated:'Recently Updated',recent_eps:'Recently Released Episodes',recommended:'Recommended For You',continue_watching:'Continue Watching',continue_reading:'Continue Reading',upcoming:'Upcoming',popular_manga:'Popular Manga & Manhwa',featured:'Featured',
watch:'▶ Watch',details:'Details',add_list:'+ My List',in_list:'In My List ✓',completed:'Completed',watching:'Watching',planned:'Planned',paused:'Paused',dropped:'Dropped',share:'Share',read:'📖 Read',
rating:'Rating',year:'Year',episodes:'Episodes',chapters:'Chapters',status:'Status',genres:'Genres',studio:'Studio',season:'Season',synopsis:'Synopsis',related:'Related',similar:'You May Also Like',legal_watch:'Where to watch legally',
no_source:'No licensed in-app video source is available for this title yet. Watch via these legal providers:',test_stream:'▶ Test the player with legal test content',test_note:'Licensed test content (Sintel trailer — Blender Foundation (CC-BY)) to prove the player works; not an episode of this anime.',
search_ph:'Search in Arabic, English or Japanese…',genre:'Genre',format:'Format',min_score:'Min rating',all:'All',results:'Results',loading:'Loading…',error:'Something went wrong',retry:'Retry',empty:'Nothing here yet',api_error:'Could not reach the data source (AniList). Check your connection and retry.',
offline:'You are offline — showing saved data',attribution:'Metadata & images by AniList. Watching/reading via legal providers only.',
login:'Log in',signup:'Sign up',logout:'Log out',email:'Email',password:'Password',name:'Name',forgot:'Forgot password?',guest:'Guest mode — log in to save progress on this device',local_only:'Account is local to this device. Cloud sync needs owner Supabase setup (see README).',
stats:'My Statistics',collections:'My Collections',new_collection:'New collection',settings:'Settings',spoiler:'Spoiler protection (hide synopsis)',reveal:'Reveal synopsis',auto_next:'Auto-play next episode',
episode:'Episode',next_ep:'Next ⏭',prev_ep:'⏮ Previous',speed:'Speed',quality:'Quality',subtitles:'Subtitles',sub_size:'Subtitle size',sub_color:'Subtitle color',sub_bg:'Subtitle background',sub_pos:'Subtitle position',fullscreen:'Fullscreen',skip_intro:'Skip intro',skip_outro:'Skip outro',
chapter:'Chapter',next_ch:'Next chapter',prev_ch:'Previous chapter',zoom:'Zoom',vertical:'Vertical',single:'Single page',double:'Double page',dark_read:'Dark reading mode',bookmark:'Bookmark',demo_reader:'Demo reader: pages below are original, locally generated test pages — not pages of this work. Read legally via external links.',
calendar_title:'Upcoming episode schedule',downloads_note:'Episode downloads require a licensed provider. Manage demo content and offline-saved metadata here.',admin:'Admin dashboard',announcement:'Announcement',save:'Save',delete:'Delete',cancel:'Cancel',close:'Close',
notif_empty:'No new notifications. Add anime to your list to see episode dates here.',enable_notif:'Enable browser notifications',history:'History',favorites:'Favorites',install:'To install: Chrome menu → "Install app" / "Add to Home screen".'},
fr:{home:'Accueil',anime:'Anime',manga:'Manga',manhwa:'Manhwa',calendar:'Calendrier',mylist:'Ma liste',downloads:'Téléchargements',profile:'Profil',search:'Recherche',notifications:'Notifications',
trending:'Tendances',popular:'Les plus populaires',updated:'Récemment mis à jour',recent_eps:'Épisodes récents',recommended:'Recommandé pour vous',continue_watching:'Continuer à regarder',continue_reading:'Continuer à lire',upcoming:'À venir',popular_manga:'Manga & manhwa populaires',featured:'À la une',
watch:'▶ Regarder',details:'Détails',add_list:'+ Ma liste',in_list:'Dans ma liste ✓',completed:'Terminé',watching:'En cours',planned:'Prévu',paused:'En pause',dropped:'Abandonné',share:'Partager',read:'📖 Lire',
rating:'Note',year:'Année',episodes:'Épisodes',chapters:'Chapitres',status:'Statut',genres:'Genres',studio:'Studio',season:'Saison',synopsis:'Synopsis',related:'Liés',similar:'Vous aimerez aussi',legal_watch:'Où regarder légalement',
no_source:'Aucune source vidéo licenciée dans l’app pour ce titre. Regardez via ces fournisseurs légaux :',test_stream:'▶ Tester le lecteur (contenu légal)',test_note:'Contenu de test licencié (Sintel trailer — Blender Foundation (CC-BY)), pas un épisode de cet anime.',
search_ph:'Rechercher en arabe, anglais ou japonais…',genre:'Genre',format:'Format',min_score:'Note min.',all:'Tous',results:'Résultats',loading:'Chargement…',error:'Une erreur est survenue',retry:'Réessayer',empty:'Rien ici pour le moment',api_error:'Source de données (AniList) injoignable. Vérifiez la connexion.',
offline:'Hors ligne — données enregistrées',attribution:'Métadonnées et images : AniList. Lecture/visionnage via fournisseurs légaux uniquement.',
login:'Se connecter',signup:'Créer un compte',logout:'Se déconnecter',email:'E-mail',password:'Mot de passe',name:'Nom',forgot:'Mot de passe oublié ?',guest:'Mode invité — connectez-vous pour sauvegarder sur cet appareil',local_only:'Compte local. La synchronisation cloud nécessite Supabase (voir README).',
stats:'Mes statistiques',collections:'Mes collections',new_collection:'Nouvelle collection',settings:'Paramètres',spoiler:'Anti-spoiler (masquer le synopsis)',reveal:'Afficher le synopsis',auto_next:'Épisode suivant automatique',
episode:'Épisode',next_ep:'Suivant ⏭',prev_ep:'⏮ Précédent',speed:'Vitesse',quality:'Qualité',subtitles:'Sous-titres',sub_size:'Taille des sous-titres',sub_color:'Couleur',sub_bg:'Fond',sub_pos:'Position',fullscreen:'Plein écran',skip_intro:'Passer l’intro',skip_outro:'Passer l’outro',
chapter:'Chapitre',next_ch:'Chapitre suivant',prev_ch:'Chapitre précédent',zoom:'Zoom',vertical:'Vertical',single:'Une page',double:'Deux pages',dark_read:'Lecture sombre',bookmark:'Signet',demo_reader:'Lecteur démo : pages originales générées localement, pas celles de cette œuvre. Lecture légale via les liens externes.',
calendar_title:'Prochains épisodes',downloads_note:'Les téléchargements exigent un fournisseur licencié. Gérez ici le contenu démo et les données hors ligne.',admin:'Administration',announcement:'Annonce',save:'Enregistrer',delete:'Supprimer',cancel:'Annuler',close:'Fermer',
notif_empty:'Aucune notification. Ajoutez des anime à votre liste.',enable_notif:'Activer les notifications du navigateur',history:'Historique',favorites:'Favoris',install:'Installer : menu Chrome → « Installer l’application ».'}
};
let lang=localStorage.getItem('animex_lang')||'ar';
window.I18N={
  get lang(){return lang},
  t(k){return (STR[lang]&&STR[lang][k])||STR.ar[k]||k},
  set(l){lang=STR[l]?l:'ar';localStorage.setItem('animex_lang',lang);
    document.documentElement.lang=lang;
    document.documentElement.dir=(lang==='ar')?'rtl':'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=this.t(el.dataset.i18n)});
    const sel=document.getElementById('lang-select');if(sel)sel.value=lang;}
};
})();
