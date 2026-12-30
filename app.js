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

/* 7 — مولد فيديو */
const VIDEO_STYLES={
  islamic:{name:'إسلامي هادئ', bg:['#014A7A','#02538A','#0B6FA8'], accent:'#F59E0B', text:'#FFFFFF', sub:'ألوان زرقاء هادئة مع لمسة ذهبية، إضاءة ناعمة، أجواء تأملية'},
  cinematic:{name:'سينمائي', bg:['#0B1020','#1A2436','#2B3A55'], accent:'#E8B34B', text:'#FFFFFF', sub:'ألوان داكنة درامية، تباين قوي، حركة كاميرا بطيئة'},
  funny:{name:'مضحك', bg:['#7C2D12','#C2410C','#F59E0B'], accent:'#FFFFFF', text:'#FFFFFF', sub:'ألوان زاهية وحيوية، حركة سريعة ومرحة'},
  edu:{name:'تعليمي', bg:['#065F46','#0B6FA8','#014A7A'], accent:'#FDE68A', text:'#FFFFFF', sub:'ألوان واضحة وبسيطة، نص كبير ومقروء'}
};
function buildVideoPrompt(){
  const idea=(document.getElementById('videoIdea').value||'').trim();
  if(!idea){ toast('اكتب فكرة الفيديو أولاً'); return; }
  const style=VIDEO_STYLES[document.getElementById('videoStyle').value];
  const fmt=document.getElementById('videoFormat').value;
  const dur=document.getElementById('videoDuration').value;
  const aspect=fmt==='vertical'?'vertical 9:16, 720x1280':'wide 16:9, 1280x720';
  const en=`A ${style.name.toLowerCase()} short video about "${idea}", ${aspect}, ${dur} seconds, cinematic camera movement, ${style.sub}, high quality, smooth motion, professional lighting, no watermark, Arabic text overlay: "${idea}".`;
  const html=
    `<p><strong>🎬 البرومبت (انسخه إلى Runway / Pika / Luma / Kling):</strong><br>${escapeHtml(en)}</p>`+
    `<p><strong>🎞️ المشاهد:</strong><br>1) لقطة افتتاحية تعرّف بالفكرة: ${escapeHtml(idea)}.<br>2) لقطة وسطى تشرح الموقف أو الدرس بهدوء ووضوح.<br>3) لقطة ختامية بجملة مؤثرة تلخّص الفكرة.</p>`+
    `<p><strong>⚙️ الإعدادات:</strong> النمط: ${style.name} • الصيغة: ${aspect} • المدة: ${dur} ثوانٍ.</p>`;
  document.getElementById('videoPromptResults').innerHTML=html;
}
function wrapText(ctx, text, maxWidth){
  const words=text.split(/\s+/); const lines=[]; let line='';
  words.forEach(w=>{ const t=line?line+' '+w:w; if(ctx.measureText(t).width>maxWidth && line){ lines.push(line); line=w; } else line=t; });
  if(line) lines.push(line); return lines;
}
async function generateVideo(){
  const idea=(document.getElementById('videoIdea').value||'').trim() || 'فيديو جديد';
  const style=VIDEO_STYLES[document.getElementById('videoStyle').value];
  const vertical=document.getElementById('videoFormat').value==='vertical';
  const dur=parseInt(document.getElementById('videoDuration').value,10)||8;
  const W=vertical?720:1280, H=vertical?1280:720;
  const status=document.getElementById('videoStatus');
  const preview=document.getElementById('videoPreview');
  if(!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream){ toast('متصفحك لا يدعم توليد الفيديو — جرّب Chrome أو Edge'); return; }
  status.textContent='⏳ جارٍ توليد الفيديو... لا تغلق الصفحة.';
  preview.innerHTML='';
  const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d');
  const stream=canvas.captureStream(30);
  let mime='video/webm';
  if(!MediaRecorder.isTypeSupported(mime)) mime='';
  let rec; try{ rec=new MediaRecorder(stream, mime?{mimeType:mime, videoBitsPerSecond:8000000}:undefined); }catch(e){ toast('تعذر بدء التسجيل في هذا المتصفح'); status.textContent='تعذر توليد الفيديو في هذا المتصفح.'; return; }
  const chunks=[]; rec.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
  const done=new Promise(res=>{ rec.onstop=res; });
  rec.start(200);
  const t0=performance.now();
  const lines=wrapText(ctx, idea, W*0.8);
  function draw(now){
    const t=Math.min(1,(now-t0)/(dur*1000));
    const g=ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0,style.bg[0]); g.addColorStop(0.55,style.bg[1]); g.addColorStop(1,style.bg[2]);
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // moving glow circles
    for(let i=0;i<5;i++){
      const cx=W*(0.2+0.15*i)+Math.sin(now/900+i)*40, cy=H*(0.25+0.12*i)+Math.cos(now/1100+i)*30, r=60+40*Math.sin(now/700+i);
      ctx.beginPath(); ctx.arc(cx,cy,Math.max(20,r),0,Math.PI*2);
      ctx.fillStyle='rgba(255,255,255,0.08)'; ctx.fill();
    }
    // accent ring
    ctx.beginPath(); ctx.arc(W/2,H*0.38,Math.min(W,H)*0.22+10*Math.sin(now/500),0,Math.PI*2);
    ctx.strokeStyle=style.accent; ctx.lineWidth=6; ctx.stroke();
    ctx.font=`900 ${Math.round(W*0.09)}px Cairo, Tajawal, sans-serif`;
    ctx.fillStyle=style.accent; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('✦', W/2, H*0.38);
    // kinetic title
    ctx.font=`900 ${Math.round(W*0.075)}px Cairo, Tajawal, sans-serif`;
    ctx.fillStyle=style.text; ctx.textAlign='center';
    const lh=W*0.11, y0=H*0.58-(lines.length-1)*lh/2;
    lines.forEach((ln,i)=>{ const a=Math.min(1, Math.max(0,(t* dur - i*0.4)/0.6)); ctx.globalAlpha=a; ctx.fillText(ln, W/2, y0+i*lh); });
    ctx.globalAlpha=1;
    ctx.font=`700 ${Math.round(W*0.035)}px Tajawal, Cairo, sans-serif`;
    ctx.fillStyle='rgba(255,255,255,0.85)';
    ctx.fillText('أدوات AI العربية', W/2, H*0.78);
    // progress bar
    ctx.fillStyle='rgba(255,255,255,0.25)'; ctx.fillRect(W*0.1, H-40, W*0.8, 8);
    ctx.fillStyle=style.accent; ctx.fillRect(W*0.1, H-40, W*0.8*t, 8);
    if(t<1) requestAnimationFrame(draw); else rec.stop();
  }
  requestAnimationFrame(draw);
  await done;
  const blob=new Blob(chunks,{type:'video/webm'});
  const url=URL.createObjectURL(blob);
  preview.innerHTML=`<video controls playsinline src="${url}"></video><br><a href="${url}" download="video-${Date.now()}.webm">⬇ تحميل الفيديو (WebM)</a>`;
  status.textContent='✅ تم توليد الفيديو — شاهد المعاينة أعلاه وحمّله. للفيديو الواقعي عالي الدقة، استخدم البرومبت مع Runway أو Pika أو Luma أو Kling.';
  toast('تم توليد الفيديو ✓');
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
