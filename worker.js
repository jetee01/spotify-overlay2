const BASE="https://raw.githubusercontent.com/jetee01/spotify-overlay/main/pages";
const AUTH="https://accounts.spotify.com";
const limits={
  width:[200,1200],height:[80,750],coverSize:[40,300],
  titleSize:[12,50],fontSize:[10,40],gap:[0,80],padding:[0,80],
  borderRadius:[0,60],discSpeed:[2,30],backgroundOpacity:[0,100],
  shade:[0,4],motionRate:[25,250],speed:[100,2000],version:[2,2]
};
const styles="classic vinyl vertical glass bunny neon compact cinematic minimal pill ticker outline island liquid kawaii kitten cassette cyberpunk aurora polaroid pixel smailwolf".split(" ");
const flags="showTitle showCover showArtist showAlbum showProgress showTime showStatus showControls float hidePaused portrait animated autoColors".split(" ");
function valid(k,v){
  if(Object.hasOwn(limits,k))return Number.isFinite(v)&&v>=limits[k][0]&&v<=limits[k][1];
  if(flags.includes(k))return typeof v==="boolean";
  if(k==="playerStyle")return styles.includes(v);
  if(k==="mode")return ["always","playing","change"].includes(v);
  if(k==="seconds")return [5,10,15,30].includes(v);
  if(k==="effect")return ["none","fade","slide","pop","blur"].includes(v);
  return ["background","text","muted","accent"].includes(k)&&typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);
}
function fail(status,message){throw Object.assign(new Error(message),{status})}
const headers={"Cache-Control":"no-store","Referrer-Policy":"no-referrer"};
const json=(data,status=200)=>Response.json(data,{status,headers});
function redirect(url,cookie){
  const h={...headers,Location:url};
  if(cookie)h["Set-Cookie"]=cookie+"; Path=/; HttpOnly; SameSite=Lax; Secure";
  return new Response(null,{status:302,headers:h});
}
const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
const random=()=>encode(crypto.getRandomValues(new Uint8Array(32)));
async function asset(path){
  const r=await fetch(BASE+path,{cf:{cacheEverything:true,cacheTtl:60}});
  if(!r.ok)fail(502,"Verifique pages"+path+" no GitHub.");
  const type={js:"application/javascript",css:"text/css",html:"text/html",woff2:"font/woff2",webp:"image/webp"}[path.split(".").pop()];
  return new Response(r.body,{headers:{...headers,"Content-Type":type,"Cache-Control":path.startsWith("/_next/")?"public,max-age=31536000,immutable":"no-store"}});
}
async function route(req,env){
  const kv=env.MUSIC, url=new URL(req.url);
  const {origin,searchParams:q}=url;
  const p=url.pathname.replace(/\/+$/,"")||"/";
  const post=req.method==="POST";
  let body;
  if(req.method!=="GET"){
    if(!post||!["/api/settings","/api/control"].includes(p))fail(405,"Método inválido.");
    if(req.headers.get("Origin")&&req.headers.get("Origin")!==origin)fail(403,"Origem inválida.");
    if(!req.headers.get("Content-Type")?.startsWith("application/json"))fail(415,"Envie JSON.");
    body=await req.json().catch(()=>null);
    if(!body||typeof body!=="object"||Array.isArray(body))fail(400,"JSON inválido.");
  }
  const client_id=env.SPOTIFY_CLIENT_ID,redirect_uri=env.REDIRECT_URI||origin+"/callback";
  if(p==="/health")return json({version:"2.2",kv:!!kv,spotify:!!client_id});
  if(/^\/_next\/static\/[\w.%/-]+\.(js|css|woff2)$/.test(p)||["/room.webp","/train.webp","/covers.webp"].includes(p))return asset(p);
  if(/^\/cover\/[a-f0-9]{40}$/i.test(p)){
    const r=await fetch("https://i.scdn.co/image/"+p.slice(7),{redirect:"error"});
    if(!r.ok||!r.headers.get("Content-Type")?.startsWith("image/"))fail(404,"Capa indisponível.");
    return new Response(r.body,{headers:{"Content-Type":r.headers.get("Content-Type"),"Cache-Control":"private,max-age=3600"}});
  }
  if(!kv||!client_id)fail(500,"Configure MUSIC e SPOTIFY_CLIENT_ID.");
  const cookie=k=>(req.headers.get("Cookie")||"").split(/;\s*/).find(x=>x.startsWith(k+"="))?.slice(k.length+1);
  const put=(k,v,ttl)=>kv.put(k,JSON.stringify(v),ttl?{expirationTtl:ttl}:{});
  const get=k=>kv.get(k,"json");
  async function exchange(fields){
    const r=await fetch(AUTH+"/api/token",{method:"POST",body:new URLSearchParams({client_id,...fields})});
    if(!r.ok)fail(401,"Reconecte o Spotify em /login?force=1");
    const t=await r.json();
    return {...t,expires_at:Date.now()+1000*t.expires_in};
  }
  const spotify=(t,path="",method="GET")=>fetch("https://api.spotify.com/v1/me"+path,{method,headers:{Authorization:"Bearer "+t.access_token}});
  if(p==="/login"){
    const state=random(),verifier=random();
    const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier));
    await put("oauth:"+state,{verifier},600);
    const params=new URLSearchParams({
      client_id,redirect_uri,state,response_type:"code",
      scope:"user-read-currently-playing user-read-playback-state user-read-private user-modify-playback-state user-library-modify",
      code_challenge:encode(hash),code_challenge_method:"S256"
    });
    return redirect(AUTH+"/authorize?"+params,"spotify_state="+state+"; Max-Age=600");
  }
  if(p==="/callback"){
    const state=q.get("state"),code=q.get("code");
    if(!code||!state||cookie("spotify_state")!==state)fail(400,"Autorização inválida.");
    const a=await get("oauth:"+state);
    if(!a?.verifier)fail(400,"Login expirado.");
    await kv.delete("oauth:"+state);
    const t=await exchange({grant_type:"authorization_code",code,redirect_uri,code_verifier:a.verifier});
    const r=await spotify(t);
    if(!r.ok)fail(502,"Perfil indisponível.");
    const user=await r.json();
    if(!user.id)fail(502,"Perfil inválido.");
    const link="spotify:user-link:"+user.id;
    let id=await kv.get(link);
    if(!id){id=random();await kv.put(link,id)}
    const sid=random();
    await put("spotify:tokens:"+id,t);
    await put("spotify:session:"+sid,{accountId:id},2592000);
    return redirect(origin+"/dashboard","spotify_session="+sid+"; Max-Age=2592000");
  }
  const pub=p.match(/^\/(overlay|chat)\/([\w-]{20,100})$/);
  const api=p.match(/^\/api\/overlay\/([\w-]{20,100})\/(now|settings)$/);
  const sid=cookie("spotify_session");
  const session=!pub&&!api&&sid?await get("spotify:session:"+sid):null;
  const id=pub?.[2]||api?.[1]||session?.accountId;
  const key="spotify:tokens:"+id;
  let t=id?await get(key):null;
  if(p==="/logout"){
    if(id)await kv.delete(key);
    if(sid)await kv.delete("spotify:session:"+sid);
    return redirect(origin+"/","spotify_session=; Max-Age=0");
  }
  if(p==="/")return t?redirect(origin+"/dashboard"):asset("/index.html");
  if(p==="/dashboard")return asset(t?"/dashboard.html":"/index.html");
  if(!t)fail(401,"Conecte o Spotify.");
  if(pub?.[1]==="overlay")return asset("/obs.html");
  if(p==="/overlay")return redirect(origin+"/overlay/"+id);
  if(p==="/api/settings"||api?.[2]==="settings"){
    const k="presets22:"+id;
    let book=await get(k);
    if(!book){
      const old=await get("overlay_settings:"+id);
      const items=[
        ["chat","Just Chatting","liquid","playing",15],
        ["fps","FPS competitivo","island","change",5],
        ["night","Live noturna","neon","always",30],
        ["break","Pausa","vertical","always",10]
      ].map(([id,name,playerStyle,mode,seconds])=>({id,name,settings:{playerStyle,mode,seconds,autoColors:true,hidePaused:mode!=="always"}}));
      if(old)items.unshift({id:"original",name:"Meu overlay",settings:old});
      book={active:items[0].id,items,rev:0};
    }
    if(post){
      const {items,active,rev}=body;
      if(rev!==book.rev)fail(409,"Alterações em outra aba. Recarregue antes de salvar.");
      if(!Array.isArray(items)||!items.length||items.length>30)fail(400,"Use de 1 a 30 presets.");
      const ids=new Set();
      const clean=items.map(({id,name,settings})=>{
        if(typeof id!=="string"||!/^[-a-z0-9_]{1,48}$/i.test(id)||ids.has(id))fail(400,"ID inválido.");
        ids.add(id);
        if(typeof name!=="string"||!name.trim()||name.length>40||!settings||!styles.includes(settings.playerStyle))fail(400,"Preset inválido.");
        for(const [key,value] of Object.entries(settings))if(!valid(key,value))fail(400,"Valor inválido para "+key);
        return {id,name:name.trim(),settings};
      });
      if(!ids.has(active))fail(400,"Selecione um preset.");
      book={items:clean,active,rev:crypto.randomUUID()};
      await put(k,book);
    }
    const target=api?q.get("preset")||book.active:book.active;
    const item=book.items.find(x=>x.id===target);
    if(!item)fail(404,"Preset removido.");
    return json({success:true,settings:item.settings,presetId:item.id,...(api?{}:{book,limits})});
  }
  async function refresh(){
    const fresh=await exchange({grant_type:"refresh_token",refresh_token:t.refresh_token});
    t={...t,...fresh,refresh_token:fresh.refresh_token||t.refresh_token};
    await put(key,t);
  }
  const chat=p==="/chat"||pub?.[1]==="chat",profile=p==="/api/profile",control=p==="/api/control";
  let path=profile?"":chat?"/player/currently-playing":"/player",method="GET";
  if(control){
    if(!post)fail(405,"Use POST.");
    const {action,uri,state}=body;
    method="PUT";
    if(action==="like"&&/^spotify:track:[a-zA-Z0-9]{22}$/.test(uri))path="/library?uris="+encodeURIComponent(uri);
    else if(action==="shuffle"&&typeof state==="boolean")path="/player/shuffle?state="+state;
    else if(["play","pause","next","previous"].includes(action)){
      path="/player/"+action;
      if(action==="next"||action==="previous")method="POST";
    }else fail(400,"Comando inválido.");
  }else if(!chat&&!profile&&p!=="/api/now"&&api?.[2]!=="now")fail(404,"Página inexistente.");
  if(Date.now()>=t.expires_at-60000)await refresh();
  let r=await spotify(t,path,method);
  if(r.status===401){await refresh();r=await spotify(t,path,method)}
  if(r.status===429)fail(429,"Aguarde antes de consultar o Spotify.");
  if(!r.ok)fail(502,control?"Verifique o dispositivo ativo, o Premium e as permissões em Minha conta.":"Spotify indisponível.");
  if(control)return json({success:true});
  const d=r.status===204?{}:await r.json();
  if(profile)return json({success:true,display_name:d.display_name||d.id,image:d.images?.[0]?.url,
    overlay_url:origin+"/overlay/"+id,chat_command:"$(urlfetch "+origin+"/chat/"+id+")"});
  const i=d.item;
  const track=i?{name:i.name,uri:i.uri,artists:i.artists?.map(a=>a.name).join(", ")||"",
    album:i.album?.name||"",image:i.album?.images?.[0]?.url,url:i.external_urls?.spotify}:null;
  if(chat)return new Response(!track?"Nenhuma música tocando.":!d.is_playing?"A música está pausada.":
    "Tocando agora: "+track.name+" - "+track.artists+" "+(track.url||""),{headers});
  return json({success:true,is_playing:!!d.is_playing,shuffle:!!d.shuffle_state,
    progress_ms:d.progress_ms||0,duration_ms:i?.duration_ms||0,track});
}
export default {
  async fetch(req,env){
    try{return await route(req,env)}
    catch(e){return json({success:false,error:e.status?e.message:"Erro interno."},e.status||500)}
  }
};
