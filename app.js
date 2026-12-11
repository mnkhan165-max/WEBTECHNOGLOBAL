(() => {
const cfg = window.WEBTECHNO_CONFIG || {};
const form = document.getElementById('inquiryForm');
const status = document.getElementById('formStatus');
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
const menu = document.querySelector('.menu-btn');
menu?.addEventListener('click', () => document.querySelector('.topbar nav')?.classList.toggle('open'));
const hasBackend = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
const client = hasBackend ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(form).entries());
  data.status = 'New';
  data.created_at = new Date().toISOString();
  if (!hasBackend) {
    status.textContent = 'Setup pending: connect Supabase to receive enquiries in your admin panel. This demo has not sent your enquiry.';
    return;
  }
  button.disabled = true; button.textContent = 'Sending...';
  const { error } = await client.from('inquiries').insert([data]);
  button.disabled = false; button.innerHTML = 'Send enquiry <span>↗</span>';
  if (error) { status.textContent = 'Could not send right now. Please email webtechnoglobal@gmail.com.'; console.error(error); }
  else { form.reset(); status.textContent = 'Thank you — your enquiry has been sent successfully.'; }
});
window.WEBTECHNO_SUPABASE = client;
})();