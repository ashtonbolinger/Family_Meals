const meals={
 "orange-chicken-chow-mein":{name:"Orange Chicken & Panda Chow Mein",ingredients:{
  "Produce":["1 small head green cabbage or 1 bag shredded cabbage","2-3 celery stalks","1 small yellow onion","2 green onions (optional)","Fresh ginger (optional)"],"Frozen":["1 bag frozen orange chicken"],"Refrigerated":["1 package chow mein or yakisoba noodles (12-16 oz)"],"Pantry":["Low-sodium soy sauce","Rice wine or mirin"],"Check Pantry":["Neutral cooking oil","Sesame oil","Brown sugar or honey"]}},
 "tuscan-chicken-piccata":{name:"Tuscan Chicken Piccata",ingredients:{
  "Produce":["1 lb broccoli or green beans","1 lemon (optional)"],"Pantry":["Rice or plain pasta for serving"],"Check Fridge":["Sabatino's Tuscan Style Chicken Piccata package","Butter (if serving buttered noodles)"]}},
 "ginger-soy-salmon":{name:"Ginger-Soy Salmon",ingredients:{
  "Produce":["1 lemon","Fresh ginger (optional)","1 green vegetable, unless using leftovers"],"Frozen":["Frozen salmon portions"],"Pantry":["Rice for serving","Low-sodium soy sauce","Honey or brown sugar"],"Check Pantry":["Garlic","Neutral cooking oil"]}},
 "breakfast-dinner":{name:"Breakfast for Dinner",ingredients:{
  "Produce":["Fresh fruit"],"Dairy & Refrigerated":["1 dozen eggs"],"Bread":["1 loaf bread"],"Check Pantry":["Butter","Pancake or waffle mix (optional)","Syrup (optional)"]}},
 "grilled-cheese-soup":{name:"Grilled Cheese & Tomato Soup",ingredients:{
  "Produce":["Raw vegetables or fruit for serving"],"Dairy & Refrigerated":["Sliced cheese"],"Bread":["1 loaf sandwich bread"],"Pantry":["2 cans tomato soup"],"Check Pantry":["Butter"]}}
};

const selectionKey="weekly-meal-selections-2026-12-13";
const checkedKey="weekly-meal-groceries-2026-12-13";
let selected=new Set(JSON.parse(localStorage.getItem(selectionKey)||"[]").filter(id=>meals[id]));
let checked=new Set(JSON.parse(localStorage.getItem(checkedKey)||"[]"));
const root=document.getElementById("groceries");
const summary=document.getElementById("selection-summary");

document.querySelectorAll("[data-meal]").forEach(card=>{
 const id=card.dataset.meal;
 const holder=card.querySelector(".meal-choice");
 const label=document.createElement("label");
 const input=document.createElement("input");
 input.type="checkbox";
 input.checked=selected.has(id);
 label.append(input,document.createTextNode(" Add to grocery list"));
 holder.append(label);
 card.classList.toggle("selected",input.checked);
 input.addEventListener("change",()=>{
  input.checked?selected.add(id):selected.delete(id);
  card.classList.toggle("selected",input.checked);
  localStorage.setItem(selectionKey,JSON.stringify([...selected]));
  renderGroceries();
 });
});

function selectedGroups(){
 const groups={};
 selected.forEach(id=>{
  const meal=meals[id];
  Object.entries(meal.ingredients).forEach(([group,items])=>{
   groups[group]??=[];
   items.forEach(item=>groups[group].push({item,meal:meal.name,id:id+"|"+group+"|"+item}));
  });
 });
 return groups;
}

function renderGroceries(){
 root.innerHTML="";
 const groups=selectedGroups();
 const activeIds=new Set(Object.values(groups).flat().map(entry=>entry.id));
 checked=new Set([...checked].filter(id=>activeIds.has(id)));
 localStorage.setItem(checkedKey,JSON.stringify([...checked]));
 const mealNames=[...selected].map(id=>meals[id].name);
 summary.textContent=mealNames.length?(mealNames.length+" meal"+(mealNames.length===1?"":"s")+" selected: "+mealNames.join(", ")+". Tap an item to check it off."):"Select meals above to build your grocery list.";
 if(!mealNames.length){
  const empty=document.createElement("p");
  empty.className="empty-list";
  empty.textContent="Your list is empty. Choose any scheduled or alternate dinner above.";
  root.append(empty);
  return;
 }
 Object.entries(groups).forEach(([name,items])=>{
  const box=document.createElement("div");
  box.className="group";
  const heading=document.createElement("h3");
  heading.textContent=name;
  box.append(heading);
  items.forEach(({item,meal,id})=>{
   const row=document.createElement("div");
   row.className="item"+(checked.has(id)?" checked":"");
   const cb=document.createElement("input");
   cb.type="checkbox";
   cb.checked=checked.has(id);
   const label=document.createElement("label");
   const itemText=document.createElement("span");
   itemText.textContent=item;
   const source=document.createElement("small");
   source.textContent=meal;
   label.append(itemText,source);
   cb.addEventListener("change",()=>{
    cb.checked?checked.add(id):checked.delete(id);
    localStorage.setItem(checkedKey,JSON.stringify([...checked]));
    row.classList.toggle("checked",cb.checked);
   });
   row.append(cb,label);
   box.append(row);
  });
  root.append(box);
 });
}

document.getElementById("reset").addEventListener("click",()=>{
 checked.clear();
 localStorage.removeItem(checkedKey);
 renderGroceries();
});

document.getElementById("clear-meals").addEventListener("click",()=>{
 selected.clear();
 checked.clear();
 localStorage.removeItem(selectionKey);
 localStorage.removeItem(checkedKey);
 document.querySelectorAll("[data-meal]").forEach(card=>{
  card.classList.remove("selected");
  card.querySelector(".meal-choice input").checked=false;
 });
 renderGroceries();
});

renderGroceries();
