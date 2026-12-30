/* RECAP X STUDIO — local analysis & script engine (honest: template/heuristic based;
   external AI providers are config-gated in Settings and used only when a key is set) */
(function(){
"use strict";
const {esc,uid,clamp}=RX;
const KEYWORDS=["موت","قتل","سر","خيانة","قتال","معركة","تحول","أخيراً","اخيرا","فجأة","صدمة","انتقام","قوة","هزيمة","انتصار","حب","دموع","تضحية","خطر","عدو","وحش","حقيقة","ماضٍ","ماضي","death","kill","secret","betray","fight","battle","transform","finally","suddenly","shock","revenge","power","defeat","victory","sacrifice","danger","truth"];
function parseTimecode(tc){
  const m=String(tc).trim().match(/(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/);
  if(!m)return null;return (+(m[1]||0))*3600+(+m[2])*60+(+m[3])+(+m[4].padEnd(3,"0"))/1000;
}
function parseSubtitles(text){
  const cues=[];const blocks=String(text).replace(/\r/g,"").split(/\n\n+/);
  blocks.forEach(b=>{
    const lines=b.split("\n").filter(l=>l.trim()!=="");
    const ti=lines.findIndex(l=>l.includes("-->"));
    if(ti<0)return;
    const [s,e]=lines[ti].split("-->");
    const body=lines.slice(ti+1).join(" ").replace(/<[^>]+>/g,"").trim();
    if(body)cues.push({start:parseTimecode(s),end:parseTimecode(e),text:body});
  });
  return cues;
}
function splitSentences(text){
  return String(text||"").replace(/\s+/g," ").split(/(?<=[.!؟?…])\s+/).map(s=>s.trim()).filter(s=>s.length>2);
}
function importanceOf(text){
  const low=text.toLowerCase();let score=1;
  KEYWORDS.forEach(k=>{if(low.includes(k))score++});
  if(/[!؟?]/.test(text))score+=0.5;
  return clamp(Math.round(score),1,5);
}
function detectCharacter(text,known){
  for(const c of known||[]){if(c.name&&text.includes(c.name))return c.name}
  const m=text.match(/\b[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})?\b/);
  return m?m[0]:"";
}
/* Analyze ONLY user-provided material. Returns source-based events, invents nothing. */
function analyzeEpisode(input,knownCharacters){
  const text=String(input||"").trim();
  if(!text)return{events:[],cues:0,source:"empty"};
  const cues=parseSubtitles(text);
  const events=[];
  if(cues.length>=3){
    const chunk=Math.max(3,Math.ceil(cues.length/14));
    for(let i=0;i<cues.length;i+=chunk){
      const part=cues.slice(i,i+chunk);
      const body=part.map(c=>c.text).join(" ");
      events.push({id:uid(),order:events.length+1,start:part[0].start,end:part[part.length-1].end,
        title:part[0].text.slice(0,60),desc:body.slice(0,420),
        character:detectCharacter(body,knownCharacters),importance:importanceOf(body),
        source:"ترجمة/نص مقدم من المستخدم "+(part[0].start!=null?"("+RX.fmtTime(part[0].start)+")":"")});
    }
    return{events,cues:cues.length,source:"subtitles"};
  }
  const paras=text.split(/\n{2,}|\n/).map(s=>s.trim()).filter(s=>s.length>8);
  const units=paras.length>=3?paras:splitSentences(text);
  const chunk=Math.max(1,Math.ceil(units.length/14));
  for(let i=0;i<units.length;i+=chunk){
    const body=units.slice(i,i+chunk).join(" ");
    events.push({id:uid(),order:events.length+1,start:null,end:null,
      title:body.slice(0,60),desc:body.slice(0,420),
      character:detectCharacter(body,knownCharacters),importance:importanceOf(body),
      source:"نص/وصف مقدم من المستخدم"});
  }
  return{events,cues:0,source:"text"};
}
const DIALECT={
 fusha:{open:"في هذه الحلقة،",then:"بعد ذلك،",but:"لكن الأمور لم تتوقف هنا،",end:"وهكذا تنتهي الحلقة،",next:"وفي الحلقة القادمة،",watch:"تابعوا معنا"},
 egyptian:{open:"في الحلقة دي،",then:"وبعدين،",but:"بس الموضوع ماوقفش هنا،",end:"وكده تخلص الحلقة،",next:"وفي الحلقة الجاية،",watch:"خليكم معانا"},
 algerian:{open:"في هذي الحلقة،",then:"ومن بعد،",but:"بصح الحكاية ما وقفتش هنا،",end:"وهكذا تكمل الحلقة،",next:"وفي الحلقة الجاية،",watch:"ابقاو معانا"},
 gulf:{open:"في هذي الحلقة،",then:"وبعدها،",but:"لكن الموضوع ما وقف هنا،",end:"وهكذا تنتهي الحلقة،",next:"وفي الحلقة الجاية،",watch:"خلوكم معنا"},
 en:{open:"In this episode,",then:"After that,",but:"But it did not stop there.",end:"And that is how the episode ends.",next:"In the next episode,",watch:"Stay with us"},
 fr:{open:"Dans cet épisode,",then:"Ensuite,",but:"Mais ce n'est pas fini.",end:"Et c'est ainsi que l'épisode se termine.",next:"Dans le prochain épisode,",watch:"Restez avec nous"}
};
const STYLE_HOOK={
 epic:"استعدوا، لأن هذه الحلقة ستقلب كل شيء رأساً على عقب!",
 dramatic:"حلقة مليئة بالمشاعر والقرارات الصعبة تبدأ الآن.",
 mysterious:"سرٌّ جديد يطفو على السطح، ولا أحد يعرف الحقيقة كاملة.",
 documentary:"نوثّق لكم أحداث هذه الحلقة خطوة بخطوة.",
 fast:"بسرعة ودون مقدمات طويلة، إليكم ما حدث!",
 story:"كانت البداية هادئة... لكن الهدوء لا يدوم طويلاً في هذا العالم.",
 cinematic:"مشهدٌ يفتح الستار على فصل جديد من الصراع."
};
function generateScript(project){
  const d=DIALECT[project.lang]||DIALECT.fusha;
  const events=(project.analysis&&project.analysis.events)||[];
  const anime=project.anime||{};
  const title=anime.title||"الأنمي";
  const synSents=splitSentences(anime.synopsis||"");
  const evText=ev=>ev.desc||ev.title;
  const third=Math.max(1,Math.ceil(events.length/3));
  const part1=events.slice(0,third),part2=events.slice(third,third*2),part3=events.slice(third*2);
  const joinEvs=(list,lead)=>list.length?(lead+" "+list.map(evText).join(" ")):"";
  const chars=[...new Set(events.map(e=>e.character).filter(Boolean))];
  const top=[...events].sort((a,b)=>b.importance-a.importance).slice(0,3).sort((a,b)=>a.order-b.order);
  const sections=[
    {key:"hook",title:"HOOK — الافتتاحية",text:(STYLE_HOOK[project.style]||STYLE_HOOK.epic)+" "+d.open+" في «"+title+"» الحلقة "+project.episode+"، "+(events[0]?evText(events[0]):(synSents[0]||"تبدأ الأحداث من حيث توقفنا."))},
    {key:"intro",title:"INTRODUCTION — تقديم السياق",text:d.open+" نعود إلى عالم «"+title+"»"+(anime.year?" ("+anime.year+")":"")+". "+(synSents.slice(0,2).join(" ")||"")+" "+d.watch+" حتى النهاية، لأن التفاصيل الصغيرة هنا تصنع الفرق الكبير."},
    {key:"main",title:"MAIN STORY — سرد الأحداث",text:[joinEvs(part1,d.then),joinEvs(part2,d.but)].filter(Boolean).join("\n\n")||"أضف تحليل الحلقة أولاً ليُبنى السرد على أحداث حقيقية من مصدرك."},
    {key:"chars",title:"CHARACTER DEVELOPMENT — تطور الشخصيات",text:chars.length?("في هذه الحلقة تبرز شخصيات: "+chars.join("، ")+". كل قرار اتخذوه هنا سيترك أثره على ما هو قادم، وسنرى كيف تتغير علاقاتهم تحت ضغط الأحداث."):"لم تُرصد شخصيات محددة في المصدر بعد — أضفها في ذاكرة القصة ليتعرف عليها المحرك."},
    {key:"moments",title:"IMPORTANT MOMENTS — اللحظات الأساسية",text:top.length?top.map((e,i)=>(i+1)+". "+evText(e)).join("\n"):"—"},
    {key:"climax",title:"CLIMAX — الذروة",text:joinEvs(part3.slice(0,-1),"ومع اقتراب النهاية، يتصاعد التوتر:")||(events.length?evText(events[events.length-1]):"")},
    {key:"ending",title:"ENDING — خاتمة الحلقة",text:d.end+" "+(events.length?evText(events[events.length-1]):"")},
    {key:"teaser",title:"NEXT EPISODE TEASER — تمهيد التالية",text:d.next+" الأسئلة التي تركتها هذه الحلقة مفتوحة تنتظر إجاباتها. اشتركوا وفعّلوا الجرس حتى لا تفوتكم الحلقة القادمة من «"+title+"»."}
  ];
  return sections;
}
function scriptText(script){return (script.sections||[]).map(s=>s.text).join("\n\n")}
function readingMinutes(text,lang){
  const words=String(text).replace(/\[[^\]]+\]/g,"").split(/\s+/).filter(Boolean).length;
  const wpm=(lang==="en"||lang==="fr")?150:125;
  return{words,minutes:words/wpm};
}
/* local text transforms */
const SYN={"قال":"صرّح","ذهب":"توجّه","رأى":"شاهد","بدأ":"انطلق","انتهى":"اكتمل","كبير":"ضخم","قوي":"جبّار","خاف":"ارتجف","فرح":"ابتهج","حزن":"انكسر قلبه","قاتل":"واجه","هرب":"انسحب","وصل":"بلغ","عرف":"اكتشف"};
function transform(text,kind,lang){
  let s=String(text||"");
  if(kind==="shorten"){const ss=splitSentences(s);return ss.slice(0,Math.max(1,Math.ceil(ss.length*0.55))).join(" ")}
  if(kind==="expand"){return s+"\n\nولم يكن هذا مجرد حدث عابر؛ فقد غيّر موازين القوى، وجعل كل شخصية تعيد حساباتها من جديد، بينما كان الوقت يضيق والخيارات تقلّ."}
  if(kind==="suspense"){return s.replace(/([.!؟])\s+/g,"$1 لكن انتبهوا... فالقادم أخطر. ")+" وهنا يتوقف كل شيء للحظة... فماذا سيحدث بعد؟"}
  if(kind==="natural"){return s.replace(/\s+/g," ").replace(/،،+/g,"،").replace(/\.\./g,".").trim()}
  if(kind==="correct"){return s.replace(/\s+([،.!؟:؛])/g,"$1").replace(/([،.!؟])(\S)/g,"$1 $2").replace(/\s{2,}/g," ").trim()}
  if(kind==="rewrite"){Object.keys(SYN).forEach(k=>{s=s.split(k).join(SYN[k])});return s}
  if(kind==="dialect"){
    const maps={egyptian:[["الآن","دلوقتي"],["سوف","هي"],["يريد","عايز"],["ماذا","إيه"],["هكذا","كده"]],
      algerian:[["الآن","درك"],["سوف","راح"],["يريد","يحب"],["ماذا","واش"],["هكذا","هكذا"],["جداً","بزاف"]],
      gulf:[["الآن","الحين"],["سوف","بي"],["يريد","يبغى"],["ماذا","وش"],["جداً","مرة"]]};
    (maps[lang]||[]).forEach(([a,b])=>{s=s.split(a).join(b)});return s;
  }
  return s;
}
/* style analyzer: patterns only, no copying */
function analyzeStyle(input){
  const lines=String(input||"").split(/\n+/).map(s=>s.trim()).filter(Boolean);
  const titles=lines.filter(l=>l.length<140);
  const avgLen=titles.length?Math.round(titles.reduce((s,l)=>s+l.length,0)/titles.length):0;
  const withNum=titles.filter(l=>/\d/.test(l)).length;
  const withQ=titles.filter(l=>/[؟?]/.test(l)).length;
  const withEx=titles.filter(l=>/!/.test(l)).length;
  const hooks=["سر","أخيراً","لن تصدق","صدمة","الحقيقة","موت","قوة","أقوى","نهاية","بداية"];
  const hookHits={};hooks.forEach(h=>{const n=titles.filter(l=>l.includes(h)).length;if(n)hookHits[h]=n});
  const sents=splitSentences(input);
  const avgSent=sents.length?Math.round(sents.reduce((s,x)=>s+x.split(/\s+/).length,0)/sents.length):0;
  const recs=[];
  if(avgLen>70)recs.push("العناوين طويلة نسبياً — اختصرها لتظهر كاملة على الهاتف.");
  if(withNum<titles.length/3)recs.push("استخدم أرقام الحلقة/الموسم في العنوان لرفع الوضوح.");
  if(!withQ)recs.push("سؤال تشويقي في العنوان أو الافتتاحية يرفع الفضول.");
  if(avgSent>22)recs.push("جمل السرد طويلة — قصّرها إلى 12–18 كلمة لإيقاع أسرع.");
  if(avgSent&&avgSent<9)recs.push("جمل قصيرة جداً — نوّع الإيقاع بجمل أطول عند اللحظات الدرامية.");
  recs.push("ابدأ بـHook في أول 5 ثوانٍ، وغيّر المشهد بصرياً كل 3–5 ثوانٍ.");
  recs.push("اختم بتمهيد للحلقة التالية ودعوة اشتراك قصيرة.");
  return{count:titles.length,avgLen,withNum,withQ,withEx,hookHits,avgSent,recs};
}
function youtubePack(project){
  const a=project.anime||{};const title=a.title||"Anime";
  const scenes=project.scenes||[];let acc=0;const chapters=["00:00 المقدمة"];
  scenes.forEach((s,i)=>{acc+=s.duration||5;if(i%4===3)chapters.push(RX.fmtTime(acc)+" "+(s.visual||"مشهد "+(i+1)).slice(0,40))});
  const titles=[
    "ملخص "+title+" الحلقة "+project.episode+" | أحداث صادمة لم تتوقعها!",
    title+" Ep "+project.episode+" Recap — كل ما حدث في الحلقة",
    "شرح وملخص الحلقة "+project.episode+" من "+title+" بالعربية",
    "ماذا حدث في الحلقة "+project.episode+"؟ | "+title
  ];
  const tags=[title,title+" recap","ملخص انمي","شرح انمي","انمي مترجم","recap x","anime recap arabic","حلقة "+project.episode];
  return{titles,tags,keywords:tags.join(", "),chapters,
    description:"في هذا الفيديو نلخص أحداث الحلقة "+project.episode+" من أنمي "+title+" بأسلوب سريع ومشوق.\n\nالفصول:\n"+chapters.join("\n")+"\n\nاشترك في القناة وفعّل الجرس ليصلك جديد ملخصات الأنمي.\n#انمي #ملخص_انمي #"+title.replace(/\s+/g,"_"),
    pinned:"ما هي أكثر لحظة صدمتك في هذه الحلقة؟ اكتب رأيك في التعليقات، وأفضل تعليق سيظهر في الفيديو القادم.",
    thumbIdeas:["وجه الشخصية الرئيسية بتعبير صدمة + نص: «ماذا حدث؟!»","مشهد الذروة + رقم الحلقة كبير","قبل/بعد التحول + سهم أحمر"]};
}
RX.engine={parseSubtitles,splitSentences,analyzeEpisode,generateScript,scriptText,readingMinutes,transform,analyzeStyle,youtubePack,importanceOf};
})();
