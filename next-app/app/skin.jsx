import {Disc3,Heart,Star,Sparkle} from 'lucide-react'
import {sheet} from './skins'
function Wolf(){
 return <svg viewBox="0 0 120 120" className="wolf" aria-hidden="true">
 <path fill="#eef7ff" d="M3 3L42 23L60 17L78 23L117 3L108 47L119 78L99 70L107 94L82 87L60 118L38 87L13 94L21 70L1 78L12 47Z"/>
 <path fill="#8097b7" d="M60 17L78 23L117 3L108 47L119 78L99 70L107 94L82 87L60 118Z"/>
 {[0,1].map(i=><g key={i} transform={i?'translate(120 0) scale(-1 1)':''}>
 <path fill="#0b192b" d="M13 14L42 32L31 46L54 34L60 45V109L41 82L24 85L38 65L11 70L26 50Z"/>
 <path fill="#d9edff" d="M18 24L33 34L27 40ZM23 59L36 47L55 57L60 86L43 64ZM31 79L43 71L55 96L41 79Z"/>
 <path className="eye" d="M31 56L49 60L52 67L42 65Z"/>
 </g>)}
 <path fill="#b6c9de" d="M51 87L60 81L69 87L60 95Z"/></svg>
}
function Details({id}){
 if(id==='kitten')return <><i className="tail"/><i className="ear left"/><i className="ear right"/><div className="catface"><i/><b>ᴗ</b><i/></div><i className="paw left"/><i className="paw right"/></>
 if(id==='kawaii')return <><div className="bow"><i/><Heart fill="#ff6294" size={34}/><i/></div>{['left','right'].map(x=><div key={x} className={'wing '+x}><i/><i/><i/></div>)}<Star className="star left"/><Star className="star right"/><Sparkle className="wink"/><Heart className="love left"/><Heart className="love right"/><i className="cloud left"/><i className="cloud right"/></>
 if(id==='cassette')return <><div className="stripes"/>{[0,1,2,3].map(x=><i key={x} className={'screw n'+x}/>)}</>
 if(id==='smailwolf')return <><i className="ear left"/><i className="ear right"/><div className="claws"><i/><i/><i/></div></>
 if(id==='pixel')return <div className="lives">{[0,1,2].map(x=><i key={x}/>)}</div>
 return null
}
function Spectrum(){return <div className="spectrum">{[9,17,24,15,29,23,10,16,7].map((h,i)=><i key={i} style={{height:h,animationDelay:-i*.17+'s'}}/>)}</div>}
export default function Skin({s,d,track,progress,duration,controls,liked,act,nonce,time}){
 const id=s.playerStyle,v=s.portrait,[width,height]=sheet(s),play=d?.is_playing
 const key=(track?.uri||track?.name||'-')+nonce
 const tape=id==='cassette',wolf=id==='smailwolf'
 const color={'--base':s.background,'--accent':s.accent,'--muted':s.muted,'--opacity':s.backgroundOpacity/100,'--cycle':100/s.motionRate+'s','--speed':s.speed+'ms','--radius':s.borderRadius+'px',color:s.text}
 const size=Math.min(s.coverSize,v?s.width-2*s.padding:s.width*.34,v?s.height*.47:s.height-2*s.padding)
 return <div className={'product skin '+(s.float?'float':'')} style={{width,height,...color}}>
 <div className={'unit '+id+(v?' portrait':'')+(s.animated?' motion':' static')+(play?' playing':' stopped')} style={{width:s.width,height:s.height,padding:s.padding,gap:s.gap}} key={key}>
 <div className="plate"><div className="surface"/></div>
 <Details id={id}/>
 {s.showCover&&<div className={'photo '+s.effect} style={{width:Math.max(14,size),height:Math.max(14,size)}}>{wolf?<Wolf/>:track?.image?<img src={track.image} alt=""/>:<Disc3 size="86%"/>}</div>}
 <div className={'info '+s.effect}>
 <div className="metadata">
 {s.showTitle&&<strong style={{fontSize:s.titleSize}}>{track?.name||(d?.error?'Reconectando…':'Aguardando Spotify')}</strong>}
 {s.showArtist&&<div className="artist" style={{fontSize:s.fontSize}}>{track?.artists}</div>}
 {s.showAlbum&&<div className="album">{track?.album}</div>}
 {['island','liquid','cyberpunk','smailwolf'].includes(id)&&<Spectrum/>}
 </div>
 {tape&&<div className="reels"><i/><span/><i/></div>}
 {s.showStatus&&<small>{play?'▶ TOCANDO AGORA':track?'Ⅱ PAUSADO':'AGUARDANDO'}</small>}
 {(s.showProgress||s.showTime)&&<div className="timeline">{s.showProgress&&<div className="bar"><i style={{width:(duration?progress*100/duration:0)+'%'}}/></div>}{s.showTime&&<span>{time(progress)} / {time(duration)}</span>}</div>}
 {s.showControls&&<div className="controls">{controls.map(([action,Icon,label],i)=>
 <button type="button" key={action} aria-label={label} title={label} disabled={!act||!track} className={i===2?'primary':''} onClick={()=>act?.(action)}>
 <Icon size={i===2?22:19} fill={i===2||i===1||i===3||action==='like'&&liked?'currentColor':'none'} style={{color:action==='shuffle'&&d?.shuffle?'var(--accent)':undefined}}/></button>)}</div>}
 </div></div></div>
}
