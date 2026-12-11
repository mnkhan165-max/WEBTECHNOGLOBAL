const glow=document.querySelector(".cursor-glow");
window.addEventListener("pointermove",e=>{if(glow){glow.style.left=e.clientX+"px";glow.style.top=e.clientY+"px";}});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
const menu=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
menu?.addEventListener("click",()=>nav.classList.toggle("open"));
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
const form=document.getElementById("inquiryForm"),note=document.getElementById("formNote");
form?.addEventListener("submit",e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(form).entries());
  const leads=JSON.parse(localStorage.getItem("webtechno_leads")||"[]");
  leads.unshift({...data,id:Date.now(),createdAt:new Date().toISOString(),status:"New"});
  localStorage.setItem("webtechno_leads",JSON.stringify(leads));
  form.reset();
  note.textContent="Thanks — your demo enquiry has been saved in this browser. For real customer submissions, connect a hosted database before launch.";
  note.style.color="#b34b32";
});