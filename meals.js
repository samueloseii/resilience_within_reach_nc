/* Plant-based meal planning for the selected hub network. */
const FOODS={
  oats:{name:"Rolled oats",kcal:379,protein:13.2,ghg:2.48,ratio:1,unit:"42-oz canister",unitG:1190},
  peanutButter:{name:"Peanut butter",kcal:588,protein:25,ghg:3.23,ratio:1,unit:"40-oz jar",unitG:1134},
  raisins:{name:"Raisins",kcal:299,protein:3.1,ghg:1.53,ratio:4,unit:"32-oz bag",unitG:907},
  soyMilk:{name:"Shelf-stable soy milk",kcal:33,protein:2.9,ghg:0.98,ratio:1,unit:"32-oz carton",unitG:946},
  blackBeans:{name:"Canned black beans",kcal:91,protein:6,ghg:1.79,ratio:.4,unit:"15-oz can",unitG:250},
  corn:{name:"Canned sweet corn",kcal:67,protein:2.3,ghg:1.7,ratio:1,unit:"15-oz can",unitG:250},
  salsa:{name:"Salsa",kcal:29,protein:1.5,ghg:2.09,ratio:1,unit:"24-oz jar",unitG:680},
  tortillas:{name:"Whole-wheat tortillas",kcal:310,protein:9.8,ghg:1.57,ratio:.7,unit:"8-count pack",unitG:360},
  blackEyedPeas:{name:"Canned black-eyed peas",kcal:77,protein:4.7,ghg:1.79,ratio:.4,unit:"15-oz can",unitG:250},
  rice:{name:"Ready-to-eat rice pouch",kcal:130,protein:2.7,ghg:4.45,ratio:.36,unit:"8.8-oz pouch",unitG:250},
  collards:{name:"Canned collard greens",kcal:25,protein:2,ghg:.51,ratio:1,unit:"27-oz can",unitG:450},
  sweetPotatoes:{name:"Canned sweet potatoes",kcal:100,protein:2,ghg:.43,ratio:1,unit:"29-oz can",unitG:500},
  peanuts:{name:"Dry-roasted peanuts",kcal:585,protein:24,ghg:3.23,ratio:1,unit:"16-oz jar",unitG:454},
  applesauce:{name:"Applesauce cup",kcal:42,protein:.2,ghg:.43,ratio:1,unit:"4-oz cup",unitG:113},
  eggs:{name:"Eggs",ghg:4.67,ratio:1},milk:{name:"Cow's milk",ghg:3.15,ratio:1},chicken:{name:"Canned chicken",ghg:9.87,ratio:1},
  cheese:{name:"Cheddar cheese",ghg:23.88,ratio:1},ham:{name:"Ham",ghg:12.31,ratio:1}
};
const PLANT_MENU=[
  {meal:"Breakfast",dish:"Peanut butter overnight oats",note:"Oats soak in shelf-stable soy milk; no heat needed.",items:[["oats",60],["peanutButter",32],["raisins",30],["soyMilk",240]]},
  {meal:"Lunch",dish:"Black bean & corn wraps",note:"Ready from the can; serve cold or warm.",items:[["blackBeans",150],["corn",80],["salsa",60],["tortillas",135]]},
  {meal:"Dinner",dish:"Hoppin' John with greens",note:"A Carolina staple: black-eyed peas, rice, collards, sweet potatoes.",items:[["blackEyedPeas",150],["rice",250],["collards",120],["sweetPotatoes",120]]},
  {meal:"Snack",dish:"Peanuts & applesauce",note:"Energy-dense, sealed, and easy to hand out.",items:[["peanuts",40],["applesauce",113]]}
];
const ANIMAL_MENU=[["oats",60],["eggs",100],["milk",240],["raisins",30],["chicken",100],["cheese",28],["corn",80],["salsa",60],["tortillas",135],["rice",250],["ham",85],["collards",120],["sweetPotatoes",120],["peanuts",40],["applesauce",113]];
const PROTEIN_COST=[
  {label:"Dried beans",price:1.68,unit:"lb",proteinPerUnit:98,plant:true},
  {label:"Eggs",price:2.32,unit:"dozen",proteinPerUnit:75.6},
  {label:"Chicken breast",price:4.099,unit:"lb",proteinPerUnit:102},
  {label:"Cheddar cheese",price:6.127,unit:"lb",proteinPerUnit:104},
  {label:"Ground beef",price:6.755,unit:"lb",proteinPerUnit:78}
];
const MEAL_GROUPS=[[0,"All reached residents"],[2,"Reached residents below poverty"],[1,"Reached older adults (65+)"],[5,"Reached high-vulnerability residents"],[4,"Reached people with disabilities"]];
const plantItems=PLANT_MENU.flatMap(m=>m.items);
const ghgOf=items=>items.reduce((s,[k,g])=>s+g/1000*FOODS[k].ghg*FOODS[k].ratio,0);
const PLANT_DAY={kcal:plantItems.reduce((s,[k,g])=>s+g/100*FOODS[k].kcal,0),protein:plantItems.reduce((s,[k,g])=>s+g/100*FOODS[k].protein,0),grams:plantItems.reduce((s,[,g])=>s+g,0),ghg:ghgOf(plantItems)};
const ANIMAL_DAY_GHG=ghgOf(ANIMAL_MENU);

function initMeals(){
  $("mealGroup").innerHTML=MEAL_GROUPS.map(([id,label])=>`<option value="${id}">${label}</option>`).join("");
  $("mealsControls").addEventListener("input",e=>{if(e.target.id==="mealShare")$("mealShareOut").textContent=`${e.target.value}%`;if(e.target.id==="mealDays")$("mealDaysOut").textContent=`${e.target.value} day${e.target.value==="1"?"":"s"}`;renderMeals()});
  renderMenu();renderProteinCost();renderClimate();
}
function hubAssignments(mode){
  const c=state.factors.find(f=>f.mode===mode)||(mode==="walk"?{walkCap:1}:{transitTime:60,transitWalk:1});
  return state.routeByBlock.map(routes=>{let hub=-1,best=Infinity;for(const r of routes){if(!state.selected.has(r[1]))continue;const ok=mode==="walk"?r[2]!=null&&r[2]<=c.walkCap:r[4]!=null&&r[5]!=null&&r[4]<=c.transitTime&&r[5]<=c.transitWalk;if(!ok)continue;const t=(mode==="walk"?r[3]:r[4])??Infinity;if(hub<0||t<best){hub=r[1];best=t}}return hub});
}
function renderMenu(){
  $("mealMenu").innerHTML=PLANT_MENU.map(m=>{const kcal=m.items.reduce((s,[k,g])=>s+g/100*FOODS[k].kcal,0),protein=m.items.reduce((s,[k,g])=>s+g/100*FOODS[k].protein,0);return `<div class="menu-row"><span class="menu-meal">${m.meal}</span><div><strong>${m.dish}</strong><small>${m.items.map(([k,g])=>`${FOODS[k].name.toLowerCase()} ${g} g`).join(" · ")}</small><em>${m.note}</em></div><span class="menu-nutrition"><b>${fmt(kcal)}</b> kcal<br><b>${fmt(protein)}</b> g protein</span></div>`}).join("")+`<div class="menu-total"><span>PER PERSON, PER DAY</span><b>${fmt(Math.round(PLANT_DAY.kcal/10)*10)} kcal · ${fmt(PLANT_DAY.protein)} g protein · no refrigeration</b></div>`;
}
function renderProteinCost(){
  const rows=PROTEIN_COST.map(p=>({...p,cost:p.price/p.proteinPerUnit*20})),max=Math.max(...rows.map(r=>r.cost));
  $("proteinCost").innerHTML=rows.map(r=>`<div class="bar-row cost-row ${r.plant?"plant":""}"><span>${r.label}<small>$${r.price.toFixed(2)}/${r.unit}</small></span><div class="bar-track"><div class="bar-fill" style="width:${r.cost/max*100}%"></div></div><b>$${r.cost.toFixed(2)}</b></div>`).join("");
}
function renderClimate(){
  const max=ANIMAL_DAY_GHG,saved=1-PLANT_DAY.ghg/ANIMAL_DAY_GHG;
  $("climateBars").innerHTML=[["Plant-based hub menu",PLANT_DAY.ghg,"plant"],["Same menu with eggs, dairy, chicken & ham",ANIMAL_DAY_GHG,""]].map(([l,v,c])=>`<div class="bar-row cost-row ${c}"><span>${l}</span><div class="bar-track"><div class="bar-fill" style="width:${v/max*100}%"></div></div><b>${v.toFixed(1)} kg</b></div>`).join("")+`<p class="climate-callout"><strong>${Math.round(saved*100)}% lower</strong> food emissions per person, per day.</p>`;
}
function renderMeals(){
  if(!state.data||$("resultsScreen").hidden)return;
  const mode=$("accessModeSelect").value,group=+$("mealGroup").value,share=+$("mealShare").value/100,days=+$("mealDays").value,assign=hubAssignments(mode);
  $("mealModeLabel").textContent=mode==="walk"?"walking":"transit + walking";$("mealDaysLabel").textContent=days;
  const hubs=[...state.selected].map(i=>({i,site:state.data.locations[i],residents:0}));const byIndex=new Map(hubs.map(h=>[h.i,h]));
  assign.forEach((h,b)=>{if(h>=0)byIndex.get(h).residents+=state.data.blocks[b][3+group]||0});
  hubs.forEach(h=>{h.demand=Math.round(h.residents*share);h.capacity=h.site[6]||null;h.people=h.demand;h.unmet=h.capacity?Math.max(0,h.demand-h.capacity):0;h.meals=h.people*3*days});
  const people=hubs.reduce((s,h)=>s+h.people,0),unmet=hubs.reduce((s,h)=>s+h.unmet,0),personDays=people*days,savedKg=personDays*(ANIMAL_DAY_GHG-PLANT_DAY.ghg);
  $("mealPeople").textContent=fmt(people);$("mealPeopleNote").textContent=unmet?`${fmt(unmet)} beyond on-site capacity: grab-and-go kits`:"within on-site capacity";
  $("mealTotal").textContent=fmt(people*3*days);$("mealCo2").textContent=savedKg>=1000?`${(savedKg/1000).toFixed(1)} t`:`${fmt(savedKg)} kg`;$("mealCo2Note").textContent=`≈ ${fmt(savedKg/.4)} car miles avoided`;
  $("mealWater").textContent=fmt(personDays);
  $("hubMealTable").innerHTML=hubs.length?`<table><thead><tr><th>Hub</th><th>Residents in reach</th><th>Fed per day</th><th>Meals</th><th>Food</th><th>Water</th></tr></thead><tbody>${hubs.sort((a,b)=>b.people-a.people).map(h=>`<tr><td><strong>${h.site[1]}</strong><small>${h.site[2]}${h.capacity?` · capacity ${fmt(h.capacity)}`:""}</small></td><td>${fmt(h.residents)}</td><td>${fmt(h.people)}${h.unmet?`<small class="over">${fmt(h.unmet)} as grab-and-go</small>`:""}</td><td>${fmt(h.meals)}</td><td>${fmt(h.people*days*PLANT_DAY.grams/1000)} kg</td><td>${fmt(h.people*days)} gal</td></tr>`).join("")}</tbody></table>`:'<div class="empty-state">No hubs selected. Increase the site slider and optimize again.</div>';
  $("shoppingList").innerHTML=people?plantItems.map(([k,g])=>{const f=FOODS[k],need=personDays*g;return `<li><span>${f.name}</span><b>${fmt(Math.ceil(need/f.unitG))}</b><small>${f.unit}s · ${fmt(need/1000)} kg</small></li>`}).join(""):'<li class="empty-state">Shopping list appears once hubs serve residents.</li>';
}

const _renderResults=renderResults;renderResults=function(solution){_renderResults(solution);renderMeals()};
$("accessModeSelect").addEventListener("change",renderMeals);
initMeals();
