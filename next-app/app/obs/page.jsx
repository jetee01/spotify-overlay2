'use client'
import {useEffect,useState} from 'react'
import Player,{useTrack} from '../player'
import {api} from '../data'
import {normalize,colors,shade,useVisible,usePalette} from '../live'
function Output({base,query}){
 const [item,set]=useState(),d=useTrack(base)
 const s=item?.settings,p=usePalette(s?.autoColors?d?.track?.image:null)
 const visible=useVisible(s,d,item?.presetId)
 useEffect(()=>{
  let stop=false,id
  async function load(){
   try{
    const res=await api(base+'/settings'+query)
    if(!stop)set({...res,settings:normalize(res.settings)})
   }catch(e){if(!stop&&[401,404].includes(e.status))set(null)}
   if(!stop)id=setTimeout(load,10000)
  }
  load()
  return ()=>{stop=true;clearTimeout(id)}
 },[base,query])
 if(!s)return null
 return <div className={'presence '+(visible?'':'conceal ')+(s.autoColors&&p?'adaptive':'')} style={shade(s,p)}><Player s={colors(s,p)} d={d}/></div>
}
export default function OBS(){
 const [config,set]=useState()
 useEffect(()=>set({base:'/api/overlay/'+location.pathname.split('/').filter(Boolean).pop(),query:location.search}),[])
 return <main className="obs">{config&&<Output {...config}/>}</main>
}
