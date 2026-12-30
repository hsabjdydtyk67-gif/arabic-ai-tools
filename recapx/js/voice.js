/* RECAP X STUDIO — voice processing (WebAudio) + browser TTS preview + provider TTS */
(function(){
"use strict";
let actx=null;
function ctx(){if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();return actx}
async function decode(blob){const buf=await blob.arrayBuffer();return ctx().decodeAudioData(buf)}
function waveformPeaks(buffer,n){
  n=n||72;const ch=buffer.getChannelData(0);const block=Math.floor(ch.length/n)||1;const peaks=[];
  for(let i=0;i<n;i++){let max=0;for(let j=0;j<block;j+=Math.max(1,Math.floor(block/60))){const v=Math.abs(ch[i*block+j]||0);if(v>max)max=v}peaks.push(Math.max(0.03,max))}
  return peaks;
}
function silenceRanges(buffer,threshold){
  threshold=threshold||0.02;const ch=buffer.getChannelData(0);const sr=buffer.sampleRate;
  const win=Math.floor(sr*0.05);const ranges=[];let start=null;
  for(let i=0;i<ch.length;i+=win){
    let max=0;for(let j=i;j<Math.min(i+win,ch.length);j+=40){const v=Math.abs(ch[j]);if(v>max)max=v}
    const silent=max<threshold;
    if(silent&&start===null)start=i/sr;
    if(!silent&&start!==null){if(i/sr-start>0.35)ranges.push({start,end:i/sr});start=null}
  }
  if(start!==null&&buffer.duration-start>0.35)ranges.push({start,end:buffer.duration});
  return ranges;
}
async function renderProcessed(blob,opts){
  opts=opts||{};
  const src=await decode(blob);
  let start=opts.trimStart||0,end=opts.trimEnd||src.duration;
  if(opts.removeSilence){
    const ranges=silenceRanges(src);
    if(ranges.length&&ranges[0].start<0.4)start=Math.max(start,ranges[0].end);
    const last=ranges[ranges.length-1];
    if(last&&src.duration-last.end<0.4)end=Math.min(end,last.start);
  }
  const dur=Math.max(0.1,end-start);
  const off=new OfflineAudioContext(Math.min(2,src.numberOfChannels),Math.ceil(dur*src.sampleRate),src.sampleRate);
  const node=off.createBufferSource();node.buffer=src;
  let head=node;
  if(opts.denoise){
    const hp=off.createBiquadFilter();hp.type="highpass";hp.frequency.value=90;
    const lp=off.createBiquadFilter();lp.type="lowpass";lp.frequency.value=7800;
    const comp=off.createDynamicsCompressor();
    head.connect(hp);hp.connect(lp);lp.connect(comp);head=comp;
  }
  const gain=off.createGain();
  let g=1;
  if(opts.normalize){
    let peak=0;const ch=src.getChannelData(0);
    const s0=Math.floor(start*src.sampleRate),s1=Math.floor(end*src.sampleRate);
    for(let i=s0;i<s1;i+=20){const v=Math.abs(ch[i]);if(v>peak)peak=v}
    if(peak>0.01)g=Math.min(4,0.92/peak);
  }
  gain.gain.value=g*(opts.volume||1);
  head.connect(gain);gain.connect(off.destination);
  node.start(0,start,dur);
  const rendered=await off.startRendering();
  return{wav:bufferToWav(rendered),duration:rendered.duration,peaks:waveformPeaks(rendered),silences:silenceRanges(src)};
}
function bufferToWav(buffer){
  const nCh=Math.min(2,buffer.numberOfChannels),sr=buffer.sampleRate,len=buffer.length*nCh*2+44;
  const ab=new ArrayBuffer(len),v=new DataView(ab);
  const wstr=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  wstr(0,"RIFF");v.setUint32(4,len-8,true);wstr(8,"WAVEfmt ");v.setUint32(16,16,true);
  v.setUint16(20,1,true);v.setUint16(22,nCh,true);v.setUint32(24,sr,true);
  v.setUint32(28,sr*nCh*2,true);v.setUint16(32,nCh*2,true);v.setUint16(34,16,true);
  wstr(36,"data");v.setUint32(40,len-44,true);
  const chans=[];for(let c=0;c<nCh;c++)chans.push(buffer.getChannelData(c));
  let off=44;
  for(let i=0;i<buffer.length;i++)for(let c=0;c<nCh;c++){
    const s=Math.max(-1,Math.min(1,chans[c][i]));v.setInt16(off,s<0?s*0x8000:s*0x7FFF,true);off+=2;
  }
  return new Blob([ab],{type:"audio/wav"});
}
/* Browser TTS preview (device voices). Honest: quality depends on device. */
function speak(text,opts){
  opts=opts||{};
  if(!("speechSynthesis" in window))throw new Error("المتصفح لا يدعم النطق المدمج");
  speechSynthesis.cancel();
  const clean=String(text).replace(/\[[^\]]+\]/g," ");
  const parts=RX.engine.splitSentences(clean);
  const langMap={fusha:"ar-SA",egyptian:"ar-EG",algerian:"ar-DZ",gulf:"ar-SA",en:"en-US",fr:"fr-FR"};
  parts.forEach(part=>{
    const u=new SpeechSynthesisUtterance(part);
    u.lang=langMap[opts.lang]||"ar-SA";u.rate=opts.speed||1;u.pitch=opts.pitch||1;
    const voices=speechSynthesis.getVoices();
    const match=voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith(u.lang.slice(0,2)));
    if(match)u.voice=match;
    speechSynthesis.speak(u);
  });
  return parts.length;
}
function stopSpeak(){if("speechSynthesis" in window)speechSynthesis.cancel()}
/* Provider TTS (ElevenLabs) — only with user's own key stored locally */
async function providerTTS(text,apiKey,voiceId){
  const r=await fetch("https://api.elevenlabs.io/v1/text-to-speech/"+encodeURIComponent(voiceId||"21m00Tcm4TlvDq8ikWAM"),{
    method:"POST",headers:{"xi-api-key":apiKey,"Content-Type":"application/json",Accept:"audio/mpeg"},
    body:JSON.stringify({text,model_id:"eleven_multilingual_v2"})});
  if(!r.ok)throw new Error("ElevenLabs HTTP "+r.status);
  return r.blob();
}
async function recordMic(){
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  const rec=new MediaRecorder(stream);const chunks=[];
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  return{start:()=>rec.start(),stop:()=>new Promise(res=>{rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());res(new Blob(chunks,{type:rec.mimeType||"audio/webm"}))};rec.stop()})};
}
RX.voice={ctx,decode,waveformPeaks,silenceRanges,renderProcessed,bufferToWav,speak,stopSpeak,providerTTS,recordMic};
})();
