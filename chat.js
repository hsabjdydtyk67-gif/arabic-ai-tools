/* ===== المحادثة الذكية — نماذج، حفظ المحادثات، تبديل تلقائي، نماذج خاصة ===== */
const BASE_MODELS={
  auto:{name:'تلقائي', icon:'🤖', desc:'يختار النموذج المناسب حسب سؤالك'},
  general:{name:'عام', icon:'💬', desc:'مساعد عام للإجابة والكتابة'},
  islamic:{name:'إسلامي', icon:'🕌', desc:'قصص ودروس بأسلوب هادئ'},
  funny:{name:'مضحك', icon:'😂', desc:'نكت وحوارات خفيفة'},
  edu:{name:'تعليمي', icon:'📚', desc:'شرح بسيط خطوة بخطوة'},
  script:{name:'كاتب سكريبت', icon:'🎬', desc:'عناوين وسكريبتات فيديو'},
  code:{name:'مبرمج', icon:'💻', desc:'كود وشرح برمجي'}
};
let chats=[], customModels=[], currentChatId=null;
function lsGet(k,d){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function allModels(){
  const m={...BASE_MODELS};
  customModels.forEach(c=>{ m[c.id]={name:c.name, icon:c.icon||'⭐', desc:c.persona, custom:true, persona:c.persona}; });
  return m;
}
function renderModelSelect(){
  const sel=document.getElementById('modelSelect'); if(!sel) return;
  const cur=sel.value||'auto'; const models=allModels();
  sel.innerHTML=Object.keys(models).map(k=>`<option value="${k}">${models[k].icon} نموذج ${escapeHtml(models[k].name)} — ${escapeHtml(models[k].desc)}</option>`).join('');
  sel.value=models[cur]?cur:'auto';
  const list=document.getElementById('customModelList');
  if(list) list.innerHTML=customModels.length? customModels.map(c=>`<div class="chat-side-item"><span>${escapeHtml(c.icon||'⭐')} ${escapeHtml(c.name)}</span><button onclick="deleteCustomModel('${c.id}')" title="حذف">✕</button></div>`).join('') : '<p class="hint">لا توجد نماذج خاصة بعد.</p>';
}
function renderChatList(){
  const el=document.getElementById('chatList'); if(!el) return;
  el.innerHTML=chats.length? chats.map(c=>`<div class="chat-side-item ${c.id===currentChatId?'active':''}"><span onclick="openChat('${c.id}')">${escapeHtml(c.title||'محادثة')}</span><button onclick="deleteChat('${c.id}')" title="حذف المحادثة">✕</button></div>`).join('') : '<p class="hint">لا توجد محادثات محفوظة بعد.</p>';
}
function currentChat(){ return chats.find(c=>c.id===currentChatId); }
function newChat(){
  const c={id:'chat-'+Date.now(), title:'محادثة جديدة', messages:[{role:'assistant', model:'general', text:'مرحباً بك في المحادثة الذكية 👋\nاختر نموذجاً من الأعلى، أو اتركه على «تلقائي» وسيتبدل النموذج وحده حسب سؤالك.\nجرّب: «اكتب سكريبت عن الصبر» أو «اعطني أفكار فيديو إسلامية» أو «اشرح لي الذكاء الاصطناعي».'}], created:Date.now()};
  chats.unshift(c); currentChatId=c.id; lsSet('aiChats',chats); renderChatList(); renderMessages();
}
function openChat(id){ currentChatId=id; renderChatList(); renderMessages(); }
function deleteChat(id){
  chats=chats.filter(c=>c.id!==id); lsSet('aiChats',chats);
  if(currentChatId===id){ currentChatId=chats.length?chats[0].id:null; if(!currentChatId){ newChat(); return; } }
  renderChatList(); renderMessages();
}
function renderMessages(){
  const box=document.getElementById('chatMessages'); if(!box) return;
  const c=currentChat(); const models=allModels();
  if(!c){ box.innerHTML=''; return; }
  box.innerHTML=c.messages.map(m=>{
    const model=models[m.model]||BASE_MODELS.general;
    const who=m.role==='user'?'أنت':`${model.icon} ${model.name}`;
    return `<div class="msg ${m.role}"><div class="msg-who">${escapeHtml(who)}</div><div class="msg-body">${escapeHtml(m.text).replace(/\n/g,'<br>')}</div></div>`;
  }).join('');
  box.scrollTop=box.scrollHeight;
}
function detectModel(text){
  const t=text.toLowerCase();
  if(/قرآن|حديث|إسلام|قصة.*نبي|أصحاب الكهف|صلاة|دعاء|توبة|صبر/.test(t)) return 'islamic';
  if(/مضحك|نكتة|ضحك|هزار|كوميدي/.test(t)) return 'funny';
  if(/كود|برمج|جافا|بايثون|html|css|موقع|خطأ في الكود/.test(t)) return 'code';
  if(/سكريبت|عنوان.*فيديو|أفكار فيديو|فيديو|ريلز|تيك توك|هاشتاغ/.test(t)) return 'script';
  if(/اشرح|تعلم|كيف أتعلم|درس|مثال|خطوات/.test(t)) return 'edu';
  return 'general';
}
function topicOf(text){
  return text.replace(/^(اكتب|اعطني|أعطني|ولّد|ولد|اصنع|اعمل|اشرح لي|اشرح|ما هو|ما هي|كيف)\s+/,'')
    .replace(/^(سكريبت|عنوان|عناوين|أفكار|فيديو|قصة|نكتة)\s+(عن|حول|لـ)?\s*/,'').trim() || text;
}
function brainReply(text, modelKey){
  const models=allModels(); const model=models[modelKey]||BASE_MODELS.general;
  const t=text.trim(); const topic=topicOf(t);
  const personaPrefix=model.custom?`(${model.icon} ${model.name} — ${model.persona})\n`:'';
  if(/^(سلام|مرحب|أهلا|اهلا|هاي|صباح|مساء)/.test(t)) return personaPrefix+'أهلاً بك! كيف أستطيع مساعدتك اليوم؟ أستطيع كتابة سكريبت، توليد عناوين وأفكار فيديو، شرح موضوع، أو تلخيص نص.';
  if(/سكريبت/.test(t)) return personaPrefix+`🎯 الخطاف: هل تعلم أن ${topic}؟ في هذا الفيديو سأخبرك بالحقيقة كاملة.\n📖 الجسم: أولاً، ${topic} ليست مجرد فكرة عابرة، بل لها أثر حقيقي في حياتنا. تخيل شخصاً يواجه هذا الموقف كل يوم دون أن ينتبه. السر هو أن التغيير يبدأ بخطوة صغيرة: أن تفهم، ثم تتصرف بهدوء وحكمة.\n✅ الخاتمة: تذكر: ${topic} — ابدأ اليوم، ولو بخطوة واحدة صغيرة. شارك الفيديو مع من تحب.`;
  if(/عنوان|عناوين/.test(t)) return personaPrefix+['الحقيقة التي لا يخبرك بها أحد','لماذا؟ الإجابة ستغير نظرتك','في 60 ثانية فقط','5 أخطاء شائعة تجنبها','أسرار يعرفها القليلون'].map((x,i)=>`${i+1}. ${topic} — ${x}`).join('\n');
  if(/أفكار|فكرة/.test(t)){
    const pool=modelKey==='islamic'?IDEAS.islamic:modelKey==='funny'?IDEAS.funny:IDEAS.edu;
    return personaPrefix+[...pool].sort(()=>Math.random()-0.5).slice(0,5).map((x,i)=>`${i+1}. ${x}`).join('\n');
  }
  if(/هاشتاغ/.test(t)){
    const words=topic.replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(w=>w.length>1);
    return personaPrefix+[...new Set(words)].slice(0,8).map(w=>'#'+w).join(' ')+' #فيديو #محتوى_عربي #ذكاء_اصطناعي';
  }
  if(/فيديو|برومبت/.test(t)) return personaPrefix+`🎬 برومبت فيديو جاهز:\n"A cinematic short video about ${topic}, vertical 9:16, 720x1280, 8 seconds, smooth camera movement, professional lighting, high quality, no watermark, Arabic text overlay: ${topic}."\n\nانسخ هذا البرومبت إلى Runway أو Pika أو Luma أو Kling، أو استخدم أداة «مولد فيديو» في هذا الموقع لتوليد فيديو متحرك في المتصفح.`;
  if(modelKey==='funny' || /نكتة|ضحك/.test(t)) return personaPrefix+'😂 بائع في السوق قال للزبون: «البرتقال بألف دينار للكيلو!»\nالزبون: «ألف؟ راك تبيع الذهب ولا البرتقال؟»\nالبائع ضحك وقال: «هذا برتقال يلمع من بعيد، بصح الطعم مضمون!» 🍊';
  if(modelKey==='islamic') return personaPrefix+`🕌 ${topic}\nمن أجمل الدروس التي نتعلمها أن الإيمان يظهر في الثبات وقت الشدة، وأن الصبر والحكمة يفتحان أبواباً لا تفتحها القوة وحدها.\nابدأ بخطوة صغيرة اليوم: راجع نيتك، واصبر على ما يؤلمك، واذكر الله، فالفرج يأتي بعد الصبر.\nهل تريد أن أكتب لك هذا كسكريبت فيديو قصير؟`;
  if(modelKey==='code') return personaPrefix+`💻 بخصوص: ${topic}\nإليك مثالاً بسيطاً تبدأ به:\n\n\`\`\`html\n<button onclick="alert('مرحباً!')">اضغط هنا</button>\n\`\`\`\n\nاشرح لي بالضبط ما تريد بناؤه، وسأكتب لك الكود خطوة بخطوة مع الشرح.`;
  if(modelKey==='edu' || /اشرح|كيف|ما هو|ما هي/.test(t)) return personaPrefix+`📚 شرح مبسط: ${topic}\n1) الفكرة الأساسية: افهم الهدف أولاً قبل التفاصيل.\n2) قسّم الموضوع إلى أجزاء صغيرة، وتعلّم جزءاً واحداً في كل مرة.\n3) طبّق بمثال عملي صغير، فالتطبيق يثبّت الفهم.\n4) راجع ما تعلمته وكرره بصوتك.\nهل تريد شرحاً أعمق، أم مثالاً عملياً؟`;
  if(t.length>220){
    const sents=t.split(/(?<=[.!؟\n])\s+/).map(s=>s.trim()).filter(s=>s.length>10);
    return personaPrefix+'✂️ ملخص نصك:\n'+sents.slice(0,3).map(s=>'• '+s).join('\n');
  }
  return personaPrefix+`فهمت عليك. بخصوص «${topic}»:\n• هذه فكرة تستحق أن نطوّرها خطوة بخطوة.\n• أستطيع أن أكتب لك عنها سكريبت فيديو، أو عناوين جذابة، أو أفكاراً جديدة، أو شرحاً مبسطاً.\nاكتب مثلاً: «اكتب سكريبت عن ${topic}» وسأجهزه لك فوراً.`;
}
async function apiReply(text, modelKey){
  const key=(document.getElementById('apiKey')||{}).value||'';
  if(!key.trim()) return null;
  const url=((document.getElementById('apiUrl')||{}).value||'https://api.openai.com/v1/chat/completions').trim();
  const apiModel=((document.getElementById('apiModel')||{}).value||'gpt-4o-mini').trim();
  const models=allModels(); const model=models[modelKey]||BASE_MODELS.general;
  const c=currentChat();
  const msgs=[{role:'system', content:`أنت مساعد عربي ذكي. نموذجك: ${model.name}. ${model.desc}. أجب بالعربية بوضوح.`}];
  if(c) c.messages.slice(-8).forEach(m=>msgs.push({role:m.role==='user'?'user':'assistant', content:m.text}));
  msgs.push({role:'user', content:text});
  const res=await fetch(url,{method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+key.trim()}, body:JSON.stringify({model:apiModel, messages:msgs})});
  if(!res.ok) throw new Error('API '+res.status);
  const data=await res.json();
  return data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : null;
}
async function sendChat(){
  const input=document.getElementById('chatInput'); const text=(input.value||'').trim();
  if(!text){ toast('اكتب رسالتك أولاً'); return; }
  if(!currentChat()) newChat();
  const c=currentChat();
  const sel=document.getElementById('modelSelect').value||'auto';
  let modelKey=sel, autoNote='';
  if(sel==='auto'){ modelKey=detectModel(text); autoNote=`🔄 تم التبديل تلقائياً إلى نموذج ${allModels()[modelKey].name}`; }
  const badge=document.getElementById('autoModelBadge'); if(badge) badge.textContent=autoNote;
  c.messages.push({role:'user', model:modelKey, text});
  if(c.title==='محادثة جديدة') c.title=text.slice(0,40);
  input.value=''; lsSet('aiChats',chats); renderChatList(); renderMessages();
  const box=document.getElementById('chatMessages');
  const typing=document.createElement('div'); typing.className='msg assistant'; typing.innerHTML='<div class="msg-who">🤖 يكتب الآن...</div><div class="msg-body">⏳</div>';
  box.appendChild(typing); box.scrollTop=box.scrollHeight;
  let reply=null;
  try{ reply=await apiReply(text, modelKey); }catch(e){ reply=null; toast('تعذر الاتصال بالخدمة الخارجية — أجبت بالنموذج المحلي'); }
  if(!reply){ await new Promise(r=>setTimeout(r,600)); reply=brainReply(text, modelKey); }
  typing.remove();
  c.messages.push({role:'assistant', model:modelKey, text:reply});
  lsSet('aiChats',chats); renderChatList(); renderMessages();
}
function createCustomModel(){
  const name=(document.getElementById('customModelName').value||'').trim();
  const persona=(document.getElementById('customModelPersona').value||'').trim();
  const icon=(document.getElementById('customModelIcon').value||'⭐').trim()||'⭐';
  if(!name || !persona){ toast('اكتب اسم النموذج وشخصيته أولاً'); return; }
  const m={id:'custom-'+Date.now(), name, persona, icon};
  customModels.push(m); lsSet('customModels',customModels); renderModelSelect();
  document.getElementById('modelSelect').value=m.id;
  document.getElementById('customModelName').value=''; document.getElementById('customModelPersona').value='';
  toast('تم إنشاء نموذجك الخاص ✓');
}
function deleteCustomModel(id){
  customModels=customModels.filter(c=>c.id!==id); lsSet('customModels',customModels); renderModelSelect(); toast('حُذف النموذج الخاص');
}
function saveApiSettings(){
  const s={key:document.getElementById('apiKey').value, url:document.getElementById('apiUrl').value, model:document.getElementById('apiModel').value};
  lsSet('apiSettings',s); toast(s.key?'حُفظت إعدادات الاتصال في متصفحك فقط ✓':'حُفظت الإعدادات — بدون مفتاح يعمل النموذج المحلي');
}
document.addEventListener('DOMContentLoaded',()=>{
  chats=lsGet('aiChats',[]); customModels=lsGet('customModels',[]);
  const api=lsGet('apiSettings',null);
  if(api){ const k=document.getElementById('apiKey'),u=document.getElementById('apiUrl'),m=document.getElementById('apiModel');
    if(k&&api.key)k.value=api.key; if(u&&api.url)u.value=api.url; if(m&&api.model)m.value=api.model; }
  renderModelSelect();
  if(chats.length){ currentChatId=chats[0].id; renderChatList(); renderMessages(); }
  else newChat();
  const input=document.getElementById('chatInput');
  if(input) input.addEventListener('keydown',e=>{ if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); sendChat(); } });
});
