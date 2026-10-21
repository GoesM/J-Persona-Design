/* No dependencies; compatible with Electron and Android WebView. */
(function(){
class JPerson extends HTMLElement {
 static get observedAttributes(){return ['character','state','paused'];}
 constructor(){super();this.attachShadow({mode:'open'});this.frame=0;this.last=0;this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.tick=this.tick.bind(this);}
 connectedCallback(){this.draw();this.raf=requestAnimationFrame(this.tick);}
 disconnectedCallback(){cancelAnimationFrame(this.raf);}
 attributeChangedCallback(){this.frame=0;if(this.isConnected)this.draw();}
 draw(){const id=this.getAttribute('character')||'INTJ', state=this.getAttribute('state')||'idle';try{this.shadowRoot.innerHTML='<style>:host{display:inline-block;width:200px;aspect-ratio:1}svg{display:block;width:100%;height:100%}</style>'+JPersona.svg(id,state,this.frame);}catch(e){this.shadowRoot.textContent=e.message;}}
 tick(now){if(!document.hidden&&!this.hasAttribute('paused')&&!this.motion.matches&&now-this.last>=1000/JPersona.fps){this.last=now;this.frame=(this.frame+1)%8;this.draw();}this.raf=requestAnimationFrame(this.tick);}
}
if(!customElements.get('j-persona'))customElements.define('j-persona',JPerson);
})();
