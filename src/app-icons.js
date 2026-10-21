/* Static application marks. Original character geometry is kept intact. */
(function(root){
 const themes={schedule:{name:'日程',accent:'#358E88',dark:'#236561',pale:'#DDF2EB'},ledger:{name:'账本',accent:'#BE8241',dark:'#80552E',pale:'#F8E9CA'}};
 function svg(id,app,options={}){
  const c=JPersona.characters.find(c=>c.id===id),t=themes[app];
  if(!c||!t)throw new Error('Unknown character or app');
  const art=JPersona.svg(id,'idle',0).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  const bg=options.transparent?'':`<rect width="256" height="256" rx="${options.square?0:52}" fill="${c.light}"/><path d="M0 190Q112 152 256 210${options.square?'V256H0Z':'Q256 256 204 256H52Q0 256 0 204Z'}" fill="${t.pale}"/>`;
  // A consistent lower-right badge: recognizable even at 32px; no tiny text.
  const panel=app==='schedule'?`
   <rect x="143" y="132" width="97" height="91" rx="15" fill="${t.dark}" opacity=".12"/>
   <rect x="140" y="125" width="97" height="91" rx="13" fill="#FFFEFA" stroke="${t.dark}" stroke-width="3"/>
   <path d="M153 125H224Q237 125 237 138V151H140V138Q140 125 153 125" fill="${t.accent}"/>
   <path d="M160 119V132M216 119V132" stroke="${t.dark}" stroke-width="7" stroke-linecap="round"/>
   <path d="M154 164H163M154 179H163M154 194H163" stroke="${t.accent}" stroke-width="5" stroke-linecap="round"/>
   <path d="M175 164H221M175 179H206M175 194H195" stroke="#C4D6D0" stroke-width="5" stroke-linecap="round"/>
   <circle cx="222" cy="203" r="21" fill="${t.accent}" stroke="#FFFEFA" stroke-width="3"/>
   <path d="M211 202L219 210 233 195" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`:`
   <rect x="145" y="127" width="91" height="98" rx="12" fill="${t.dark}" opacity=".12"/>
   <rect x="140" y="121" width="91" height="98" rx="11" fill="${t.dark}"/>
   <rect x="145" y="125" width="84" height="90" rx="8" fill="#FFF6DF"/>
   <path d="M154 207H224M154 211H224" stroke="#D7C29C" stroke-width="2"/>
   <path d="M151 120H222Q233 120 233 131V203H151Q140 203 140 213V131Q140 120 151 120Z" fill="${t.accent}"/>
   <path d="M154 122V201" stroke="${t.dark}" stroke-width="4"/>
   <rect x="166" y="137" width="53" height="44" rx="6" fill="#FFF5DC"/>
   <path d="M180 148L192 160 204 148M192 160V174M180 160H204M180 167H204" fill="none" stroke="${t.dark}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
   <circle cx="222" cy="207" r="20" fill="#F0C56B" stroke="#FFF6DF" stroke-width="3"/>
   <path d="M214 207H230M222 199V215" stroke="${t.dark}" stroke-width="4" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img" aria-label="${id} ${t.name}程序图标">${bg}<g transform="translate(-9 14) scale(.87)">${art}</g>${panel}</svg>`;
 }
 root.JAppIcons={svg,themes,version:'0.3.0'};
})(typeof window!=='undefined'?window:globalThis);
