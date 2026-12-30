/* RECAP X STUDIO — canvas scene renderer, real in-browser export, thumbnail studio */
(function(){
"use strict";
const {clamp}=RX;
const imgCache=new Map();
function loadImage(src){
  if(!src)return Promise.resolve(null);
  if(imgCache.has(src))return imgCache.get(src);
  const p=new Promise(res=>{
    const img=new Image();img.crossOrigin="anonymous";
    img.onload=()=>res(img);img.onerror=()=>res(null);img.src=src;
    setTimeout(()=>res(null),6000);
  });
  imgCache.set(src,p);return p;
}
const TEMPLATES={
  cinematic:{a:"#1B1436",b:"#08090D",accent:"#A58BFF"},
  violet:{a:"#3B1D8F",b:"#12082E",accent:"#C4B0FF"},
  ember:{a:"#4A1608",b:"#160806",accent:"#FF9F43"},
  ocean:{a:"#062A3A",b:"#04121C",accent:"#4CC9F0"},
  forest:{a:"#0B2E1D",b:"#05150D",accent:"#2ECC71"}
};
function wrapText(c,text,maxW){
  const words=String(text||"").split(/\s+/);const lines=[];let line="";
  words.forEach(w=>{const test=line?line+" "+w:w;if(c.measureText(test).width>maxW&&line){lines.push(line);line=w}else line=test});
  if(line)lines.push(line);return lines;
}
async function prepareScenes(project){
  for(const s of project.scenes){
    if(s.assetId&&!s._img){
      const rec=await RX.idbGet(s.assetId);
      if(rec&&rec.blob&&rec.type.startsWith("image"))s._img=await loadImage(URL.createObjectURL(rec.blob));
      else if(rec&&rec.blob&&rec.type.startsWith("video")&&!s._video){
        const v=document.createElement("video");v.muted=true;v.playsInline=true;v.preload="auto";
        v.src=URL.createObjectURL(rec.blob);s._video=v;
        await new Promise(r=>{v.onloadeddata=r;v.onerror=r;setTimeout(r,3000)});
      }
    }
    if(!s._poster&&project.anime&&project.anime.cover)s._poster=await loadImage(project.anime.cover);
    if(!s._poster&&project.anime&&project.anime.poster)s._poster=await loadImage(project.anime.poster);
  }
}
function drawCover(c,img,W,H,zoom,panX){
  const scale=Math.max(W/img.width,H/img.height)*(zoom||1);
  const w=img.width*scale,h=img.height*scale;
  c.drawImage(img,(W-w)/2+(panX||0)*W*0.03,(H-h)/2,w,h);
}
/* Draw one frame. sceneProgress 0..1, opts {subtitle, fade} */
function drawFrame(c,W,H,project,scene,progress,opts){
  opts=opts||{};
  const tpl=TEMPLATES[scene.template||project.editor.template]||TEMPLATES.cinematic;
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,tpl.a);g.addColorStop(1,tpl.b);
  c.fillStyle=g;c.fillRect(0,0,W,H);
  const zoom=scene.camera==="zoom-out"?1.14-progress*0.12:scene.camera==="static"?1.02:1.02+progress*0.12;
  const pan=scene.camera==="pan"?progress*2-1:0;
  const img=scene._img||scene._poster;
  if(scene._video&&scene._video.readyState>=2){
    try{drawCover(c,scene._video,W,H,1.01,0)}catch(e){}
    c.fillStyle="rgba(8,9,13,.28)";c.fillRect(0,0,W,H);
  }else if(img){
    c.save();c.globalAlpha=0.92;drawCover(c,img,W,H,zoom,pan);c.restore();
    const vg=c.createLinearGradient(0,H*0.35,0,H);vg.addColorStop(0,"rgba(8,9,13,0)");vg.addColorStop(1,"rgba(8,9,13,.92)");
    c.fillStyle=vg;c.fillRect(0,0,W,H);
  }else{
    c.save();c.globalAlpha=.16;c.strokeStyle=tpl.accent;c.lineWidth=2;
    for(let i=0;i<7;i++){c.beginPath();c.arc(W*0.82,H*0.24,40+i*46+progress*14,0,Math.PI*2);c.stroke()}
    c.restore();
  }
  /* top bar: anime + episode */
  c.save();
  c.direction="rtl";c.textAlign="right";
  c.fillStyle="rgba(8,9,13,.55)";roundRect(c,W-Math.min(W*0.62,560)-24,20,Math.min(W*0.62,560),46,12);c.fill();
  c.fillStyle="#fff";c.font="800 "+Math.round(H*0.032)+"px Cairo, sans-serif";
  c.fillText(((project.anime&&project.anime.title)||"RECAP X")+" — الحلقة "+project.episode,W-42,20+Math.round(H*0.032)+8,Math.min(W*0.58,520));
  c.restore();
  /* scene headline */
  const head=(scene.visual||"").trim();
  if(head){
    c.save();c.direction="rtl";c.textAlign="center";
    const fs=Math.round(H*0.062);c.font="900 "+fs+"px Cairo, sans-serif";
    const lines=wrapText(c,head,W*0.86).slice(0,2);
    lines.forEach((line,i)=>{
      const y=H*0.68+i*fs*1.25;
      c.lineWidth=8;c.strokeStyle="rgba(0,0,0,.75)";c.strokeText(line,W/2,y);
      c.fillStyle="#fff";c.fillText(line,W/2,y);
    });
    c.fillStyle=tpl.accent;c.fillRect(W/2-52,H*0.68+lines.length*fs*1.25-6,104,5);
    c.restore();
  }
  /* subtitle */
  if(opts.subtitle){
    c.save();c.direction="rtl";c.textAlign="center";
    const fs=Math.round(H*(opts.subSize||0.042));c.font="700 "+fs+"px Cairo, sans-serif";
    const lines=wrapText(c,opts.subtitle,W*0.88).slice(0,2);
    const bh=lines.length*fs*1.35+18,by=H-bh-16;
    c.fillStyle="rgba(0,0,0,"+(opts.subBg??0.62)+")";roundRect(c,W*0.05,by,W*0.9,bh,12);c.fill();
    c.fillStyle=opts.subColor||"#FFFFFF";
    lines.forEach((line,i)=>c.fillText(line,W/2,by+fs+8+i*fs*1.35));
    c.restore();
  }
  if(opts.fade!=null&&opts.fade>0){c.fillStyle="rgba(0,0,0,"+clamp(opts.fade,0,1)+")";c.fillRect(0,0,W,H)}
  /* progress bar */
  if(opts.totalProgress!=null){c.fillStyle="rgba(255,255,255,.22)";c.fillRect(0,H-6,W,6);c.fillStyle=tpl.accent;c.fillRect(0,H-6,W*clamp(opts.totalProgress,0,1),6)}
}
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function subtitleAt(project,t){
  const subs=project.subtitles||[];
  const hit=subs.find(s=>t>=s.start&&t<=s.end);
  return hit?hit.text:"";
}
function totalDuration(project){return (project.scenes||[]).reduce((s,x)=>s+(x.duration||5),0)}
function sceneAt(project,t){
  let acc=0;const scenes=project.scenes||[];
  for(let i=0;i<scenes.length;i++){const d=scenes[i].duration||5;if(t<acc+d)return{scene:scenes[i],index:i,progress:(t-acc)/d,local:t-acc};acc+=d}
  const last=scenes[scenes.length-1];return last?{scene:last,index:scenes.length-1,progress:1,local:last.duration||5}:null;
}
/* REAL export: canvas captureStream + WebAudio mix + MediaRecorder (real-time render) */
async function exportVideo(project,opts,onProgress){
  opts=opts||{};
  const [W,H]=(opts.res||"1280x720").split("x").map(Number);
  const fps=opts.fps||30;
  await prepareScenes(project);
  const total=totalDuration(project);
  if(!total)throw new Error("لا توجد مشاهد للتصدير");
  const canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;
  const c=canvas.getContext("2d");
  const stream=canvas.captureStream(fps);
  /* audio mix */
  let audioCtx=null,voiceNode=null;
  try{
    audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    const dest=audioCtx.createMediaStreamDestination();
    const master=audioCtx.createGain();master.gain.value=project.editor.volume||1;master.connect(dest);
    if(project.voice&&project.voice.assetId){
      const rec=await RX.idbGet(project.voice.assetId);
      if(rec&&rec.blob){
        const buf=await audioCtx.decodeAudioData(await rec.blob.arrayBuffer());
        voiceNode=audioCtx.createBufferSource();voiceNode.buffer=buf;
        const vg=audioCtx.createGain();vg.gain.value=1;
        voiceNode.connect(vg);vg.connect(master);
      }
    }
    /* generated transition whooshes */
    if(opts.sfx!==false){
      let acc=0;
      project.scenes.forEach((s,i)=>{
        if(i>0){
          const t0=audioCtx.currentTime+acc;
          const osc=audioCtx.createOscillator(),g=audioCtx.createGain();
          osc.type="sine";osc.frequency.setValueAtTime(320,t0);osc.frequency.exponentialRampToValueAtTime(880,t0+0.22);
          g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.05,t0+0.08);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.3);
          osc.connect(g);g.connect(master);osc.start(t0);osc.stop(t0+0.32);
        }
        acc+=s.duration||5;
      });
    }
    dest.stream.getAudioTracks().forEach(tr=>stream.addTrack(tr));
  }catch(e){/* video-only export */}
  const mimes=["video/mp4;codecs=avc1,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
  const mime=mimes.find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||"";
  if(!window.MediaRecorder)throw new Error("المتصفح لا يدعم MediaRecorder — جرّب Chrome حديثاً");
  const rec=new MediaRecorder(stream,{mimeType:mime||undefined,videoBitsPerSecond:(opts.bitrate||8)*1000000,audioBitsPerSecond:160000});
  const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  const done=new Promise(res=>{rec.onstop=res});
  /* play scene videos */
  project.scenes.forEach(s=>{if(s._video){try{s._video.currentTime=0;s._video.play()}catch(e){}}});
  rec.start(250);
  if(voiceNode)voiceNode.start();
  const t0=performance.now();
  await new Promise(resolve=>{
    function frame(){
      const t=(performance.now()-t0)/1000;
      if(t>=total){resolve();return}
      const at=sceneAt(project,t);
      if(at){
        const fadeIn=project.editor.fadeIn&&t<0.6?1-t/0.6:0;
        const fadeOut=project.editor.fadeOut&&total-t<0.6?(total-t)/0.6:0;
        /* crossfade near scene end */
        let fade=Math.max(fadeIn,fadeOut);
        const remain=(at.scene.duration||5)-at.local;
        if(at.scene.transition==="fade"&&remain<0.35)fade=Math.max(fade,1-remain/0.35);
        drawFrame(c,W,H,project,at.scene,at.progress,{subtitle:subtitleAt(project,t),fade,totalProgress:t/total,
          subSize:project.editor.subSize,subColor:project.editor.subColor,subBg:project.editor.subBg});
      }
      if(onProgress)onProgress(clamp(t/total,0,1),t,total);
      requestAnimationFrame(frame);
    }
    frame();
  });
  rec.stop();await done;
  project.scenes.forEach(s=>{if(s._video){try{s._video.pause()}catch(e){}}});
  if(audioCtx)try{audioCtx.close()}catch(e){}
  const actualMime=rec.mimeType||mime||"video/webm";
  const type=actualMime.split(";")[0];
  const blob=new Blob(chunks,{type});
  if(!blob.size)throw new Error("فشل التصدير: ملف فارغ");
  const isMp4=type.includes("mp4");
  const codec=/vp9/.test(actualMime)?"VP9":/avc1|h264/.test(actualMime)?"H.264":/vp8/.test(actualMime)?"VP8":"";
  return{blob,format:(isMp4?"MP4":"WebM")+(codec?" ("+codec+")":""),ext:isMp4?"mp4":"webm",mime:actualMime,duration:total,width:W,height:H};
}
/* thumbnail */
async function drawThumbnail(canvas,project,thumb){
  const W=1280,H=720;canvas.width=W;canvas.height=H;
  const c=canvas.getContext("2d");
  const tpl=TEMPLATES[thumb.template]||TEMPLATES.violet;
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,tpl.a);g.addColorStop(1,tpl.b);
  c.fillStyle=g;c.fillRect(0,0,W,H);
  let img=null;
  if(thumb.bgAssetId){const rec=await RX.idbGet(thumb.bgAssetId);if(rec&&rec.blob)img=await loadImage(URL.createObjectURL(rec.blob))}
  if(!img&&project.anime)img=await loadImage(project.anime.cover||project.anime.poster);
  if(img){c.save();c.globalAlpha=.9;drawCover(c,img,W,H,1.05,0);c.restore();
    const vg=c.createLinearGradient(0,0,W,0);vg.addColorStop(0,"rgba(8,9,13,.92)");vg.addColorStop(1,"rgba(8,9,13,.15)");
    c.fillStyle=vg;c.fillRect(0,0,W,H);}
  c.save();c.direction="rtl";c.textAlign="right";
  c.fillStyle=tpl.accent;roundRect(c,W-330,44,286,54,14);c.fill();
  c.fillStyle="#0B0618";c.font="900 30px Cairo, sans-serif";
  c.fillText("الحلقة "+project.episode,W-70,82);
  const title=thumb.title||((project.anime&&project.anime.title)||"RECAP X");
  c.font="900 92px Cairo, sans-serif";c.fillStyle="#fff";
  wrapText(c,title,760).slice(0,3).forEach((line,i)=>{
    c.lineWidth=14;c.strokeStyle="rgba(0,0,0,.8)";c.strokeText(line,W-48,250+i*108);
    c.fillText(line,W-48,250+i*108);
  });
  if(thumb.subtitle){c.font="800 44px Cairo, sans-serif";c.fillStyle=tpl.accent;
    c.lineWidth=9;c.strokeStyle="rgba(0,0,0,.8)";c.strokeText(thumb.subtitle,W-48,620);c.fillText(thumb.subtitle,W-48,620)}
  c.font="900 34px Cairo, sans-serif";c.fillStyle="rgba(255,255,255,.92)";c.textAlign="left";
  c.fillText("RECAP X STUDIO",44,H-40);
  c.restore();
  return canvas;
}
RX.editor={TEMPLATES,loadImage,prepareScenes,drawFrame,subtitleAt,totalDuration,sceneAt,exportVideo,drawThumbnail,wrapText};
})();
