// Design DNA: vibe + business name decide fonts, colours, hero layout and section order.
const V={
 warm:{bg:'#fbf5ea',ink:'#33221a',line:'#eadcc6',r:'18px',fonts:[['Fraunces','Nunito Sans'],['Young Serif','Karla'],['Lora','Mulish']]},
 modern:{bg:'#fff',ink:'#101828',line:'#e4e7ec',r:'6px',fonts:[['Manrope','Inter'],['Outfit','DM Sans'],['Sora','Figtree']]},
 bold:{bg:'#15121f',ink:'#f7f5ff',line:'#322c47',r:'0px',fonts:[['Bricolage Grotesque','Work Sans'],['Archivo Black','Archivo'],['Unbounded','Rubik']]}};
const hash=s=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
module.exports=(p,pal)=>{const vibe=V[p.vibe]?p.vibe:'warm',v=V[vibe],n=hash(p.name+p.industry)+(+p.look||0),[head,body]=v.fonts[n%3];
 const base=(n>>2)%2?pal.acc2||pal.acc:pal.acc,auto=vibe==='bold'?`color-mix(in srgb,${base} 55%,#fff)`:`color-mix(in srgb,${base} 72%,#222)`;
 return{vibe,...v,head,body,auto,hero:['split','flip','poster'][(n>>3)%3],storyFirst:!!((n>>5)%2)}};
