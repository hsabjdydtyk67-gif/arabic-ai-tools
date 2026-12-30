/* ANIME X — Free Legal Classics (public domain, playable in-app).
   Every item below was verified on 2026-12-30 against archive.org:
   metadata licenseurl is a public-domain mark/CC0, the MP4 URL answers
   HTTP 206 (range streaming) and the thumbnail answers 200.
   Attribution: Internet Archive (archive.org) + original studios.
   These are NOT modern anime episodes and are labeled as classics. */
(function(){
const DL='https://archive.org/download/';
const IMG='https://archive.org/services/img/';
function item(identifier,file,title,year,desc,license){
  return{
    id:'classic-'+identifier,source:'archive',type:'ANIME',format:'MOVIE',
    status:'FINISHED',country:null,
    title:{romaji:title,english:title,native:''},
    cover:IMG+identifier,coverMedium:IMG+identifier,banner:IMG+identifier,
    score:null,year,season:null,episodes:1,chapters:null,duration:null,
    genres:['Classic','Animation'],description:desc,
    studios:[],externalLinks:[{site:'Internet Archive',
      url:'https://archive.org/details/'+identifier,type:'INFO'}],
    nextAiring:null,streamingEpisodes:[],trailer:null,ageRating:'G',
    updatedAt:null,authors:[],characters:[],relations:[],recommendations:[],
    classic:{identifier,file,license,
      src:DL+identifier+'/'+encodeURIComponent(file)}
  };
}
const CLASSICS=[
  item('hanawa-hekonai-meito-no-maki-1917','Hanawa Hekonai meitô no maki (1917).mp4',
    'Hanawa Hekonai — Namakura Gatana',1917,
    'One of the earliest surviving Japanese anime (1917), by Junichi Kouchi. Public domain via Internet Archive.',
    'https://creativecommons.org/publicdomain/mark/1.0/'),
  item('popeye-the-sailor-1933_202405','Popeye the Sailor (1933).mp4',
    'Popeye the Sailor (1933)',1933,
    'The first Popeye cartoon, Fleischer Studios (1933). Public domain via Internet Archive.',
    'https://creativecommons.org/publicdomain/mark/1.0/'),
  item('BettyBoopDizzyRedRidingHood1931','DizzyRedRidingHood_mpeg4.mp4',
    'Betty Boop: Dizzy Red Riding Hood (1931)',1931,
    'Fleischer Studios Betty Boop cartoon (1931). CC0 via Internet Archive.',
    'http://creativecommons.org/publicdomain/zero/1.0/'),
  item('superman-electronic-earthquake','electronic_earthquake.mp4',
    'Superman: Electronic Earthquake (1942)',1942,
    'Fleischer/Famous Studios Superman cartoon (1942), public domain. Via Internet Archive.',
    'http://creativecommons.org/publicdomain/zero/1.0/'),
  item('superman_bulleteers','bulleteers.mp4',
    'Superman: The Bulleteers (1942)',1942,
    'Fleischer Studios Superman cartoon (1942), public domain. Via Internet Archive.',
    'http://creativecommons.org/publicdomain/zero/1.0/'),
  item('the-arctic-giant-1942','The Arctic Giant (1942).mp4',
    'Superman: The Arctic Giant (1942)',1942,
    'Fleischer Studios Superman cartoon (1942), public domain. Via Internet Archive.',
    'https://creativecommons.org/publicdomain/mark/1.0/')
];
function byId(id){return CLASSICS.find(c=>c.id===id)||null;}
function sourceFor(media){
  const c=media&&media.classic?media:byId(media&&media.id);
  if(!c)return null;
  return{src:c.classic.src,type:'mp4',provider:'archive.org',test:false,
    label:'▶ '+I18N.t('classics_badge')+' — Internet Archive (public domain)',
    subtitles:null,audioTracks:null,qualities:null,intro:null,outro:null};
}
/* Play a classic in the premium player; next/prev moves within the
   classics playlist (episode number = position in the collection). */
function play(media){
  const idx=Math.max(0,CLASSICS.findIndex(c=>c.id===media.id));
  const titles={};CLASSICS.forEach((c,i)=>{titles[i+1]=UI.title(c);});
  Player.openPlayer(CLASSICS[idx],idx+1,sourceFor(CLASSICS[idx]),{
    total:CLASSICS.length,epTitles:titles,
    resolveMedia:async ep=>{
      const c=CLASSICS[ep-1];if(!c)return null;
      return{media:c,source:sourceFor(c)};
    }});
}
window.Classics={list:CLASSICS,byId,sourceFor,play};
})();
