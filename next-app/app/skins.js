export const themes={
 island:['Dynamic Island','#050507','#22e778','#ffffff','#dcdce1',60],
 liquid:['Liquid Glass','#718ed4','#ffffff','#ffffff','#f2f8ff',60],
 kawaii:['Anime Kawaii','#ffe1ef','#eb3c88','#92124a','#983c60',54],
 kitten:['Kitten','#fff1dd','#f47a25','#592607','#803914',60],
 cassette:['Cassette','#e2d6bf','#279e98','#191818','#292325',14],
 cyberpunk:['Cyberpunk','#0c0b19','#00f5ff','#ffffff','#f7ddff',6],
 aurora:['Aurora','#08183b','#54ffcd','#ffffff','#e7f7ff',34],
 polaroid:['Polaroid','#f7eddd','#332a26','#211b19','#2d2420',6],
 pixel:['Pixel Art','#1c1552','#ffea4e','#fff16a','#ffffff',0],
 smailwolf:['SmailWolf','#101c2b','#00ccff','#f5f9ff','#c3d9f1',14]
}
export const effects={island:'Expansão na troca de faixa',liquid:'Reflexos de vidro',kawaii:'Brilhos e corações',kitten:'Orelhas, olhos e cauda',cassette:'Bobinas giratórias',cyberpunk:'Neon e glitch',aurora:'Luzes em movimento',polaroid:'Revelação da foto',pixel:'Corações pulsantes',smailwolf:'Olhos, orelhas e garras'}
export function dimensions(id,portrait){
 const tape=id==='cassette'
 return {portrait,width:portrait?350:560,height:portrait?(tape?552:486):tape?230:196,coverSize:portrait?216:126,padding:portrait?28:32,gap:portrait?16:25}
}
export function sheet(s){
 const extra={kitten:62,kawaii:40,smailwolf:70}
 return [s.width+40,s.height+40+(extra[s.playerStyle]||0)]
}
