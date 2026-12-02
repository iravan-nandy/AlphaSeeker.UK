/* Alpha-Seeker — ui/newsletter.js
   Moved from the second <script> block at Alpha-Seeker.html lines 2831-2855.
   The body is unchanged apart from being wrapped in an exported init function
   and importing showToast instead of reaching through window.showToast (module
   scope is not global, so the old window lookup would always have missed). */

import { showToast } from './toast.js';

export function initNewsletter() {
  // Newsletter signup. Two ways to collect addresses:
  //  A) Paste your Substack/beehiiv embed into the .nl-card (replace the form).
  //  B) Keep the form and set ONE of these before going live:
  //     NL_ENDPOINT: a form POST URL, e.g. Formspree "https://formspree.io/f/abcdwxyz"
  //     NL_EMAIL:    fallback inbox; the visitor's email app opens addressed to it
  // Until one is set the form says sign-ups aren't open, rather than mailing a
  // placeholder address.
  var NL_ENDPOINT = "";
  var NL_EMAIL = "";
  var f = document.getElementById('nlForm');
  if(!f) return;
  var btn = f.querySelector('button[type=submit]');
  function toast(m){ showToast(m); }
  function validEmail(s){ return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s||'') && !/yourdomain\.com$/i.test(s); }
  function nlMail(d){
    if(!validEmail(NL_EMAIL)){
      console.warn('[AS] Newsletter not configured: set NL_ENDPOINT or NL_EMAIL in js/ui/newsletter.js');
      toast("Sign-ups aren't open yet — please check back soon.");
      return;
    }
    toast("Opening your email to confirm…");
    var body = encodeURIComponent("Please add me to The Alpha Seeker Weekly.\n\nEmail: "+(d.email||"")+"\nName: "+(d.name||""));
    window.location.href = "mailto:"+NL_EMAIL+"?subject="+encodeURIComponent("Subscribe to The Alpha Seeker Weekly")+"&body="+body;
  }
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var d = Object.fromEntries(new FormData(f).entries());
    if(NL_ENDPOINT){
      if(btn) btn.disabled = true;
      fetch(NL_ENDPOINT,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}})
        .then(function(r){
          if(!r.ok) throw new Error('HTTP '+r.status);
          toast("You're on the list — see you Monday."); f.reset();
        })
        .catch(function(){ nlMail(d); })
        .finally(function(){ if(btn) btn.disabled = false; });
    } else { nlMail(d); }
  });
}
