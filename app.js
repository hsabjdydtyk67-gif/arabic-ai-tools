function toast(msg){
  const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),2200);
}
function copyText(id, label){
  const el=document.getElementById(id);
  const text=(el.innerText||'').trim();
  if(!text){ toast('لا توجد نتيجة بعد — ولّد نتيجة أولاً'); return; }
  const done=()=>toast(label ? label+' ✓' : 'تم النسخ ✓');
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(()=>fallbackCopy(text,done)); }
  else fallbackCopy(text,done);
}
function fallbackCopy(text, done){
  const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta);
  ta.select(); try{document.execCommand('copy'); done();}catch(e){ toast('انسخ يدوياً'); }
  document.body.removeChild(ta);
}
function renderList(id, items, prefix){
  document.getElementById(id).innerHTML = items.map((x,i)=>
    `<div class="result-item">${prefix?`<strong>${prefix} ${i+1}:</strong> `:''}${x}</div>`).join('');
}
function escapeHtml(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* 1 — مولد عناوين فيديو */
function generateTitles(){
  const topic=(document.getElementById('titleTopic').value||'').trim();
  if(!topic){ toast('اكتب موضوع الفيديو أولاً'); return; }
  const t=escapeHtml(topic);
  const titles=[
    `${t} — الحقيقة التي لا يخبرك بها أحد`,
    `لماذا ${t}؟ الإجابة ستغير نظرتك`,
    `${t} في 60 ثانية فقط`,
    `5 أخطاء شائعة في ${t} تجنبها`,
    `أسرار ${t} التي يعرفها القليلون`,
    `${t}: الدليل الكامل للمبتدئين`,
    `جرّبت ${t} لمدة أسبوع — هذه النتيجة`,
    `أهم 3 دروس من ${t}`,
    `${t} — قصة مؤثرة ستجعلك تفكر`,
    `هل ${t} فعلاً كما تظن؟ شاهد قبل أن تحكم`
  ];
  renderList('titleResults', titles, '');
}

/* 2 — مولد سكريبت فيديو قصير */
function generateScript(){
  const idea=(document.getElementById('scriptIdea').value||'').trim();
  if(!idea){ toast('اكتب فكرة الفيديو أولاً'); return; }
  const i=escapeHtml(idea);
  const html=
    `<p><strong>🎯 الخطاف (0–5 ثوانٍ):</strong><br>هل تعلم أن ${i}؟ في هذا الفيديو سأخبرك بالحقيقة كاملة.</p>`+
    `<p><strong>📖 الجسم (5–30 ثانية):</strong><br>أولاً، ${i} ليست مجرد فكرة عابرة، بل لها أثر حقيقي في حياتنا اليومية. تخيل شخصاً يواجه هذا الموقف كل يوم دون أن ينتبه. والسر هنا هو أن التغيير يبدأ بخطوة صغيرة: أن تفهم المشكلة، ثم تتصرف بهدوء وحكمة، بدل أن تتركها تكبر.</p>`+
    `<p><strong>✅ الخاتمة (30–40 ثانية):</strong><br>تذكر: ${i} — ابدأ اليوم، ولو بخطوة واحدة صغيرة. وإذا أعجبك الفيديو، شاركه مع من تحب.</p>`;
  document.getElementById('scriptResults').innerHTML=html;
}

/* 3 — ملخص نص */
function summarizeText(){
  const text=(document.getElementById('summaryInput').value||'').trim();
  if(text.length<40){ toast('الصق نصاً أطول (40 حرفاً على الأقل)'); return; }
  const sentences=text.split(/(?<=[.!؟\n])\s+/).map(s=>s.trim()).filter(s=>s.length>10);
  if(sentences.length<=3){ renderList('summaryResults', sentences, ''); return; }
  const words=text.replace(/[^\p{L}\p{N}\s]/gu,'').split(/\s+/).filter(Boolean);
  const freq={}; words.forEach(w=>{ if(w.length>2) freq[w]=(freq[w]||0)+1; });
  const scored=sentences.map(s=>{
    const ws=s.split(/\s+/); let score=0; ws.forEach(w=>{ score+=freq[w]||0; });
    return {s, score: score/Math.max(1,ws.length)};
  });
  scored.sort((a,b)=>b.score-a.score);
  const top=scored.slice(0,3).sort((a,b)=>sentences.indexOf(a.s)-sentences.indexOf(b.s)).map(x=>escapeHtml(x.s));
  renderList('summaryResults', top, '•');
}

/* 4 — عداد كلمات وحروف */
function countWords(){
  const text=document.getElementById('counterInput').value;
  const words=text.trim()? text.trim().split(/\s+/).length : 0;
  const chars=text.length;
  const noSpace=text.replace(/\s/g,'').length;
  const sents=text.trim()? text.split(/[.!؟\n]+/).filter(s=>s.trim().length>0).length : 0;
  document.getElementById('wordCount').textContent=words;
  document.getElementById('charCount').textContent=chars;
  document.getElementById('charNoSpace').textContent=noSpace;
  document.getElementById('sentenceCount').textContent=sents;
  document.getElementById('readTime').textContent=Math.max(words?1:0, Math.ceil(words/180));
}
function clearCounter(){ document.getElementById('counterInput').value=''; countWords(); }

/* 5 — مولد أفكار فيديو */
const IDEAS={
  islamic:[
    'قصة أصحاب الكهف بأسلوب أنمي — درس في الإيمان والثبات',
    'الصبر عند الغضب: لحظة واحدة تمنع ندماً طويلاً',
    'خطأ صغير وأثر كبير: كلمة جارحة تنتشر بين الناس',
    'الصدقة الخفية: عمل صغير يغير يومك كله',
    'بر الوالدين: مكالمة واحدة تعني الكثير',
    'كيف تصلح خطأك إذا لم تستطع الوصول للناس؟',
    'التوبة وحدها لا تكفي — ماذا بعد التوبة؟',
    'الغيبة تنتقل كالنار من مجلس إلى مجلس'
  ],
  funny:[
    'بائع متجول في سوق الجزائر يتفاوض بطريقة مضحكة مع زبون',
    'رجل يحاول ركن سيارته في شارع مزدحم — كل مرة يحدث موقف جديد',
    'صديقان يضيعان في أزقة القصبة ويطلبان الاتجاهات',
    'قرد يجلس في الفضاء ويتعلم درساً عن الكواكب',
    'عندما تحاول أن تطبخ لأول مرة والنتيجة كارثية',
    'الهاتف يسرق عمرك: ساعة تصفح تتحول إلى يوم كامل'
  ],
  edu:[
    'كيف تتعلم أي مهارة جديدة في 30 يوماً؟',
    '5 عادات صغيرة تصنع فرقاً كبيراً في حياتك',
    'كيف تكتب سكريبت فيديو جذاب في 10 دقائق؟',
    'أساسيات المونتاج للمبتدئين بالهاتف فقط',
    'كيف تختار عنوان فيديو يجذب المشاهدين؟',
    'الذكاء الاصطناعي للمبتدئين: أدوات مجانية تبدأ بها اليوم'
  ]
};
function generateIdeas(){
  const cat=document.getElementById('ideaCategory').value;
  let pool = cat==='all' ? [...IDEAS.islamic, ...IDEAS.funny, ...IDEAS.edu] : IDEAS[cat];
  pool=[...pool].sort(()=>Math.random()-0.5);
  renderList('ideaResults', pool.slice(0,5).map(escapeHtml), '💡');
}

/* 6 — مولد عناوين وهاشتاغات */
function generateHashtags(){
  const input=(document.getElementById('hashInput').value||'').trim();
  if(!input){ toast('اكتب نصاً أو عنواناً أولاً'); return; }
  const words=input.replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(w=>w.length>1);
  const uniq=[...new Set(words)];
  const tags=uniq.slice(0,8).map(w=>'#'+w);
  const extra=['#فيديو','#تعلم','#محتوى_عربي','#ذكاء_اصطناعي'];
  const all=[...tags, ...extra.filter(t=>!tags.includes(t))];
  const titles=[input, input+' — شاهد للنهاية', 'أفضل ما في '+input];
  renderList('hashResults', [...titles.map(escapeHtml), escapeHtml(all.join(' '))], '');
}
