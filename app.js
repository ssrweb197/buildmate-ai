const tools=[
["RCC Material","rcc","Concrete volume + cement/sand/aggregate for nominal M5–M20 mixes."],
["Brick Work","brick","Bricks, mortar, cement and sand."],["Plastering","plaster","Mortar quantity from area, thickness and ratio."],
["Construction Cost","cost","House construction cost by area and rate."],["PCC Material","pcc","PCC cement, sand and aggregate."],
["Footing Material","footing","Isolated footing concrete estimate."],["Column Material","column","RCC column concrete estimate."],
["Beam Material","beam","RCC beam concrete estimate."],["Slab Material","slab","RCC slab concrete estimate."],
["Flooring","flooring","Tiles, adhesive and grout."],["Paint","paint","Paint, primer and putty planning quantity."],
["Block Work","block","Blocks and mortar estimate."],["Excavation","excavation","Excavation and loose-soil volume."],
["Steel Weight","steel","Rebar weight using d²/162."],["Concrete Volume","concrete","Wet and dry concrete volume."],
["Area & Volume","area","Quick area and volume."],["Staircase","stair","Riser, tread, steps and run."],
["Slope & Gradient","slope","Slope %, ratio and angle."],["Unit Weight","unit","Weight from density and volume."],
["Mortar","mortar","Cement and sand for mortar."],["BOQ Estimator","boq","Quick quantity × rate cost summary."]
];
const cards=document.getElementById("cards");
const toolGroups={rcc:"concrete",pcc:"concrete",footing:"concrete",column:"concrete",beam:"concrete",slab:"concrete",steel:"concrete",brick:"masonry",plaster:"masonry",flooring:"masonry",paint:"masonry",block:"masonry",mortar:"masonry",concrete:"measure",area:"measure",stair:"measure",slope:"measure",unit:"measure",excavation:"measure",cost:"estimate",boq:"estimate"};
function renderToolCards(){
 const query=document.getElementById("tool-search").value.trim().toLowerCase();
 const active=document.querySelector(".tool-filters button.active").dataset.filter;
 const filtered=tools.filter(t=>(active==="all"||toolGroups[t[1]]===active)&&(!query||t.join(" ").toLowerCase().includes(query)));
 const toolIcons={rcc:"🧱",brick:"🧱",plaster:"🪣",cost:"🏠",pcc:"🏗️",footing:"🧰",column:"🏢",beam:"📐",slab:"🏗️",flooring:"🪵",paint:"🎨",block:"🧱",excavation:"🚜",steel:"🔩",concrete:"🧪",area:"📏",stair:"🪜",slope:"📐",unit:"⚖️",mortar:"🪣",boq:"📋"};
 cards.innerHTML=filtered.map(t=>'<article class="card bm-tool-card"><div class="bm-tool-top"><span class="bm-tool-icon">'+(toolIcons[t[1]]||"🛠️")+'</span><span class="bm-tool-tag">'+({concrete:"Concrete",masonry:"Masonry",measure:"Measurement",estimate:"Estimation"}[toolGroups[t[1]]])+'</span></div><h3>'+t[0]+'</h3><p>'+t[2]+'</p><div class="bm-tool-actions"><button class="bm-calculate-btn" onclick="openCalc(\\''+t[1]+'\\')">Calculate <span>→</span></button><a class="bm-guide-link" href="calculators/'+t[1]+'.html">Guide & details <span>↗</span></a></div></article>').join("");
 document.getElementById("tool-count").textContent=filtered.length+" of "+tools.length+" calculators shown";
 if(!filtered.length) cards.innerHTML='<div class="tool-empty">No matching calculator. Try another keyword or choose All tools.</div>';
}
renderToolCards();
document.getElementById("tool-search").addEventListener("input",renderToolCards);
document.querySelectorAll(".tool-filters button").forEach(button=>button.addEventListener("click",()=>{document.querySelector(".tool-filters button.active").classList.remove("active");button.classList.add("active");renderToolCards();}));

const rates=[
["OPC 53 Grade Cement","₹395–420","per 50 kg bag"],["PPC Cement","₹355–380","per 50 kg bag"],
["TMT 8mm Fe500D","₹60–66","per kg"],["TMT 12mm Fe500D","₹58–64","per kg"],
["TMT 16mm Fe500D","₹57–63","per kg"],["River Sand","₹1,500–2,000","per tonne"],
["M-Sand","₹1,100–1,400","per tonne"],["20mm Aggregate","₹909–1,473","per tonne"],
["Red Clay Brick","₹9–12","per piece"],["Fly Ash Brick","₹5–7","per piece"],["AAC Block 600×200×200","₹59–95","per piece"]
];
document.getElementById("ratesBox").innerHTML=`<div class="rates">${rates.map(r=>`<div class="rate"><div><b>${r[0]}</b><small>Hyderabad</small></div><strong>${r[1]}<small>${r[2]}</small></strong></div>`).join("")}</div>`;

const modal=document.getElementById("modal"),calc=document.getElementById("calc");
let activeTool="";
function f(id,label,unit=""){return `<div class="field"><label>${label}${unit?" ("+unit+")":""}</label><input id="${id}" type="number" min="0" step="any"></div>`}
function n(id){const el=document.getElementById(id);return el&&el.value.trim()!==""?Number(el.value):0}
function show(x){const out=document.getElementById("out");out.innerHTML=`<div class="result">${x}<button class="add-boq-btn" onclick="addCurrentResultToBoq()">＋ Add this result to BOQ</button></div>`;}
function positive(...ids){const values=ids.map(n);if(values.some(v=>!Number.isFinite(v)||v<=0)){show("Please enter a valid number greater than zero in every required field.");return null}return values}
function openCalc(type){
activeTool=type;
let h="";
if(type==="rcc")h=`<h2>RCC Material Estimator</h2>${f("l","Length","m")}${f("w","Width","m")}${f("d","Depth","m")}<div class="field"><label>Grade</label><select id="mix"><option value="1,5,10">M5 — 1:5:10</option><option value="1,4,8">M7.5 — 1:4:8</option><option value="1,3,6">M10 — 1:3:6</option><option value="1,2,4">M15 — 1:2:4</option><option value="1,1.5,3">M20 — 1:1.5:3</option><option value="design">M25–M40 — Design mix</option></select></div><button class="calc-btn" onclick="rcc()">Calculate</button><div id="out"></div>`;
if(type==="brick")h=`<h2>Brick Work</h2>${f("l","Wall length","m")}${f("w","Wall height","m")}${f("d","Wall thickness","m")}<div class="field"><label>Mortar ratio</label><select id="ratio"><option>4</option><option selected>5</option><option>6</option></select></div><button class="calc-btn" onclick="brick()">Calculate</button><div id="out"></div>`;
if(type==="plaster")h=`<h2>Plastering</h2>${f("a","Area","m²")}${f("t","Thickness","mm")}<div class="field"><label>Ratio</label><select id="ratio"><option>4</option><option selected>5</option><option>6</option></select></div><button class="calc-btn" onclick="plaster()">Calculate</button><div id="out"></div>`;
if(type==="cost")h=`<h2>Construction Cost</h2>${f("a","Built-up area","sq ft")}${f("r","Rate per sq ft","₹")}<button class="calc-btn" onclick="cost()">Estimate</button><div id="out"></div>`;
if(["pcc","footing","column","beam","slab"].includes(type))h=`<h2>${type.toUpperCase()} Material</h2>${f("l","Length","m")}${f("w","Width","m")}${f("d","Depth","m")}<div class="field"><label>Mix</label><select id="mix"><option value="1,2,4">M15 — 1:2:4</option><option value="1,1.5,3" selected>M20 — 1:1.5:3</option><option value="design">M25+ — design mix</option></select></div><button class="calc-btn" onclick="simpleConcrete()">Calculate</button><div id="out"></div>`;
if(type==="flooring")h=`<h2>Flooring</h2>${f("a","Floor area","m²")}${f("s","Tile side","m")}<button class="calc-btn" onclick="flooring()">Calculate</button><div id="out"></div>`;
if(type==="paint")h=`<h2>Paint</h2>${f("a","Paintable area","m²")}${f("c","Coverage per litre","m²/L")}<button class="calc-btn" onclick="paint()">Calculate</button><div id="out"></div>`;
if(type==="block")h=`<h2>Block Work</h2>${f("l","Wall length","m")}${f("w","Wall height","m")}${f("d","Wall thickness","m")}${f("bl","Block length","m")}${f("bh","Block height","m")}<button class="calc-btn" onclick="block()">Calculate</button><div id="out"></div>`;
if(type==="excavation")h=`<h2>Excavation</h2>${f("l","Length","m")}${f("w","Width","m")}${f("d","Depth","m")}<button class="calc-btn" onclick="excavation()">Calculate</button><div id="out"></div>`;
if(type==="steel")h=`<h2>Steel Weight</h2>${f("d","Bar diameter","mm")}${f("l","Total length","m")}<button class="calc-btn" onclick="steel()">Calculate</button><div id="out"></div>`;
if(type==="concrete")h=`<h2>Concrete Volume</h2>${f("l","Length","m")}${f("w","Width","m")}${f("d","Depth","m")}<button class="calc-btn" onclick="concrete()">Calculate</button><div id="out"></div>`;
if(type==="area")h=`<h2>Area & Volume</h2>${f("l","Length","m")}${f("w","Width","m")}${f("d","Height/Depth","m")}<button class="calc-btn" onclick="area()">Calculate</button><div id="out"></div>`;
if(type==="stair")h=`<h2>Staircase</h2>${f("r","Floor-to-floor rise","m")}${f("rr","Preferred riser","mm")}${f("t","Tread","mm")}<button class="calc-btn" onclick="stair()">Calculate</button><div id="out"></div>`;
if(type==="slope")h=`<h2>Slope & Gradient</h2>${f("r","Rise","m")}${f("run","Run","m")}<button class="calc-btn" onclick="slope()">Calculate</button><div id="out"></div>`;
if(type==="unit")h=`<h2>Unit Weight</h2>${f("d","Density","kg/m³")}${f("v","Volume","m³")}<button class="calc-btn" onclick="unit()">Calculate</button><div id="out"></div>`;
if(type==="mortar")h=`<h2>Mortar</h2>${f("a","Area","m²")}${f("t","Thickness","mm")}<div class="field"><label>Ratio</label><select id="ratio"><option>4</option><option selected>5</option><option>6</option></select></div><button class="calc-btn" onclick="mortar()">Calculate</button><div id="out"></div>`;
if(type==="boq")h=`<h2>BOQ Estimator</h2>${f("q","Quantity")}${f("r","Rate","₹")}<button class="calc-btn" onclick="boq()">Calculate Amount</button><div id="out"></div>`;
calc.innerHTML=h;modal.classList.add("show")}
function closeCalc(){modal.classList.remove("show")}
function rcc(){const q=positive("l","w","d");if(!q)return;let v=q[0]*q[1]*q[2],m=document.getElementById("mix").value;if(m==="design"){show(`Wet concrete: <b>${v.toFixed(3)} m³</b><hr>M25–M40 require an approved design mix. Use project-specific quantities.`);return}let p=m.split(",").map(Number),dry=v*1.54,sum=p.reduce((a,b)=>a+b,0),c=dry*p[0]/sum,s=dry*p[1]/sum,a=dry*p[2]/sum;show(`Wet concrete: <b>${v.toFixed(3)} m³</b><br>Cement: <b>${(c/.0347).toFixed(1)} bags</b><br>Sand: <b>${s.toFixed(3)} m³</b><br>Aggregate: <b>${a.toFixed(3)} m³</b><br><small>Indicative nominal-mix estimate only; not a substitute for an approved mix design or structural specification.</small>`)}
function brick(){let l=n("l"),h=n("w"),t=n("d"),wall=l*h*t,r=Number(document.getElementById("ratio").value);if(l<=0||h<=0||t<=0){show("Please enter positive wall length, height and thickness values.");return}/* Approximate traditional brick: 230×110×75 mm; nominal module with mortar joints: 240×120×85 mm. */const moduleVolume=.24*.12*.085,brickVolume=.23*.11*.075,baseBricks=wall/moduleVolume,br=Math.ceil(baseBricks*1.05),wet=Math.max(0,wall-baseBricks*brickVolume),dry=wet*1.33,c=dry/(r+1),s=dry*r/(r+1);show(`Wall volume: <b>${wall.toFixed(3)} m³</b><br>Bricks (includes 5% wastage): <b>${br.toLocaleString("en-IN")}</b><br>Estimated wet mortar: <b>${wet.toFixed(3)} m³</b><br>Cement: <b>${(c/.0347).toFixed(1)} bags</b><br>Sand: <b>${s.toFixed(3)} m³</b><br><small>Planning estimate using assumed traditional brick and mortar-joint sizes. Actual quantities vary by brick size, joint thickness and workmanship; verify before purchase.</small>`)}
function plaster(){const q=positive("a","t");if(!q)return;let wet=q[0]*q[1]/1000,dry=wet*1.33,r=Number(document.getElementById("ratio").value),c=dry/(r+1),s=dry-c;show(`Wet mortar: <b>${wet.toFixed(3)} m³</b><br>Cement: <b>${(c/.0347).toFixed(1)} bags</b><br>Sand: <b>${s.toFixed(3)} m³</b><br><small>Planning estimate; actual consumption depends on surface, mix and wastage.</small>`)}
function cost(){const q=positive("a","r");if(!q)return;let a=q[0],r=q[1];show(`Estimated construction cost: <b>₹${(a*r).toLocaleString("en-IN")}</b><br>Area: ${a.toLocaleString("en-IN")} sq ft × ₹${r.toLocaleString("en-IN")}/sq ft<br><small>Indicative estimate only; rates, specifications, labour, taxes and site conditions vary.</small>`)}
function simpleConcrete(){const q=positive("l","w","d");if(!q)return;let v=q[0]*q[1]*q[2],m=document.getElementById("mix").value;if(m==="design"){show(`Concrete volume: <b>${v.toFixed(3)} m³</b><br>M25+ requires approved design-mix quantities.`);return}let p=m.split(",").map(Number),dry=v*1.54,sum=p.reduce((a,b)=>a+b,0);show(`Concrete: <b>${v.toFixed(3)} m³</b><br>Cement: <b>${(dry*p[0]/sum/.0347).toFixed(1)} bags</b><br>Sand: <b>${(dry*p[1]/sum).toFixed(3)} m³</b><br>Aggregate: <b>${(dry*p[2]/sum).toFixed(3)} m³</b><br><small>Indicative nominal-mix estimate only; use approved design-mix quantities where required.</small>`)}
function flooring(){const q=positive("a","s");if(!q)return;let a=q[0],s=q[1];show(`Tiles: <b>${Math.ceil(a/(s*s)*1.05).toLocaleString("en-IN")} nos</b> (includes 5% allowance)<br>Adhesive planning quantity: <b>${(a*4).toFixed(1)} kg</b><br>Grout planning quantity: <b>${(a*.3).toFixed(1)} kg</b><br><small>Adhesive and grout rates are rough allowances; check product coverage and tile-joint specifications.</small>`)}
function paint(){const q=positive("a","c");if(!q)return;let a=q[0],c=q[1];show(`Paint: <b>${(a/c*2*1.05).toFixed(1)} litres</b> for 2 coats<br>Primer planning: <b>${(a/10*1.1).toFixed(1)} litres</b><br><small>Uses entered paint coverage and assumed primer coverage of 10 m²/L; follow the product label.</small>`)}
function block(){const q=positive("l","w","d","bl","bh");if(!q)return;const [l,h,t,bl,bh]=q,area=l*h,face=bl*bh,baseBlocks=area/face,blocks=Math.ceil(baseBlocks*1.05),wall=area*t,blockVolume=face*t,wet=Math.max(0,wall-baseBlocks*blockVolume),dry=wet*1.33,r=5,c=dry/(r+1),s=dry*r/(r+1);show(`Blocks: <b>${blocks.toLocaleString("en-IN")}</b> (includes 5% allowance)<br>Wall volume: <b>${wall.toFixed(3)} m³</b><br>Estimated wet mortar: <b>${wet.toFixed(3)} m³</b><br>Cement (assumed 1:5): <b>${(c/.0347).toFixed(1)} bags</b><br>Sand (assumed 1:5): <b>${s.toFixed(3)} m³</b><br><small>Assumes block depth equals wall thickness and uses face dimensions only; adjust for actual blocks, joints and openings.</small>`)}
function excavation(){const q=positive("l","w","d");if(!q)return;let v=q[0]*q[1]*q[2];show(`Excavation: <b>${v.toFixed(3)} m³</b><br>Loose soil at assumed 20% swell: <b>${(v*1.2).toFixed(3)} m³</b><br><small>Actual bulking/swell depends on soil type and moisture.</small>`)}
function steel(){const q=positive("d","l");if(!q)return;let kg=q[0]*q[0]/162*q[1];show(`Approximate steel weight: <b>${kg.toFixed(2)} kg</b> (${(kg/1000).toFixed(3)} tonnes)<br><small>Uses the common nominal formula d²/162 kg per metre; actual weight varies by standard and tolerance.</small>`)}
function concrete(){const q=positive("l","w","d");if(!q)return;let v=q[0]*q[1]*q[2];show(`Wet concrete: <b>${v.toFixed(3)} m³</b><br>Approx. dry-material allowance (factor 1.54): <b>${(v*1.54).toFixed(3)} m³</b><br><small>Dry volume is an estimating allowance, not the final mix design.</small>`)}
function area(){const q=positive("l","w","d");if(!q)return;let a=q[0]*q[1];show(`Area: <b>${a.toFixed(3)} m²</b><br>Volume: <b>${(a*q[2]).toFixed(3)} m³</b>`)}
function stair(){const q=positive("r","rr","t");if(!q)return;let r=q[0],rr=q[1],t=q[2],steps=Math.ceil(r*1000/rr),ar=r*1000/steps,run=(steps-1)*t,p=Math.atan(ar/t)*180/Math.PI;show(`Risers: <b>${steps}</b><br>Actual riser: <b>${ar.toFixed(1)} mm</b><br>Total run: <b>${(run/1000).toFixed(2)} m</b><br>Pitch: <b>${p.toFixed(1)}°</b><br><small>Preliminary geometry only; verify headroom, landing, code requirements and structural design.</small>`)}
function slope(){const q=positive("r","run");if(!q)return;let r=q[0],run=q[1],pct=r/run*100,ang=Math.atan(r/run)*180/Math.PI;show(`Slope: <b>${pct.toFixed(2)}%</b><br>Angle: <b>${ang.toFixed(2)}°</b><br>Gradient: <b>1:${(run/r).toFixed(2)}</b>`)}
function unit(){const q=positive("d","v");if(!q)return;let kg=q[0]*q[1];show(`Approximate weight: <b>${kg.toFixed(2)} kg</b> (${(kg/1000).toFixed(3)} tonnes)`)}
function mortar(){const q=positive("a","t");if(!q)return;let wet=q[0]*q[1]/1000,dry=wet*1.33,r=Number(document.getElementById("ratio").value),c=dry/(r+1),s=dry-c;show(`Wet mortar: <b>${wet.toFixed(3)} m³</b><br>Cement: <b>${(c/.0347).toFixed(1)} bags</b><br>Sand: <b>${s.toFixed(3)} m³</b><br><small>Assumes dry-volume factor 1.33; actual consumption varies with sand moisture, mix and workmanship.</small>`)}
function boq(){const q=positive("q","r");if(!q)return;show(`Item amount: <b>₹${(q[0]*q[1]).toLocaleString("en-IN")}</b>`)}

const BOQ_STORAGE_KEY="buildmateai_boq_v1";
let boqItems=loadBoq();
function loadBoq(){try{return JSON.parse(localStorage.getItem(BOQ_STORAGE_KEY)||"[]")}catch(e){return []}}
function saveBoq(){try{localStorage.setItem(BOQ_STORAGE_KEY,JSON.stringify(boqItems))}catch(e){alert("Could not save BOQ in this browser. Check available storage.")}}
function escapeBoq(value){return String(value??"").replace(/[&<>"']/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]})}
function addCurrentResultToBoq(){
 const tool=tools.find(item=>item[1]===activeTool);
 const output=document.querySelector("#out .result");
 if(!tool||!output)return;
 const notes=output.innerText.replace(/＋ Add this result to BOQ/g,"").trim();
 boqItems.push({name:tool[0],quantity:"1",unit:"item",rate:"0",notes:notes});
 saveBoq();renderBoq();
 const button=output.querySelector(".add-boq-btn");
 if(button){button.textContent="Added to BOQ ✓";button.disabled=true;}
}
function updateBoqItem(index,key,value){
 if(!boqItems[index])return;
 boqItems[index][key]=value;saveBoq();renderBoqTotals();
}
function removeBoqItem(index){boqItems.splice(index,1);saveBoq();renderBoq();}
function clearBoq(){if(!boqItems.length)return;if(!confirm("Clear all items from this BOQ basket?"))return;boqItems=[];saveBoq();renderBoq();}
function renderBoqTotals(){
 const total=boqItems.reduce((sum,item)=>sum+(Math.max(0,Number(item.quantity)||0)*Math.max(0,Number(item.rate)||0)),0);
 const el=document.getElementById("boq-totals");
 if(el)el.innerHTML=boqItems.length?'<strong>Estimated total: ₹'+total.toLocaleString("en-IN",{maximumFractionDigits:2})+'</strong><small>Line amounts use quantity × rate.</small>':"No items added yet.";
}
function renderBoq(){
 const host=document.getElementById("boq-items");if(!host)return;
 if(!boqItems.length){host.innerHTML='<p class="boq-empty">No calculator results added. Open a calculator, calculate a result and tap “Add this result to BOQ”.</p>';renderBoqTotals();return;}
 host.innerHTML=boqItems.map((item,i)=>'<article class="boq-item"><div class="boq-item-head"><h3>'+escapeBoq(item.name)+'</h3><button class="remove-boq" onclick="removeBoqItem('+i+')">Remove</button></div><div class="boq-fields"><label>Quantity<input type="number" min="0" step="any" value="'+escapeBoq(item.quantity)+'" onchange="updateBoqItem('+i+',\'quantity\',this.value)"></label><label>Unit<input type="text" value="'+escapeBoq(item.unit)+'" onchange="updateBoqItem('+i+',\'unit\',this.value)"></label><label>Rate (₹)<input type="number" min="0" step="any" value="'+escapeBoq(item.rate)+'" onchange="updateBoqItem('+i+',\'rate\',this.value)"></label></div><p class="boq-notes">'+escapeBoq(item.notes).replace(/\n/g,"<br>")+'</p><strong>Line amount: ₹'+((Math.max(0,Number(item.quantity)||0)*Math.max(0,Number(item.rate)||0)).toLocaleString("en-IN",{maximumFractionDigits:2}))+'</strong></article>').join("");
 renderBoqTotals();
}
function boqReportHtml(){
 const total=boqItems.reduce((sum,item)=>sum+(Math.max(0,Number(item.quantity)||0)*Math.max(0,Number(item.rate)||0)),0);
 const rows=boqItems.map((item,i)=>'<tr><td>'+(i+1)+'</td><td>'+escapeBoq(item.name)+'<br><small>'+escapeBoq(item.notes).replace(/\n/g,"<br>")+'</small></td><td>'+escapeBoq(item.quantity)+'</td><td>'+escapeBoq(item.unit)+'</td><td>₹'+(Number(item.rate)||0).toLocaleString("en-IN")+'</td><td>₹'+((Math.max(0,Number(item.quantity)||0)*Math.max(0,Number(item.rate)||0)).toLocaleString("en-IN",{maximumFractionDigits:2}))+'</td></tr>').join("");
 return '<!doctype html><html><head><meta charset="utf-8"><title>BuildMate AI - BOQ Summary</title><style>body{font:14px Arial,sans-serif;color:#172033;padding:28px}h1{color:#10233f}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ccd5e1;padding:9px;text-align:left;vertical-align:top}th{background:#eef3f9}small{color:#58677a}.total{text-align:right;font-size:20px;font-weight:bold;margin-top:22px}@media print{body{padding:0}}</style></head><body><h1>BuildMate AI - BOQ Summary</h1><p>Prepared on '+new Date().toLocaleString("en-IN")+'</p><table><thead><tr><th>#</th><th>Item / Calculator Result</th><th>Qty</th><th>Unit</th><th>Rate</th><th>Amount</th></tr></thead><tbody>'+rows+'</tbody></table><p class="total">Estimated Total: ₹'+total.toLocaleString("en-IN",{maximumFractionDigits:2})+'</p><p><small>Preliminary estimate only. Verify measurements, rates, taxes, specifications and site conditions before procurement or execution.</small></p></body></html>';
}
function exportBoqPDF(){if(!boqItems.length){alert("Add at least one calculator result to the BOQ first.");return;}const win=window.open("","_blank");if(!win){alert("Please allow pop-ups to print or save the BOQ PDF.");return;}win.document.open();win.document.write(boqReportHtml());win.document.close();win.onload=function(){win.focus();win.print();};}
function exportBoqText(){if(!boqItems.length){alert("Add at least one calculator result to the BOQ first.");return;}const lines=["BUILDMATE AI - BOQ SUMMARY","Prepared: "+new Date().toLocaleString("en-IN"),"","S.No | Item | Quantity | Unit | Rate (INR) | Amount (INR)"];let total=0;boqItems.forEach((item,i)=>{const amount=Math.max(0,Number(item.quantity)||0)*Math.max(0,Number(item.rate)||0);total+=amount;lines.push((i+1)+" | "+item.name+" | "+item.quantity+" | "+item.unit+" | "+item.rate+" | "+amount.toFixed(2));lines.push("Result details: "+item.notes.replace(/\n/g,"; "));});lines.push("","Estimated Total (INR): "+total.toFixed(2),"Preliminary estimate only. Verify all project quantities, rates and specifications.");const blob=new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="BuildMate-BOQ-Summary.txt";a.click();URL.revokeObjectURL(url);}
renderBoq();


(function(){const requestedTool=new URLSearchParams(window.location.search).get('tool');if(requestedTool&&tools.some(item=>item[1]===requestedTool)){openCalc(requestedTool);}})();
