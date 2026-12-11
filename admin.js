(() => {
const cfg = window.WEBTECHNO_CONFIG || {};
const ready = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
const client = ready ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
const loginBox=$('loginBox'), dashboard=$('dashboard'), loginStatus=$('loginStatus'), dashStatus=$('dashStatus');
let inquiries=[];
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function showLoggedIn(on){loginBox.classList.toggle('hidden',on);dashboard.classList.toggle('hidden',!on);$('logoutBtn').classList.toggle('hidden',!on);$('refreshBtn').classList.toggle('hidden',!on);}
async function load(){
 if(!client){dashStatus.textContent='Setup incomplete: add Supabase URL and anon key in config.js, then run the SQL setup file.';return;}
 dashStatus.textContent='Loading enquiries...';
 const {data,error}=await client.from('inquiries').select('*').order('created_at',{ascending:false});
 if(error){dashStatus.textContent='Could not load enquiries. Check database policies and admin email allowlist.';console.error(error);return;}
 inquiries=data||[];render();
}
function render(){
 $('totalCount').textContent=inquiries.length;
 $('newCount').textContent=inquiries.filter(x=>x.status==='New').length;
 $('doneCount').textContent=inquiries.filter(x=>x.status==='Completed').length;
 const q=$('searchInput').value.toLowerCase();
 const rows=inquiries.filter(x=>[x.name,x.email,x.service,x.phone].join(' ').toLowerCase().includes(q));
 $('inquiryRows').innerHTML=rows.length?rows.map(x=>`<tr><td>${new Date(x.created_at).toLocaleString()}</td><td><b>${escapeHtml(x.name)}</b><br>${escapeHtml(x.email)}<br>${escapeHtml(x.phone||'')}</td><td><b>${escapeHtml(x.service)}</b><br>${escapeHtml(x.message)}</td><td><select data-status="${x.id}"><option ${x.status==='New'?'selected':''}>New</option><option ${x.status==='Pending'?'selected':''}>Pending</option><option ${x.status==='Completed'?'selected':''}>Completed</option></select></td><td><button class="danger" data-delete="${x.id}">Delete</button></td></tr>`).join(''):'<tr><td colspan="5">No enquiries found.</td></tr>';
}
$('loginForm').addEventListener('submit',async e=>{
 e.preventDefault();if(!ready){loginStatus.textContent='Setup incomplete. Configure Supabase first.';return;}
 const fd=new FormData(e.currentTarget);
 loginStatus.textContent='Signing in...';
 const {data,error}=await client.auth.signInWithPassword({email:fd.get('email'),password:fd.get('password')});
 if(error){loginStatus.textContent=error.message;return;}
 if(data.user.email.toLowerCase()!==String(cfg.ADMIN_EMAIL).toLowerCase()){await client.auth.signOut();loginStatus.textContent='This email is not on the authorized admin list.';return;}
 showLoggedIn(true);await load();
});
$('logoutBtn').addEventListener('click',async()=>{await client?.auth.signOut();showLoggedIn(false);});
$('refreshBtn').addEventListener('click',load);
$('searchInput').addEventListener('input',render);
$('inquiryRows').addEventListener('change',async e=>{
 const id=e.target.dataset.status;if(!id)return;
 const {error}=await client.from('inquiries').update({status:e.target.value}).eq('id',id);
 if(error){dashStatus.textContent='Status update failed.';return;}await load();
});
$('inquiryRows').addEventListener('click',async e=>{
 const id=e.target.dataset.delete;if(!id)return;
 if(!confirm('Delete this enquiry permanently?'))return;
 const {error}=await client.from('inquiries').delete().eq('id',id);
 if(error){dashStatus.textContent='Delete failed.';return;}await load();
});
(async()=>{if(!ready){loginStatus.textContent='First complete the Supabase setup in SETUP-GUIDE.txt.';return;}const {data}=await client.auth.getSession();if(data.session){if(data.session.user.email.toLowerCase()===String(cfg.ADMIN_EMAIL).toLowerCase()){showLoggedIn(true);load();}else await client.auth.signOut();}})();
})();