'use client'
import {useEffect,useState,useId} from 'react'
import {Play,Pause,SkipBack,SkipForward,Heart,Shuffle,PawPrint,Sparkle,AudioLines,Disc3} from 'lucide-react'
import Skin from './skin'
import {themes,sheet} from './skins'
import {api} from './data'
export function useTrack(base){
 const [d,set]=useState(null)
 useEffect(()=>{
 let stop=false,timer
 async function poll(){
 let wait=5000
 try {
 const value=await api(base+'/now')
 if(!stop)set({...value,stamp:Date.now()})
 }catch(e){wait=15000;if(!stop)set({error:e.message})}
 if(!stop)timer=setTimeout(poll,wait)
 }
 poll()
 return ()=>{stop=true;clearTimeout(timer)}
 },[base])
 return d
}
function time(n){
 const sec=Math.floor(n/1000)
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
}
export function bounds(s){
 if(themes[s.playerStyle])return sheet(s)
 const bunny=s.playerStyle==='bunny'
 return [s.width+20,s.height+(bunny?130:20)]
}
export function Ears(){
 const uid=useId()
 return <svg className="ears" viewBox="0 0 330 132" aria-hidden="true">
 <defs>
 <linearGradient id={uid+"fur"} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#fff"/><stop offset=".35" stopColor="#daf4ff"/><stop offset=".85" stopColor="#a5dbff"/><stop offset="1" stopColor="#7cb9f0"/></linearGradient>
 <linearGradient id={uid+"inner"}><stop stopColor="#60a6e9"/><stop offset=".55" stopColor="#8cc8fa"/><stop offset="1" stopColor="#b3deff"/></linearGradient>
 </defs>
 <g stroke="#98d7ff" strokeWidth="2" fill={"url(#"+uid+"fur)"}>
 <path d="M82 127C56 106 49 14 81 5C117 -5 132 77 135 125Z"/>
 <path d="M95 123C77 98 69 32 84 29C99 26 115 86 120 125Z" fill={"url(#"+uid+"inner)"}/>
 <path d="M181 123Q206 14 252 56Q265 72 237 123Z"/>
 <path d="M197 124Q209 74 228 70L242 81L221 122Z" fill={"url(#"+uid+"inner)"}/>
 </g></svg>
}
export default function Player({s,d,act,nonce=0,liked=false}){
 const [now,N]=useState(0)
 useEffect(()=>{if(!d?.is_playing)return;const i=setInterval(()=>N(Date.now()),500);return ()=>clearInterval(i)},[d?.is_playing])
 const id=s.playerStyle,b=id==='bunny',v=b||['vertical','cinematic'].includes(id)
 const track=d?.track,playing=d?.is_playing,duration=d?.duration_ms||0
 const elapsed=Math.max(0,now-(d?.stamp||now))
 const progress=Math.min(duration,(d?.progress_ms||0)+(playing?elapsed:0))
 const [width,height]=bounds(s)
 const unit=Math.min(s.width/330,s.height/460)
 const css={'--base22':s.background+Math.round(s.backgroundOpacity*2.55).toString(16).padStart(2,'0'),width:s.width,height:s.height,borderRadius:s.borderRadius,color:s.text,padding:s.padding,backgroundColor:s.background+Math.round(s.backgroundOpacity*2.55).toString(16).padStart(2,'0'),'--accent':s.accent,'--muted':s.muted,'--disc':s.discSpeed+'s','--speed':s.speed+'ms','--u':unit+'px',gap:v?Math.min(s.gap*.5,12):s.gap}
 const textSpace=(s.showTitle?s.titleSize*1.16:0)+(s.showArtist?s.fontSize*1.16+4:0)+(s.showAlbum?18:0)+(s.showStatus||s.showTime?28:0)+(s.showControls?(b?57:47):0)+(s.showProgress?(b?16:11):0)
 const maxSize=v?Math.min(s.width-2*s.padding-4,s.height*.57,s.height-2*s.padding-textSpace-css.gap-5):Math.min(s.height-2*s.padding-2,s.width*.35)
 const size=Math.max(14,Math.min(maxSize,s.coverSize))
 const controls=[['shuffle',Shuffle,'Aleatório'],['previous',SkipBack,'Anterior'],[playing?'pause':'play',playing?Pause:Play,playing?'Pausar':'Reproduzir'],['next',SkipForward,'Próxima'],['like',Heart,'Salvar na biblioteca']]
 if(themes[id])return <Skin {...{s,d,track,progress,duration,controls,liked,act,nonce,time}}/>
 return <div className={'product '+(s.float?'float':'')} style={{width,height}}>
 {b&&<Ears/>}
 <article style={css} className={'player '+(!v&&s.showControls?'inlineControls ':'')+id+(v?' tall':'')+(playing?' running':'')}>
 {b&&<><i className="fold"/><Heart className="charm c1"/><Sparkle className="charm c2"/><PawPrint className="charm c3"/><PawPrint className="charm c4"/><PawPrint className="charm c5"/><Sparkle className="charm c6"/></>}
 {s.showCover&&<div className={'art '+s.effect} key={(track?.image||'')+nonce} style={{width:size,height:size}}>{track?.image?<img alt="" src={track.image}/>:<Disc3 size="80%"/>}</div>}
 <div className={'copy '+s.effect} key={(track?.name||'waiting')+nonce+'t'}>
 {s.showTitle&&<strong style={{fontSize:s.titleSize}}>{track?.name||(d?.error?'Reconectando…':d?'Aguardando Spotify':'Conectando…')}</strong>}
 {s.showArtist&&<div className="artist" style={{fontSize:s.fontSize}}>{track?.artists||''}</div>}
 {s.showAlbum&&<div className="album">{track?.album}</div>}
 {(s.showStatus||s.showTime)&&<div className="status">
 {s.showStatus&&<b><AudioLines size={16}/>{!track?'AGUARDANDO':playing?'TOCANDO AGORA':'PAUSADO'}</b>}
 {s.showTime&&<span>{time(progress)} / {time(duration)}</span>}</div>}
 {s.showProgress&&<div className="bar"><i style={{width:(duration?progress*100/duration:0)+'%'}}/></div>}
 {s.showControls&&<div className="controls">{controls.map(([action,Icon,label],i)=>
 <button type="button" aria-label={label} title={label} key={action} disabled={!act||!track} onClick={()=>act?.(action)} className={i===2?'primary':''}>
 <Icon size={i===2?21:18} fill={i===2||i===1||i===3||action==='like'&&liked?'currentColor':'none'} style={{color:action==='shuffle'&&d?.shuffle?'var(--accent)':undefined}}/></button>)}</div>}
 </div></article></div>
}
