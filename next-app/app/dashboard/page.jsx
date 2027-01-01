'use client'
import {useState,useEffect,useRef} from 'react'
import {Undo2,Redo2,ChevronDown,Copy,Check,Home,Layers,Image as Picture,Type,Sparkles,SlidersHorizontal,Settings,Search,Minus,Plus,Maximize,Monitor,SquareDashed,Heart,Play,Pause,SkipBack,SkipForward,X,Music,ExternalLink,ChevronRight} from 'lucide-react'
import {Layers3,Disc3,Palette,EyeOff,Eye,Timer,RotateCcw,MessageCircle,Crosshair,Moon,Coffee,Bookmark,Pencil,Trash2,Blend,Radio,AudioLines} from 'lucide-react'
import {colors,shade,useVisible,usePalette,normalize,format} from '../live'
import {themes,effects,dimensions} from '../skins'
import Player,{bounds,useTrack,Ears} from '../player'
import {preset,styles,migrate,api,demo} from '../data'
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
function Btn({icon:I,label,...rest}){return <button title={label} aria-label={label} {...rest}><I size={21}/></button>}
function Thumb({id}){
 if(themes[id])return <div className="mini sampleTile"><div className="tileInner"><Player s={{...preset(id),animated:false,effect:'none'}} d={{...demo,is_playing:false}}/></div></div>
 return <div className={'mini m'+id}><div className="miniBody">{id==='bunny'&&<Ears/>}
 <div className="picture"/><div className="marks"><i/><i/><div><SkipBack/><Pause/><SkipForward/></div></div></div></div>
}
function Spotify(){
 return <svg width="35" height="35" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#1ed760"/><g stroke="#0b1110" strokeLinecap="round" fill="none"><path strokeWidth="3.4" d="M8 14Q20 10 32 16"/><path strokeWidth="2.9" d="M9 20Q20 17 30 22"/><path strokeWidth="2.4" d="M10 26Q19 23 28 28"/></g></svg>
}
const backgrounds=['Pontilhado','Transparente','Claro','Escuro','Paisagem','Imersivo']
const examples=[demo,{track:{name:'Janela da cidade',artists:'Sora',album:'Fim de tarde',image:'/room.webp'},duration_ms:192000},{track:{name:'Quatro estações',artists:'Hana',album:'Azul',image:'/covers.webp'},duration_ms:250000}]
const icons={chat:MessageCircle,fps:Crosshair,night:Moon,break:Coffee,original:Bookmark}
function TimerBar({d}){
 const [now,set]=useState(Date.now())
 useEffect(()=>{const id=setInterval(()=>set(Date.now()),500);return ()=>clearInterval(id)},[])
 const dur=d?.duration_ms||0,n=Math.min(dur,(d?.progress_ms||0)+(d?.is_playing?Math.max(0,now-(d.stamp||now)):0))
 return <div className="timebar"><span>{format(n)}</span><div><i style={{width:(dur?n*100/dur:0)+'%'}}/></div><span>{format(dur)}</span></div>
}

export default function Editor(){
 const [dragScale,lock]=useState(null)
 const [user,U]=useState(),[cfg,C]=useState(),[history,H]=useState({past:[],future:[]}),[saved,S]=useState(''),[error,E]=useState('')
 const [tab,T]=useState(2),[q,Q]=useState(''),[panel,P]=useState(''),[msg,M]=useState(''),[busy,B]=useState(false),[bg,G]=useState(5),[zoom,Z]=useState(1),[area,A]=useState([640,660]),[nonce,N]=useState(0),[sample,D]=useState(false),[liked,L]=useState(''),[mobile,R]=useState(1)
 const s=history.current,canvas=useRef(),toast=useRef(),inspector=useRef(),drag=useRef(),last=useRef({})
 const [left,F]=useState(0),[book,K]=useState(),[opaque,O]=useState(false),[trackNo,J]=useState(0),[mock,W]=useState({...demo}),[name,Y]=useState(''),[test,V]=useState(0)
 const live=useTrack('/api'),d=sample?mock:live
 const palette=usePalette(d?.track?.image),effective=colors(s,palette)
 const item=book?.items.find(x=>x.id===book.active)
 const visible=useVisible(s,d,item?.id+'-'+test)
 useEffect(()=>{
 if(!sample||!mock.is_playing)return
 const time=setTimeout(()=>demoTrack(1),Math.max(0,mock.duration_ms-mock.progress_ms-(Date.now()-(mock.stamp||Date.now()))))
 return ()=>clearTimeout(time)
 },[sample,mock])
 const dirty=!!s&&JSON.stringify(s)!==saved
 const fixed=user?.overlay_url+'?preset='+item?.id
 useEffect(()=>{try{O(localStorage.getItem('overlay-solid')==='1')}catch{}},[])
 function transparency(){O(!opaque);try{localStorage.setItem('overlay-solid',opaque?'0':'1')}catch{}}
 function demoTrack(delta){
  const next=(trackNo+delta+examples.length)%examples.length
  J(next);D(true);W({...examples[next],progress_ms:0,is_playing:true,stamp:Date.now()});V(x=>x+1)
 }
 function simulate(){if(!sample){D(true);W({...examples[trackNo],progress_ms:84000,stamp:Date.now(),is_playing:true})}else D(false);V(x=>x+1)}
 function notify(msg){M(msg);clearTimeout(toast.current);toast.current=setTimeout(()=>M(''),3800)}
 useEffect(()=>{Promise.all([api('/api/profile'),api('/api/settings')]).then(([p,c])=>{
 document.title=(p.display_name||'Spotify')+' • Spotify Overlay';U(p);C(c);K(c.book);const current=normalize(c.settings);H({past:[],current,future:[]});S(JSON.stringify(current))
 }).catch(e=>E(e.message))},[])
 useEffect(()=>{if(!user)return
 const obs=new ResizeObserver(([e])=>A([e.contentRect.width,e.contentRect.height]))
 obs.observe(canvas.current);return ()=>obs.disconnect()
 },[user])
 useEffect(()=>{function leave(e){if(dirty&&s){e.preventDefault();e.returnValue=''}}window.addEventListener('beforeunload',leave);return ()=>window.removeEventListener('beforeunload',leave)},[dirty,s])
 function edit(patch,group=''){
 const now=Date.now(),join=group&&last.current.group===group&&now-last.current.time<500
 last.current={group,time:now}
 H(h=>({past:join?h.past:[...h.past.slice(-69),h.current],current:{...h.current,...patch},future:[]}))
 }
 function back(){last.current={};H(h=>h.past.length?{past:h.past.slice(0,-1),current:h.past.at(-1),future:[h.current,...h.future]}:h)}
 function forward(){last.current={};H(h=>h.future.length?{past:[...h.past,h.current],current:h.future[0],future:h.future.slice(1)}:h)}
 async function publish(next,success){
 if(busy)return
 B(true)
 try{
 const result=await api('/api/settings',next)
 const value=normalize(result.settings)
 K(result.book);S(JSON.stringify(value));H({past:next.active===book.active?history.past:[],current:value,future:[]});P('');notify(success)
 }catch(e){notify(e.message)}finally{B(false)}
 }
 function updateBook(){return {...book,items:book.items.map(x=>x.id===book.active?{...x,settings:{...s,version:2}}:x)}}
 function save(){return publish(updateBook(),'Preset salvo. O OBS atualiza automaticamente.')}
 function selectPreset(id){
 if(id===book.active)return
 if(dirty&&!confirm('Descartar alterações não salvas e ativar outro preset?'))return
 publish({...book,active:id},'Preset ativado para a URL principal.');R(1);Z(1)
 }
 function create(){
 const n=name.trim()
 if(!n)return notify('Digite o nome do preset.')
 if(book.items.some(x=>x.name.toLowerCase()===n.toLowerCase()&&(x.id!==book.active||panel==='Novo preset')))return notify('Já existe um preset com esse nome.')
 if(panel==='Renomear preset'){
 const next=updateBook();next.items.find(x=>x.id===book.active).name=n
 return publish(next,'Preset renomeado e salvo.')
 }
 const id=crypto.randomUUID()
 publish({...book,active:id,items:[...book.items,{id,name:n,settings:{...s,version:2}}]},'Cópia criada e ativada.')
 }
 function remove(){
 const items=book.items.filter(x=>x.id!==book.active)
 if(items.length&&confirm('Excluir o preset '+item.name+' e desativar seu link fixo?'))publish({...book,items,active:items[0].id},'Preset excluído.')
 }
 async function copy(value){try{await navigator.clipboard.writeText(value);notify('Copiado!')}catch{P('OBS e chat');notify('Selecione o endereço para copiar.')}}
 async function act(action){
 if(sample){
 if(action==='next'||action==='previous')return demoTrack(action==='next'?1:-1)
 if(action==='pause'||action==='play'){
 W({...mock,is_playing:!mock.is_playing,stamp:Date.now(),progress_ms:Math.min(mock.duration_ms,mock.progress_ms+(mock.is_playing?Date.now()-(mock.stamp||Date.now()):0))});return
 }
 notify('Controles de biblioteca e aleatório estão disponíveis no Spotify.');return
 }
 try{await api('/api/control',{action,uri:d.track.uri,state:!d.shuffle});if(action==='like')L(d.track.uri);notify(action==='like'?'Música salva na biblioteca.':'Comando enviado ao Spotify.')}
 catch(e){notify(e.message)}
 }
 if(!s)return <main className="loading"><Spotify/><h2>{error||'Abrindo o editor…'}</h2>{error&&<a href="/login?force=1">Reconectar Spotify</a>}</main>
 const [w,h]=bounds(s),fit=Math.min((area[0]-42)/w,(area[1]-38)/h,1.6),scale=dragScale??Math.max(.05,fit*zoom)
 function resize(e){
 if(!drag.current)return
 const {x,y,sw,sh,sx,sy,m}=drag.current
 const width=clamp(Math.round(sw+2*sx*(e.clientX-x)/m),200,1200)
 const height=clamp(Math.round(sh+2*sy*(e.clientY-y)/m),80,750)
 edit({width,height},'resize')
 }
 function num(k,label,unit='px',slider=false){
 const [min,max]=cfg.limits[k]
 return <label className={'number '+(slider?'range':'')}>{label}
 {slider&&<input aria-label={label} type="range" min={min} max={max} value={s[k]} onChange={e=>edit({[k]:+e.target.value},k)}/>}
 <span><input aria-label={label+' em '+unit} key={s[k]} type="number" min={min} max={max} defaultValue={s[k]} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={e=>{const n=clamp(Math.round(+e.target.value),min,max);e.target.value=n;if(n!==s[k])edit({[k]:n})}}/>{unit}</span></label>
 }
 function toggle(k,label){return <label className="line">{label}<input type="checkbox" checked={s[k]} onChange={()=>edit({[k]:!s[k],...(k==='hidePaused'&&s.mode!=='change'?{mode:s.hidePaused?'always':'playing'}:{}),...(k==='showControls'&&!s[k]&&s.height<190?{height:190}:{})})}/></label>}
 function color(k,label){return <label className="line">{label}<span className="pick"><input type="color" aria-label={label} value={s[k]} onChange={e=>edit({[k]:e.target.value,autoColors:false},k)}/><input aria-label={'Hex '+label} key={s[k]} defaultValue={s[k].toUpperCase()} maxLength={7} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={e=>{const x=e.target.value;if(/^#[a-f0-9]{6}$/i.test(x)){if(x.toLowerCase()!==s[k].toLowerCase())edit({[k]:x,autoColors:false})}else{e.target.value=s[k];notify('Use uma cor como #DDF2FF')}}}/></span></label>}
 function jump(id){T(0);R(2);setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}),50)}
 const panelStyle=s.autoColors?shade(s,palette):{'--tone':s.accent,'--other':s.background}
 function fixColor(i){
  const c=colors({...s,autoColors:true,shade:i},palette)
  edit({autoColors:false,shade:i,background:c.background,text:c.text,muted:c.muted,accent:c.accent})
 }
 return <main aria-busy={busy} className={'editor immersive '+(opaque?'solidUI':'')} style={panelStyle}>
 <header><div className="brand"><Spotify/>Spotify Overlay <b>2.2</b></div>
 <button className="glassToggle" aria-pressed={!opaque} title="Transparência do site" onClick={transparency}><Blend size={18}/><span>{opaque?'Opaco':'Translúcido'}</span></button>
 <div className="history"><Btn icon={Undo2} label="Desfazer" onClick={back} disabled={!history.past.length}/><Btn icon={Redo2} label="Refazer" onClick={forward} disabled={!history.future.length}/><button onClick={()=>P('Meu overlay')}>Meu overlay{dirty?' •':''}<ChevronDown size={16}/></button></div>
 <button className="outlined" onClick={()=>P("OBS e chat")}><Copy size={17}/><span>Links do OBS</span></button>
 <button className="save" disabled={busy} onClick={save}><Check size={20}/>{busy?'Salvando…':'Salvar preset'}</button>
 <button className="account" onClick={()=>P('Minha conta')}>{user.image?<img alt="" src={user.image}/>:<b>{user.display_name[0]}</b>}<span>{user.display_name}</span><ChevronDown size={16}/></button></header>
 <div className="mobile"><button aria-label="Meu overlay" onClick={()=>P("Meu overlay")}><Monitor size={18}/></button>{['Presets','Prévia','Ajustes'].map((x,i)=><button key={x} aria-pressed={mobile===i} onClick={()=>R(i)}>{x}</button>)}</div>
 <div className={'workspace view'+mobile}>
 <aside className="gallery">
 <div className="tabs">{['Presets','Players'].map((title,i)=><button key={title} aria-pressed={left===i} onClick={()=>F(i)}>{title}</button>)}</div>
 {left===0?<div className="pl">
 <div className="line"><h2>Meus presets</h2><Btn icon={Plus} label="Novo preset" onClick={()=>{Y('');P('Novo preset')}}/></div>
 <div className="presetlist">{book.items.map(x=>{const Icon=icons[x.id]||Layers3;const current=x.id===item.id;return <button key={x.id} className={'presetrow '+x.id} aria-pressed={current} disabled={busy} onClick={()=>selectPreset(x.id)}>
 <b><Icon size={22}/></b><span><strong>{x.name}</strong><small>{styles[current?s.playerStyle:x.settings.playerStyle]}</small></span>{current&&<Check size={18}/>}</button>})}</div>
 <button className="create" onClick={()=>{Y('');P('Novo preset')}}><Plus size={17}/>Novo preset</button>
 <div className="rowtools"><button onClick={()=>{Y(item.name);P('Renomear preset')}}><Pencil size={15}/>Renomear</button><button disabled={book.items.length===1||busy} onClick={remove}><Trash2 size={15}/>Excluir</button></div>
 <button className="openstyles" onClick={()=>F(1)}><Layers size={18}/> Trocar player <ChevronRight size={17}/></button></div>:<>
 <h2>Estilos de player</h2><label className="search"><Search size={18}/><input value={q} placeholder="Buscar estilo" onChange={e=>Q(e.target.value)}/></label>
 <div className="tiles">{Object.keys(styles).filter(id=>(id+' '+styles[id]).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''))).map(id=><div role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.currentTarget.click()}}} key={id} aria-pressed={id===s.playerStyle} onClick={()=>{
 if(id!==s.playerStyle)edit({...preset(id),motionRate:s.motionRate,animated:s.animated,version:2,effect:s.effect,speed:s.speed,float:s.float,hidePaused:s.hidePaused})
 Z(1);R(1);T(0)}}><Thumb id={id}/>{id===s.playerStyle&&<Check className="selectedTick" size={19}/>}<span>{styles[id]}</span></div>)}<small>Nenhum estilo encontrado.</small></div></>}</aside>
 <section className="center"><div className="previewHead"><h2>{item.name}{dirty?" •":""}</h2><button title="Alternar música de demonstração" onClick={simulate} className={sample||!live?.track?'demoMode':''}>● {sample?'Demonstração':live?.error?'Reconectando':live?.is_playing?'Ao vivo':live?.track?'Pausado':'Aguardando'}</button></div>
 <div className={'canvas bg'+bg} ref={canvas}>
 {!visible&&<button className="reveal" onClick={()=>{if(!d?.is_playing)demoTrack(0);V(x=>x+1)}}><EyeOff size={17}/> Oculto · Testar exibição</button>}
 <div className="scrollBox" style={{visibility:visible?"visible":"hidden",width:w*scale+30,height:h*scale+30}}>
 <div className="selection" style={{transform:'scale('+scale+')',width:w,height:h}}>
 <div className={s.autoColors&&palette?'adaptive':''} style={shade(s,palette)}><Player s={effective} d={d} act={act} nonce={nonce} liked={!!liked&&liked===d?.track?.uri}/></div>
 {[[1,1],[-1,-1],[1,-1],[-1,1]].map(([sx,sy])=><div key={sx+' '+sy} className="handle" style={{left:sx===1?'100%':0,top:sy===1?'100%':0,cursor:sx===sy?'nwse-resize':'nesw-resize',transform:'translate(-50%,-50%) scale('+1/scale+')'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);lock(scale);drag.current={x:e.clientX,y:e.clientY,sw:s.width,sh:s.height,sx,sy,m:scale};last.current={}}} onPointerMove={resize} onLostPointerCapture={()=>{drag.current=null;lock(null)}}/>)}
 </div></div></div>
 <footer><div><Btn icon={Minus} label="Diminuir" onClick={()=>Z(Math.max(.25,zoom-.1))}/><button onClick={()=>Z(1)}>{Math.round(zoom*100)}%</button><Btn icon={Plus} label="Ampliar" onClick={()=>Z(Math.min(3,zoom+.1))}/><Btn icon={Maximize} label="Ajustar à tela" onClick={()=>Z(1)}/><label><SquareDashed size={18}/>Fundo<ChevronDown size={15}/><select aria-label="Fundo da prévia" value={bg} onChange={e=>G(+e.target.value)}>{backgrounds.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label></div></footer>
 <div className="transport"><div className="playingrow">{d?.track?.image?<img src={d.track.image} alt=""/>:<Disc3/>}<div><strong>{d?.track?.name||'Nenhuma música tocando'}</strong><small>{d?.track?.artists||'Inicie o Spotify ou teste uma capa'}</small></div>
 <Btn icon={SkipBack} label="Anterior" onClick={()=>act('previous')}/><Btn icon={d?.is_playing?Pause:Play} label={d?.is_playing?'Pausar':'Reproduzir'} onClick={()=>act(d?.is_playing?'pause':'play')}/><Btn icon={SkipForward} label="Próxima" onClick={()=>act('next')}/></div><TimerBar d={d}/></div></section>
 <aside className="inspector" ref={inspector}><h2>Personalização</h2><div className="tabs">{[2,0,1].map(i=><button key={i} aria-pressed={tab===i} onClick={()=>T(i)}>{['Aparência','Animação','Na live'][i]}</button>)}</div>
  {tab===2?<div className="fields livefields" key="live">
 <section><div className="line"><h3><Palette size={20}/>Cores da capa</h3><input aria-label="Cores automáticas" type="checkbox" checked={s.autoColors} onChange={()=>s.autoColors&&palette?fixColor(s.shade):edit({autoColors:!s.autoColors})}/></div>
 <div className="paletteinfo">{d?.track?.image&&<img alt="" src={d.track.image}/>}<div><strong>{s.autoColors?'Seleção automática':'Paleta fixa'}</strong><small>{s.autoColors?'Atualiza a cada faixa':'Usa as cores de Aparência'}</small></div></div>
 {palette?<div className="swatches">{palette.map((x,i)=><button key={i} aria-label={'Fixar cor '+x} title={'Fixar paleta a partir de '+x} onClick={()=>{fixColor(i);notify('Paleta fixa. Reative para acompanhar as capas.')}}><i style={{background:x}}>{s.shade===i&&<Check size={16}/>}</i>{x.toUpperCase()}</button>)}</div>:<p>Sem capa disponível. Usando as cores manuais.</p>}
 <button className="try" onClick={()=>demoTrack(1)}><SkipForward size={16}/>Testar outra capa</button>
 {sample&&<button className="try" onClick={simulate}>Voltar ao Spotify</button>}</section>
 <section><h3><EyeOff size={20}/>Ocultação inteligente</h3>
 <select aria-label="Regra de exibição" value={s.mode} onChange={e=>{const mode=e.target.value;edit({mode,hidePaused:mode==='change'?s.hidePaused:mode==='playing'})}}>
 <option value="always">Sempre visível</option><option value="playing">Enquanto toca</option><option value="change">A cada troca de faixa</option></select>
 <div className="line">Exibir após a troca<Timer size={17}/></div>
 <div className="times">{[5,10,15,30].map(n=><button key={n} aria-pressed={s.mode==='change'&&s.seconds===n} onClick={()=>{edit({mode:'change',seconds:n});V(x=>x+1)}}>{n} s</button>)}</div>
 {toggle('hidePaused','Ocultar ao pausar')}
 <button className="try" onClick={()=>{if(!d?.is_playing)demoTrack(0);V(x=>x+1)}}><RotateCcw size={16}/>Reiniciar teste de exibição</button></section>
 <section><button className="try" onClick={()=>P('Meu overlay')}><Monitor size={18}/>OBS · {w} × {h} px</button></section>
 </div>:tab===0?<div className="fields" key="appearance">
  {themes[s.playerStyle]&&<section><h3>Formato</h3><div className="modes">{['Horizontal','Vertical'].map((x,i)=><button key={x} aria-pressed={s.portrait===!!i} onClick={()=>{if(!!i!==s.portrait){edit(dimensions(s.playerStyle,!!i));Z(1)}}}>{x}</button>)}</div></section>}
 <section><h3>Cores</h3>{color('background','Fundo')}{color('text','Texto')}{color('accent','Destaque')}{num('backgroundOpacity','Opacidade','%',true)}</section>
 <section id="dims"><h3>Dimensões</h3><div className="pair">{num('width','Largura')}{num('height','Altura')}</div>{num('borderRadius','Cantos','px',true)}</section>
 <section><h3>Elementos</h3>{toggle('showCover','Capa do álbum')}{toggle('showArtist','Artista')}{toggle('showProgress','Barra de progresso')}{toggle('showTime','Tempo da música')}{toggle('showTitle','Título')}{toggle('showAlbum','Álbum')}{toggle('showStatus','Status')}{toggle('showControls','Controles')}</section>
 <section id="fonts"><h3>Texto e espaçamento</h3>{color('muted','Secundário')}{num('titleSize','Título','px',true)}{num('fontSize','Artista','px',true)}{num('coverSize','Capa','px',true)}{num('padding','Margem','px',true)}{num('gap','Espaço','px',true)}</section>
 </div>:<div className="fields" key="animation">{themes[s.playerStyle]&&<section><h3>{effects[s.playerStyle]}</h3>{toggle('animated','Animação do tema')}{num('motionRate','Velocidade','%',true)}<button className="outlined" onClick={()=>N(nonce+1)}>Repetir efeito</button></section>}<section><h3>Troca de música</h3>{Object.entries({fade:'Dissolver',slide:'Deslizar',blur:'Desfocar',pop:'Expandir',none:'Sem efeito'}).map(([key,label])=><button key={key} className="choice" aria-pressed={s.effect===key} onClick={()=>{edit({effect:key});N(nonce+1)}}>{label}{s.effect===key&&<Check size={16}/>}</button>)}{num('speed','Duração','ms',true)}<button className="outlined" onClick={()=>N(nonce+1)}><Play size={16}/>Testar animação</button></section><section>{toggle('float','Flutuação suave')}{toggle('hidePaused','Ocultar no OBS ao pausar')}{num('discSpeed','Volta do vinil','s',true)}</section></div>}
 </aside></div>
 {panel&&<div className="shade" onClick={()=>P('')}><section role="dialog" onClick={e=>e.stopPropagation()}><Btn icon={X} label="Fechar" onClick={()=>P('')}/><h2>{panel}</h2>
 {['Novo preset','Renomear preset'].includes(panel)?<form onSubmit={e=>{e.preventDefault();create()}}><p>{panel==='Novo preset'?'Crie uma cópia do ajuste atual e ative na URL principal.':'O link fixo será mantido.'}</p><input autoFocus required maxLength={40} placeholder="Nome do preset" value={name} onChange={e=>Y(e.target.value)}/><button disabled={busy}>{panel==='Novo preset'?'Criar e ativar':'Renomear e salvar'}</button></form>:panel==='Minha conta'?<><p>{user.display_name} · Spotify</p><a href="/login?force=1">Autorizar controles do Spotify</a><a href="/logout">Desconectar</a><p>Spotify Overlay 2.2</p></>:<>
 <p>Fonte de navegador OBS · {w} × {h} px</p>
 {[[user.overlay_url,'Copiar URL principal'],[fixed,'Copiar URL fixa do preset'],[user.chat_command,'Copiar comando do chat']].map(([value,label])=><div key={value}><input readOnly value={value} onFocus={e=>e.target.select()}/><button onClick={()=>copy(value)}><Copy size={16}/>{label}</button></div>)}
 <a href={user.overlay_url} target="_blank" rel="noreferrer">Abrir overlay salvo ↗</a>
 <button onClick={()=>{simulate();P('');R(1)}}>{sample?'Usar Spotify':'Ver demonstração'}</button>
 <button onClick={()=>{edit({...preset(s.playerStyle),version:2});P('')}}>Restaurar estilo atual</button>
 </>}</section></div>}
 {msg&&<div className="toast" role="status">{msg}</div>}
 </main>
}
