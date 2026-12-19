(() => {
"use strict";
const pack = document.querySelector("#stump-dialog, #regionalBackpack");
const illustration = pack?.querySelector(".stump-lid");
const head = pack?.querySelector(".stump-head");
if (!illustration || !head) return;
const styles = [
 {key:"canvas", name:"Worn Canvas", note:"Weathered canvas and brass buckles"},
 {key:"teal", name:"Coastal Teal", note:"Waxed-canvas daypack with tan trim"},
 {key:"plum", name:"Heather Plum", note:"Vintage plum with a curved flap and silver clasp"}
];
const ns = "http://www.w3.org/2000/svg";
const svg = (name, attrs) => {
 const node = document.createElementNS(ns, name);
 for (const [key,val] of Object.entries(attrs)) node.setAttribute(key,val);
 return node;
};
const node = (tag, label, className) => {
 const el = document.createElement(tag);
 if (label) el.textContent = label;
 if (className) el.className = className;
 return el;
};
// Art uses the existing bag's coordinates, so the tipping animation and real
// charm anchors are shared by all styles. The worn canvas stays untouched.
const defs = illustration.querySelector("defs");
const nativeArt = (target, markup) => { target.innerHTML = markup; return target; };
defs.append(nativeArt(svg("g",{}),`
 <linearGradient id="pack-sea-cloth" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8aaca0"/><stop offset=".43" stop-color="#557e76"/><stop offset="1" stop-color="#2e4b4e"/></linearGradient>
 <linearGradient id="pack-sea-lining" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#152b32"/><stop offset=".54" stop-color="#31494a"/><stop offset="1" stop-color="#707b6a"/></linearGradient>
 <linearGradient id="pack-sea-leather" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e1ad76"/><stop offset=".47" stop-color="#b57c4f"/><stop offset="1" stop-color="#714934"/></linearGradient>
 <linearGradient id="pack-sea-metal" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#f8dca2"/><stop offset=".49" stop-color="#a47b43"/><stop offset="1" stop-color="#59432b"/></linearGradient>
 <linearGradient id="pack-plum-cloth" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b383a9"/><stop offset=".46" stop-color="#805476"/><stop offset="1" stop-color="#593a59"/></linearGradient>
 <linearGradient id="pack-plum-leather" x1="0" y1="0" x2=".62" y2="1"><stop stop-color="#a57491"/><stop offset=".5" stop-color="#794d6c"/><stop offset="1" stop-color="#4a3147"/></linearGradient>
 <linearGradient id="pack-plum-metal" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#f2e1df"/><stop offset=".48" stop-color="#ae9baf"/><stop offset="1" stop-color="#644f68"/></linearGradient>
 <linearGradient id="pack-plum-lining" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2b2035"/><stop offset="1" stop-color="#6f4b68"/></linearGradient>
 <pattern id="pack-fine-weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .6h4M.8 0v4" fill="none" opacity=".32" stroke="#f6eee3" stroke-width=".42"/><path d="M0 2.5h4" opacity=".38" stroke="#292a2e" stroke-width=".48"/></pattern>
 <path id="pack-sea-wall" d="M47 92Q48 68 64 65L198 62Q220 66 224 84L244 162Q252 188 240 202Q224 220 176 225L63 226Q32 225 24 207Q14 190 27 153Z"/>
 <path id="pack-plum-wall" d="M52 91Q51 74 72 65Q116 52 162 58Q205 60 217 82L240 167Q249 189 233 205Q204 230 112 229Q39 227 26 210Q14 193 30 151Z"/>
 <path id="pack-sea-lid" d="M57 50Q56 31 69 22Q83 12 173 10Q198 8 209 22Q223 37 221 50Q216 59 203 62Q129 68 72 69Q56 59 57 50Z"/>
 <path id="pack-plum-lid" d="M48 54Q45 29 68 17Q89 4 142 10Q198 8 213 30Q221 42 217 58Q207 79 173 81Q153 72 134 76Q89 93 65 75Q53 67 48 54Z"/>
 `));
function artLayer(key, part, markup){
 return nativeArt(svg("g",{class:"trail-pack-native-art","data-native-pack":key,"aria-hidden":"true","data-pack-part":part}),markup);
}
const body = illustration.querySelector(".stump-tipping");
const flap = body?.querySelector(".stump-lid-flap");
if (body && flap) {
 body.insertBefore(artLayer("teal","body",`
  <g class="trail-pack-soft-strap"><path d="M65 64C50 88 39 119 28 153C10 205 29 227 63 213" fill="none" stroke="#382b23" stroke-width="16"/>
  <path d="M65 64C50 88 39 119 28 153C10 205 29 227 63 213" fill="none" stroke="url(#pack-sea-leather)" stroke-width="10"/>
  <path d="M62 68C48 93 33 138 28 162" fill="none" stroke="#f3c293" opacity=".55" stroke-width="1" stroke-dasharray="2.5 2"/>
  </g>
  <use href="#pack-sea-wall" fill="url(#pack-sea-cloth)" stroke="#1c3437" stroke-width="3"/>
  <use href="#pack-sea-wall" fill="url(#pack-fine-weave)" opacity=".62"/>
  <path d="M51 94Q53 72 71 70L197 65Q216 68 219 85L228 122Q201 144 136 146Q80 144 42 129Z" fill="url(#pack-sea-lining)" stroke="#2f5653" stroke-width="2"/>
  <path d="M55 91Q120 68 207 78M55 97Q122 76 212 84" fill="none" stroke="#a3bbb0" opacity=".37" stroke-width="1.4"/>
  <path d="M69 85Q132 73 202 84L210 119Q145 145 60 126Z" fill="#506865" opacity=".3"/>
  <path d="M43 126Q76 138 102 139Q164 150 226 120L233 130Q185 161 107 153Q69 152 42 137Z" fill="url(#pack-sea-leather)" stroke="#503d2f" stroke-width="1.6"/>
  <path d="M45 132Q75 145 110 147Q169 153 224 128" fill="none" stroke="#fae1a8" opacity=".73" stroke-width="1" stroke-dasharray="3 2"/>
  <path d="M229 139L240 167Q245 185 236 190L213 197L203 161Z" fill="#3e605b" stroke="#274645" stroke-width="2"/>
  <path d="M211 160L236 153M219 192L235 184" stroke="#9db3a0" stroke-width="1.2" opacity=".7" fill="none" stroke-dasharray="2.4 2"/>
  <path d="M77 166Q84 158 98 159L188 157Q202 158 204 170L208 195Q209 205 198 209Q143 219 85 209Q76 205 76 197Z" fill="#42665f" stroke="#294e4b" stroke-width="2"/>
  <path d="M82 169Q89 164 98 164L187 162Q194 161 200 168M82 196Q84 204 91 205Q142 213 198 204" fill="none" stroke="#a3bbad" stroke-width="1.4" opacity=".77" stroke-dasharray="2.4 2"/>
  <path d="M88 171Q142 169 195 167" stroke="#192e31" stroke-width="4.3" stroke-linecap="round"/>
  <path d="M91 170Q141 168 194 166" stroke="#e1c38d" stroke-width="1.45" fill="none" stroke-dasharray="1.6 1.1"/>
  <path d="M139 168l6 4l-2 9l-5-.3l-.5-9Z" fill="url(#pack-sea-metal)" stroke="#41372b" stroke-width="1.2"/>
  <path d="M47 140l14 1l2 8l-13 4Z M214 142l9 1l3 8l-10 4Z" fill="url(#pack-sea-leather)" stroke="#493a2e" stroke-width="1.1"/>
  <path d="M53 143l4 6 M217 146l4 3" stroke="#f3d093" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M28 199Q35 220 64 222L170 221Q219 214 238 201L238 197Q191 215 167 214L68 213Q42 215 29 194Z" fill="url(#pack-sea-leather)" stroke="#4e392d" stroke-width="1.2"/>
 `),flap);
 flap.append(artLayer("teal","flap",`
  <path d="M106 19q-3-18 12-18h27q13 0 11 15" fill="none" stroke="#503829" stroke-width="8"/>
  <path d="M106 17q-2-14 12-14h26q11 0 11 11" fill="none" stroke="#bb885d" stroke-width="4"/>
  <use href="#pack-sea-lid" fill="url(#pack-sea-cloth)" stroke="#355753" stroke-width="2"/>
  <use href="#pack-sea-lid" fill="url(#pack-fine-weave)" opacity=".55"/>
  <path d="M61 52Q69 59 75 61Q123 63 204 55L218 49L217 55Q210 61 203 62Q129 68 72 69Q64 64 60 58Z" fill="url(#pack-sea-leather)"/>
  <path d="M69 51Q93 55 128 53L202 47" fill="none" stroke="#c2d4c1" opacity=".55" stroke-width=".9" stroke-dasharray="3 2"/>
  <path d="M108 38q10-9 30-11q12 1 20 7l-3 12q-20 10-42 4Z" fill="url(#pack-sea-leather)" stroke="#614430" stroke-width="1"/>
  <path d="M115 44q9-9 18-6q10 4 18-1M118 46q7-4 14-3q9 3 17-2" fill="none" stroke="#faddac" stroke-width="1.25"/>
  <path d="M172 40l16-3l5 21l-4 9l-12-2Z" fill="url(#pack-sea-leather)" stroke="#5a392b" stroke-width="1.4"/>
  <path d="M176 47l13-2l2 12l-12 3Z" fill="none" stroke="url(#pack-sea-metal)" stroke-width="4"/><path d="m183 47 2 9" stroke="#f5d697" stroke-width="1.4"/>
 `));
 body.insertBefore(artLayer("plum","body",`
  <g class="trail-pack-soft-strap"><path d="M62 69C39 104 25 144 23 173Q14 222 59 212" fill="none" stroke="#392b3a" stroke-width="15"/>
  <path d="M62 69C39 104 25 144 23 173Q14 222 59 212" fill="none" stroke="url(#pack-plum-leather)" stroke-width="9"/>
  </g>
  <use href="#pack-plum-wall" fill="url(#pack-plum-cloth)" stroke="#422c42" stroke-width="3"/>
  <use href="#pack-plum-wall" fill="url(#pack-fine-weave)" opacity=".61"/>
  <path d="M52 93Q55 76 74 69Q116 57 164 61Q203 65 214 83L226 112Q205 136 160 145Q85 154 42 127Z" fill="url(#pack-plum-lining)" stroke="#5a3e57" stroke-width="2"/>
  <path d="M65 89Q132 69 206 83M64 94Q124 75 210 89" fill="none" stroke="#c5a1bd" opacity=".32" stroke-width="1.5"/>
  <path d="M42 125Q90 150 158 142Q197 137 226 113L231 122Q197 153 152 154Q85 162 39 135Z" fill="url(#pack-plum-leather)" stroke="#4b354c" stroke-width="1.5"/>
  <path d="M45 132Q89 155 151 149Q198 145 227 120" fill="none" stroke="#dfbdcf" stroke-width="1.3" opacity=".64" stroke-dasharray="2.8 2.2"/>
  <path d="M215 150Q225 145 234 150L241 175Q236 193 209 194L202 173Z" fill="#61435e" stroke="#493047" stroke-width="2"/>
  <path d="M216 158L235 155" stroke="#c89db3" opacity=".6" stroke-width="1" stroke-dasharray="2 2"/>
  <path d="M80 172Q109 156 154 159Q180 158 201 169L205 195Q202 212 176 217Q110 231 84 206Z" fill="url(#pack-plum-leather)" stroke="#533750" stroke-width="2"/>
  <path d="M83 173Q124 159 155 163Q184 162 198 172Q188 191 152 193Q110 198 83 173Z" fill="url(#pack-plum-cloth)" stroke="#55384f" stroke-width="1.8"/>
  <path d="M87 174Q115 193 151 189Q178 187 194 173" fill="none" stroke="#e6c3d3" stroke-width="1.15" opacity=".73" stroke-dasharray="2.5 2.2"/>
  <path d="M133 171q7-5 15-1l3 17q-8 7-15 1Z" fill="url(#pack-plum-leather)" stroke="#4a3043" stroke-width="1.4"/>
  <ellipse cx="141" cy="177" rx="4.5" ry="4.3" fill="url(#pack-plum-metal)" stroke="#655264" stroke-width="1.4"/>
  <path d="M48 140l11 2l2 10l-11 3Z M211 141l11 3l2 9l-11 3Z" fill="url(#pack-plum-leather)" stroke="#563750" stroke-width="1.2"/>
  <path d="M53 144l2 5M216 146l3 3" stroke="#ead2da" stroke-width="1.25" stroke-linecap="round"/>
 `),flap);
 flap.append(artLayer("plum","flap",`
  <path d="M104 17q2-16 16-15h25q12 1 13 13" fill="none" stroke="#4e344d" stroke-width="8"/>
  <path d="M105 16q2-13 14-13h26q9 1 11 10" fill="none" stroke="#a47993" stroke-width="4"/>
  <use href="#pack-plum-lid" fill="url(#pack-plum-cloth)" stroke="#52374f" stroke-width="2.2"/>
  <use href="#pack-plum-lid" fill="url(#pack-fine-weave)" opacity=".58"/>
  <path d="M52 57Q69 88 109 76Q131 66 148 72Q192 85 215 55" fill="none" stroke="#52354e" stroke-width="5"/>
  <path d="M53 54Q68 82 109 72Q131 62 148 69Q188 83 211 54" fill="none" stroke="#e5bfd1" opacity=".68" stroke-width="1.05" stroke-dasharray="2.8 2.6"/>
  <path d="M126 23q7 1 13 5q-3 9-12 12q-6-7-1-17Z" fill="#a47994" stroke="#654660" stroke-width="1.4"/>
  <path d="M129 36l6-8m-7 2l7 2" stroke="#ecd0dd" opacity=".83" stroke-width=".98" stroke-linecap="round"/>
  <path d="M176 39q10-3 17 2l8 20q-6 13-14 8Z" fill="url(#pack-plum-leather)" stroke="#583951" stroke-width="1.5"/>
  <path d="M182 46q7-4 12 1l3 9q-5 5-11 3Z" fill="none" stroke="url(#pack-plum-metal)" stroke-width="3.5"/><path d="m188 48 3 8" stroke="#d9c6d4" stroke-width="1.45"/>
 `));
}
function packThumbnail(style, sizeClass=""){
 const n=svg("svg",{class:"trail-pack-thumbnail "+sizeClass,viewBox:"0 0 36 36","aria-hidden":"true",focusable:"false"});
 const palette = {
  canvas:["#b49665","#7d6546","#4c3b30","#d5aa6c"],
  teal:["#81aa9a","#557e76","#b57c4f","#f0d19b"],
  plum:["#b584a6","#805476","#5e3b57","#d9c5d4"]
 }[style];
 const [light,cloth,trim,metal]=palette;
 const sep = style==="teal";
 nativeArt(n,`
  <path d="M10 13Q7 17 5 25Q4 32 11 31M25 12Q28 20 29 27Q31 32 25 31" fill="none" stroke="${trim}" stroke-width="3.3"/>
  <path d="M13 10V7Q13 4 16 4H20Q23 4 23 7V10" fill="none" stroke="${trim}" stroke-width="2.5"/>
  <path d="${sep?"M9 13Q10 9 13 9H24Q27 9 28 14L30 27Q31 31 27 32H9Q5 31 6 27Z":"M10 13Q12 9 18 9Q25 9 27 14L30 27Q31 32 25 33H11Q5 32 6 27Z"}" fill="${cloth}" stroke="#231f24" stroke-width="1.3"/>
  <path d="${sep?"M10 13Q10 9 13 9H24Q26 9 28 13L27 17H10Z":"M10 13Q12 9 18 9Q25 9 27 14L26 17Q23 21 18 18Q13 21 10 17Z"}" fill="${light}" stroke="${trim}" stroke-width="1.2"/>
  <path d="${sep?"M11 23Q11 21 13 21H24Q26 22 26 24V29H11Z":"M11 22Q18 20 25 22L26 27Q24 31 18 31Q13 31 11 28Z"}" fill="${light}" stroke="${trim}" stroke-width="1.2"/>
  <path d="${sep?"M12 23H25":"M12 24Q18 27 25 24"}" fill="none" stroke="${trim}" stroke-width="1.05"/>
  <path d="${sep?"M24 14v6m-5 3v2":style==="canvas"?"M14 15v6m9-6v6m-4 4v3":"M22 15v6m-4 4v3"}" stroke="${metal}" stroke-width="1.9" stroke-linecap="round"/>
  <path d="M9 29Q9 31 13 31H24" fill="none" stroke="${trim}" stroke-width=".85" opacity=".65"/>
 `);
 return n;
}
const profileKey = () => {
 let explorer = "";
 try{
  const state = JSON.parse(localStorage.getItem("dolphintouch-little-wonders-expedition") || "{}");
  explorer = typeof state?.player === "string" ? state.player.trim().replace(/\s+/g, " ").slice(0,40).toLowerCase() : "";
 }catch{}
 return "dolphintouch-trail-pack-style-v1:"+encodeURIComponent(explorer);
};
const fallback = new Map();
const styleFor = () => {
 const key = profileKey();
 let value = fallback.get(key);
 if (!value) try {value = localStorage.getItem(key)} catch{}
 return styles.find(s=>s.key===value) ?? styles[0];
};
const menu = node("div",null,"trail-pack-style-menu");
const group = node("div",null,"trail-pack-style-options");
group.setAttribute("role","group");
group.setAttribute("aria-label","Backpack styles");
const toggle = node("button","Change style","trail-pack-style-toggle");
toggle.type = "button";
toggle.setAttribute("aria-controls","trail-pack-style-menu");
const heading = node("p",null,"trail-pack-style-heading");
heading.append(node("strong","Choose your trail backpack"),node("span","Your gear and clipped charms stay put."));
menu.id = "trail-pack-style-menu";
menu.append(heading,group);
const summary = node("span",null,"trail-pack-style-current");
summary.setAttribute("aria-live","polite");
const bar = node("div",null,"trail-pack-style-bar");
bar.append(toggle,summary);
head.after(bar);
bar.after(menu);
let expanded = false;
function setOpen(open) {
 expanded=open;menu.hidden=!open;
 toggle.setAttribute("aria-expanded",String(open));
}
const choices = new Map();
for (const style of styles) {
 const choice = node("button",null,"trail-pack-style-choice");
 choice.type = "button";
 const thumb=packThumbnail(style.key,"trail-pack-style-preview");
 const title = node("strong",style.name);
 const note = node("small",style.note);
 const copy = node("span");
 copy.append(title,note);
 choice.append(thumb,copy);
 choice.addEventListener("click",()=>{
  const key=profileKey();
  fallback.set(key,style.key);
  try{localStorage.setItem(key,style.key)}catch{}
  sync();
 });
 choices.set(style.key,choice);
 group.append(choice);
}
function sync(){
 const picked=styleFor();
 pack.dataset.packStyle=picked.key;
 summary.textContent=picked.name;
 for (const control of [toggle]) {
  if (!control || control.dataset.thumbnail===picked.key) continue;
  control.querySelector(".trail-pack-button-art")?.remove();
  control.prepend(packThumbnail(picked.key,"trail-pack-button-art"));
  control.dataset.thumbnail=picked.key;
 }
 for (const [key,choice] of choices) choice.setAttribute("aria-pressed",String(picked.key===key));
}
toggle.addEventListener("click",()=>{sync();setOpen(!expanded);});
new MutationObserver(()=>{
 if(pack.open) sync();
 else setOpen(false);
}).observe(pack,{attributes:true,attributeFilter:["open"]});
window.addEventListener("storage",event=>{ if(event.key===profileKey() || event.key==="dolphintouch-little-wonders-expedition") sync(); });
window.addEventListener("pageshow",sync);
setOpen(false);
sync();
})();
