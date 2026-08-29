const STORE="homegoat_properties_v2", ENQ="homegoat_enquiries_v2";
const starter = typeof properties !== "undefined" ? properties : [];

function getProps(){ return JSON.parse(localStorage.getItem(STORE)||"null") || starter; }
function setProps(a){ localStorage.setItem(STORE, JSON.stringify(a)); }
function card(p){
 return `<article class="card">
   <a href="details.html?id=${p.id}" class="poster"><img src="${p.image}" loading="lazy" alt="${p.name}"><b class="rating">★ ${p.rating||"8.5"}</b><span class="type-badge">${p.type}</span></a>
   <a href="details.html?id=${p.id}" class="name">${p.name}</a>
   <div class="meta">${p.year||"2026"} · ${p.type}</div>
   <div class="meta">${p.location} · ${p.price}</div>
 </article>`;
}
function renderHome(){
 const a=getProps();
 const featured=a.filter(p=>p.featured!==false).slice(0,5);
 document.getElementById("featured").innerHTML=(featured.length?featured:a.slice(0,5)).map(card).join("");
 document.getElementById("latest").innerHTML=a.slice().reverse().slice(0,5).map(card).join("");
 wireSearch("homeSearch");
}
function doSearch(value){
 const q=(value||"").trim();
 location.href="catalog.html"+(q?"?q="+encodeURIComponent(q):"");
}
function wireSearch(id){
 const el=document.getElementById(id); if(!el)return;
 el.addEventListener("keydown",e=>{if(e.key==="Enter")doSearch(el.value)});
}
function initCatalog(){
 const u=new URLSearchParams(location.search);
 document.getElementById("search").value=u.get("q")||"";
 document.getElementById("type").value=u.get("type")||"";
 document.getElementById("location").value=u.get("location")||"";
 render();
 wireSearch("search");
}
function render(){
 const q=(document.getElementById("search")?.value||"").toLowerCase();
 const t=document.getElementById("type")?.value||"";
 const l=document.getElementById("location")?.value||"";
 const a=getProps().filter(p=>
   (!q||(p.name+" "+p.location+" "+p.type+" "+p.price).toLowerCase().includes(q)) &&
   (!t||p.type===t.toUpperCase()) && (!l||p.location===l.toUpperCase()));
 document.getElementById("results").innerHTML=a.length?a.map(card).join(""):`<div class="empty">No properties found.<br><button class="reset-btn" onclick="location.href='catalog.html'">Clear filters</button></div>`;
}
function renderDetails(){
 const id=new URLSearchParams(location.search).get("id"),p=getProps().find(x=>x.id===id),el=document.getElementById("details");
 if(!p){el.innerHTML="<div class='empty'>Property not found.</div>";return}
 document.title=p.name+" — HOMEGOAT";
 el.innerHTML=`<div class="back">← <a href="catalog.html">Back to properties</a></div>
 <div class="detail-grid"><div class="detail-media"><img class="detail-img" src="${p.image}" alt="${p.name}"></div>
 <div class="detail-info"><div class="meta">${p.location} · ${p.type}</div><h1>${p.name}</h1><div class="big-price">${p.price}</div>
 <div class="facts"><span>⌂ ${p.area||"—"}</span><span>🛏 ${p.beds||"—"}</span><span>🚿 ${p.baths||"—"}</span></div>
 <p>${p.desc||"Property information available on enquiry."}</p>
 <div class="contact-actions"><a class="wa" target="_blank" href="https://wa.me/919999999999?text=${encodeURIComponent("Hi, I'm interested in "+p.name+" in "+p.location)}>WhatsApp</a><a href="tel:+919999999999">Call</a><button onclick="showEnquiry('${p.id}')">Enquire</button></div>
 </div></div>
 <div id="enquiry" class="enquiry-panel"><h2>Send an enquiry</h2><p>Ask about availability, price, visit timings or anything else.</p>
 <form onsubmit="submitEnquiry(event,'${p.id}')"><input required name="name" placeholder="Your name"><input required name="phone" type="tel" placeholder="Phone number"><textarea name="message" placeholder="Your message"></textarea><button>Send enquiry</button></form></div>`;
}
function showEnquiry(){document.getElementById("enquiry")?.scrollIntoView({behavior:"smooth",block:"center"});}
function submitEnquiry(e,pid){
 e.preventDefault();const f=e.target,p=getProps().find(x=>x.id===pid);
 const a=JSON.parse(localStorage.getItem(ENQ)||"[]");
 a.unshift({id:Date.now(),property:p?.name||pid,name:f.name.value,phone:f.phone.value,message:f.message.value,date:new Date().toLocaleString()});
 localStorage.setItem(ENQ,JSON.stringify(a)); f.reset(); alert("Enquiry sent successfully.");
}
function initMenu(){
 const btn=document.querySelector(".hamburger"),nav=document.querySelector(".topbar nav");
 if(btn&&nav){btn.addEventListener("click",()=>{nav.classList.toggle("open");btn.classList.toggle("open")});
 document.addEventListener("click",e=>{if(!nav.contains(e.target)&&!btn.contains(e.target))nav.classList.remove("open")});}
}
function adminAuth(){
 if(localStorage.getItem("homegoat_admin_auth")==="yes") return true;
 const u=prompt("Local Admin Login\nUsername:");
 const p=prompt("Password:");
 // Demo local credentials. Change these before real deployment.
 if(u==="admin"&&p==="admin123"){localStorage.setItem("homegoat_admin_auth","yes");return true}
 alert("Wrong login. Demo: admin / admin123"); location.href="index.html"; return false;
}
function adminInit(){
 if(!adminAuth())return;
 renderAdmin();
 document.getElementById("adminForm").addEventListener("submit",saveAdmin);
}
function renderAdmin(){
 const a=getProps(),enq=JSON.parse(localStorage.getItem(ENQ)||"[]");
 document.getElementById("stats").innerHTML=`<div><b>${a.length}</b><small>Properties</small></div><div><b>${a.filter(x=>x.featured!==false).length}</b><small>Featured</small></div><div><b>${enq.length}</b><small>Enquiries</small></div>`;
 document.getElementById("adminList").innerHTML=a.map(p=>`<div class="admin-item"><img src="${p.image}"><div><b>${p.name}</b><small>${p.type} · ${p.location} · ${p.price}</small></div><button onclick="editAdmin('${p.id}')">Edit</button><button class="delete" onclick="deleteAdmin('${p.id}')">Delete</button></div>`).join("");
 document.getElementById("enquiryList").innerHTML=enq.length?enq.map(x=>`<div class="enq"><b>${x.name}</b><strong>${x.property}</strong><small>📞 ${x.phone} · ${x.date}</small><p>${x.message||"No message"}</p></div>`).join(""):"<div class='empty'>No enquiries yet.</div>";
}
function resetAdmin(){
 document.getElementById("adminForm").reset();document.getElementById("editId").value="";
 document.getElementById("formHeading").textContent="Add property";
 document.getElementById("saveBtn").textContent="Publish property";
}
function editAdmin(id){
 const p=getProps().find(x=>x.id===id);if(!p)return;
 document.getElementById("editId").value=p.id;
 ["name","year","type","location","price","rating","image","area","beds","baths","desc"].forEach(k=>document.getElementById(k).value=p[k]||"");
 document.getElementById("featured").checked=p.featured!==false;
 document.getElementById("formHeading").textContent="Edit property";document.getElementById("saveBtn").textContent="Save changes";
 document.getElementById("editor").scrollIntoView({behavior:"smooth"});
}
function saveAdmin(e){
 e.preventDefault();const f=e.target,id=document.getElementById("editId").value||String(Date.now());
 const p={id,name:f.name.value,year:f.year.value,type:f.type.value.toUpperCase(),location:f.location.value.toUpperCase(),price:f.price.value,rating:f.rating.value||"8.5",image:f.image.value,area:f.area.value,beds:f.beds.value,baths:f.baths.value,desc:f.desc.value,featured:f.featured.checked};
 const a=getProps(),i=a.findIndex(x=>x.id===id);if(i>=0)a[i]=p;else a.unshift(p);setProps(a);resetAdmin();renderAdmin();alert("Property saved.");
}
function deleteAdmin(id){if(confirm("Delete this property?")){setProps(getProps().filter(x=>x.id!==id));renderAdmin();}}
function logoutAdmin(){localStorage.removeItem("homegoat_admin_auth");location.href="index.html";}
function showAdminTab(tab){
 document.querySelectorAll(".admin-section").forEach(x=>x.classList.remove("shown"));
 document.getElementById(tab).classList.add("shown");
 document.querySelectorAll(".side-btn").forEach(x=>x.classList.remove("selected"));
 document.querySelector(`[data-tab="${tab}"]`)?.classList.add("selected");
}
initMenu();
if(document.getElementById("featured"))renderHome();
