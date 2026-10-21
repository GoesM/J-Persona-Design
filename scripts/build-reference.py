"""Build a self-contained SVG renderer from the attributed reference assets."""
from pathlib import Path
import json,re,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
rows=[
 ('INTJ','建筑师','architect-male','#785D88','#E9E2ED','紫发与胡须 · 棋盘推演'),
 ('ENTJ','指挥官','commander-female','#96637C','#EEE1E9','紫色套装 · 指挥棒'),
 ('INFJ','提倡者','advocate-male','#618865','#E4EEDF','白须 · 绿袍 · 手杖'),
 ('ENFJ','主人公','protagonist-male','#5E8866','#E4EEDF','绿衣 · 胡须 · 长剑'),
 ('ISTJ','物流师','logistician-male','#527F91','#E0ECF0','蓝框眼镜 · 笔与记录本'),
 ('ESTJ','总经理','executive-female','#527F91','#E0ECF0','眼镜 · 商务装 · 直尺'),
 ('ISFJ','守卫者','defender-female','#527F91','#E0ECF0','护士帽 · 护士服 · 环抱双臂'),
 ('ESFJ','执政官','consul-male','#527F91','#E0ECF0','蛋糕 · 雨伞 · 书本')]
art={};characters=[];sources=[]
ET.register_namespace('','http://www.w3.org/2000/svg')
for id,name,slug,color,light,detail in rows:
 raw=(root/'references/16personalities'/f'{id}.svg').read_text(encoding='utf-8')
 assert not re.search(r'<script|\bon\w+=|(?:href|src)=',raw,re.I)
 tree=ET.fromstring(raw); rules={}
 for style in tree.findall('.//{http://www.w3.org/2000/svg}style'):
  for selectors,body in re.findall(r'([^{}]+)\{([^{}]+)\}',style.text or ''):
   for selector in selectors.split(','):
    key=selector.strip().lstrip('.');rules[key]=rules.get(key,'')+body
 for element in tree.iter():
  if 'class' in element.attrib:
   element.set('style',''.join(rules[k] for k in element.attrib.pop('class').split()))
  element.attrib.pop('id',None)
 for child in list(tree):
  if child.tag.endswith('defs') or child.tag.endswith('title'):tree.remove(child)
 tree.set('x','28');tree.set('y','20');tree.set('width','200');tree.set('height','212')
 art[id]=ET.tostring(tree,encoding='unicode')
 url=f'https://www.16personalities.com/static/images/personality-types/avatars/{id.lower()}-{slug}.svg?v=3'
 characters.append(dict(id=id,name=name,role=detail,color=color,light=light,line=detail,detail=detail,source=url))
 sources.append(dict(id=id,url=url,local=f'references/16personalities/{id}.svg',retrieved='2026-10-21',owner='16Personalities / NERIS Analytics Limited'))
prefix='(function(root){\nconst characters='+json.dumps(characters,ensure_ascii=False)+';\nconst art='+json.dumps(art,ensure_ascii=False)+';\n'
runtime=r'''
const states=['idle','sway','focus','celebrate','sleep','move'];
function svg(id,state='idle',frame=0,options={}){
 const c=characters.find(x=>x.id===id);if(!c)throw new Error('Unknown character: '+id);
 if(state==='wave')state='sway';if(state==='walk')state='move';
 if(!states.includes(state))throw new Error('Unknown state: '+state);
 const t=(frame%8)/8*Math.PI*2,s=Math.sin(t);
 let dx=0,dy=s*1.2,angle=0,sy=1;
 if(state==='sway')angle=s*3;
 if(state==='celebrate')dy=-Math.abs(s)*10;
 if(state==='focus'){dy=0;sy=1+Math.sin(t)*.004;}
 if(state==='sleep'){dy=0;sy=1+s*.008;angle=-3;}
 if(state==='move'){dx=s*7;dy=-Math.abs(s)*3;}
 const bg=options.icon?`<rect width="256" height="256" rx="${options.square?0:52}" fill="${c.light}"/>`:'';
 const marks=state==='celebrate'?`<path d="M28 65l4-9 4 9 9 4-9 4-4 9-4-9-9-4z" fill="${c.color}"/>`:state==='sleep'?`<text x="211" y="42" font-family="sans-serif" font-size="18" fill="${c.color}">z</text>`:'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img" aria-label="${id} ${c.name} ${state}">${bg}<g transform="translate(${dx} ${dy}) translate(128 232) rotate(${angle}) scale(1 ${sy}) translate(-128 -232)">${art[id]}</g>${marks}</svg>`;
}
root.JPersona={characters,states,svg,version:'0.2.0',fps:8,frames:8,attribution:'Character artwork: 16Personalities / NERIS Analytics Limited'};
})(typeof window!=='undefined'?window:globalThis);
'''
(root/'src/characters.js').write_text(prefix+runtime,encoding='utf-8')
(root/'references/sources.json').write_text(json.dumps(sources,ensure_ascii=False,indent=2),encoding='utf-8')
print('Built 8 attributed reference characters; CSS converted to isolated inline styles.')
