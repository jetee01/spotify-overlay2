'use client'
import {useEffect,useState} from 'react'
import {migrate} from './data'
export function normalize(s){
 const m=migrate(s)
 return {autoColors:false,shade:0,seconds:15,mode:m.hidePaused?'playing':'always',...m,version:2}
}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function hex(c){return '#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
function mix(a,b,t){const c=rgb(b);return hex(rgb(a).map((v,i)=>v*(1-t)+t*c[i]))}
function extract(image){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=60
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(image,0,0,60,60)
 const data=ctx.getImageData(0,0,60,60).data,bins=new Map()
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]<100)continue
  const key=(data[i]>>5)*64+(data[i+1]>>5)*8+(data[i+2]>>5)
  const cell=bins.get(key)||[0,0,0,0]
  for(let k=0;k<3;k++)cell[k]+=data[i+k]
  cell[3]++;bins.set(key,cell)
 }
 const list=Array.from(bins.values()).sort((a,b)=>b[3]-a[3]).map(b=>b.slice(0,3).map(v=>v/b[3]))
 if(!list.length)throw Error()
 const selected=[]
 for(const limit of [105,65,32,1])for(const c of list){
  if(selected.length===5)break
  if(selected.every(x=>Math.hypot(...x.map((v,i)=>v-c[i]))>limit))selected.push(c)
 }
 const result=selected.map(hex)
 while(result.length<5)result.push(mix(result[0],result.length%2?'#ffffff':'#000000',.17*result.length))
 return result
}
export function usePalette(src){
 const [entry,set]=useState({})
 useEffect(()=>{
  if(!src)return
  let stop=false
  async function load(){
   const hash=src.match(/^https:\/\/i\.scdn\.co\/image\/([a-f0-9]{40})$/i)?.[1]
   for(const url of hash?[src,'/cover/'+hash]:[src]){
    try{
     const img=new Image()
     img.crossOrigin='anonymous';img.src=url
     await img.decode()
     if(!stop)set({src,colors:extract(img)})
     return
    }catch{}
   }
   if(!stop)set({src,colors:null})
  }
  load()
  return ()=>stop=true
 },[src])
 return src&&entry.src===src?entry.colors:null
}
export function colors(s,pal){
 if(!s?.autoColors||!pal)return s
 const tone=pal[s.shade||0]
 return {...s,background:mix(tone,'#050819',.72),accent:mix(tone,'#ffffff',.44),text:mix(tone,'#ffffff',.96),muted:mix(tone,'#ffffff',.76)}
}
export function useVisible(s,d,reset){
 const [expired,set]=useState(false)
 const track=d?.track?.uri||d?.track?.name
 const mode=s?.mode,seconds=s?.seconds
 useEffect(()=>{
  set(false)
  if(mode!=='change'||!track)return
  const timeout=setTimeout(()=>set(true),seconds*1000)
  return ()=>clearTimeout(timeout)
 },[mode,seconds,track,reset])
 if(!s)return false
 if((s.hidePaused||mode==='playing')&&!d?.is_playing)return false
 return mode!=='change'||(!!track&&!expired)
}
export function shade(s,p){
 if(!s?.autoColors||!p)return {}
 return {'--tone':p[s.shade||0],'--other':p[((s.shade||0)+1)%5]}
}
export function format(ms){const n=Math.floor(ms/1000);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
