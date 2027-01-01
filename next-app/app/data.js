import {themes,dimensions} from './skins'
export const styles={...Object.fromEntries(Object.entries(themes).map(([k,v])=>[k,v[0]])),classic:"Clássico",vinyl:"Vinil",vertical:"Vertical",glass:"Glass",bunny:"Coelhinho",neon:"Neon",compact:"Compacto",cinematic:"Cinemático",minimal:"Minimalista",pill:"Pílula",ticker:"Letreiro",outline:"Contorno"}
const sizes={
 classic:[660,150,120],vinyl:[590,155,125],vertical:[320,460,262],glass:[590,148,116],
 bunny:[330,460,240],neon:[550,145,112],compact:[410,102,78],cinematic:[355,440,245],
 minimal:[460,110,72],pill:[510,115,86],ticker:[540,105,76],outline:[590,146,114]
}
export const defaults={portrait:false,animated:true,motionRate:100,playerStyle:'classic',background:'#111114',backgroundOpacity:92,accent:'#1ed760',text:'#ffffff',muted:'#b3b3b3',width:660,height:150,coverSize:120,fontSize:18,titleSize:22,borderRadius:16,gap:20,padding:14,showCover:true,showTitle:true,showArtist:true,showAlbum:true,showProgress:true,showStatus:true,discSpeed:8,showTime:true,showControls:false,effect:'fade',speed:450,float:false,hidePaused:false}
export function preset(id){
 if(themes[id]){
  const [,background,accent,text,muted,borderRadius]=themes[id]
  return {...defaults,...dimensions(id,false),playerStyle:id,background,accent,text,muted,borderRadius,backgroundOpacity:id==='liquid'?72:100,showAlbum:false,showControls:true,showStatus:false,titleSize:id==='polaroid'?33:25,fontSize:id==='polaroid'?22:18}
 }
 const [width,height,coverSize]=sizes[id]
 const small=['compact','minimal','ticker','pill'].includes(id)
 const colors={glass:['#6780a8','#78efff'],neon:['#180e28','#c579ff'],cinematic:['#1c2434','#ffba91'],outline:['#0b1124','#82a8ff']}
 const [background,accent]=colors[id]||[defaults.background,defaults.accent]
 return {...defaults,playerStyle:id,width,height,coverSize,background,accent,
 ...(colors[id]?{backgroundOpacity:id==='glass'?48:85}:{}),
 ...(small?{showAlbum:false,fontSize:14,titleSize:17,padding:9,gap:12}:{}),
 ...(id==='pill'?{borderRadius:60}:{}),
 ...(id==='minimal'?{showCover:false,backgroundOpacity:0}:{}),
 ...(id==='bunny'?{background:'#ddf2ff',text:'#173354',muted:'#234b70',accent:'#549eeb',backgroundOpacity:95,borderRadius:32,showAlbum:false,showControls:true,fontSize:16,titleSize:24,padding:19}:{}),
 ...(id==='vertical'||id==='cinematic'?{showControls:true}:{}),
 }
}
export function migrate(s){
 const p=preset(s.playerStyle)
 if(s.version===2)return {...defaults,...s}
 return {...p,...Object.fromEntries(Object.entries(s).filter(([k,v])=>defaults[k]!==v)),version:2}
}
export const demo={track:{name:'Céu de Algodão',artists:'Luna Aoki',album:'Verão azul',image:'/train.webp'},progress_ms:84000,duration_ms:222000,is_playing:true}
export async function api(path,body){
 const r=await fetch(path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'})
 const d=await r.json()
 if(!r.ok)throw Object.assign(Error(d.error||'Serviço indisponível'),{status:r.status})
 return d
}
