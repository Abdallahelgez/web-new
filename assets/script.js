// ---------- loader ----------
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader')?.classList.add('done'), 900);
});

// ---------- page-enter reveal (overlay sweeps away on every page load) ----------
document.addEventListener('DOMContentLoaded', ()=>{
  const overlay = document.getElementById('pt-overlay');
  if(overlay){
    overlay.style.transform = 'translateY(0%)';
    setTimeout(()=>{ overlay.style.transform = 'translateY(-101%)'; }, 650);
  }
});

// ---------- page transition sweep: same-page anchors + cross-page links ----------
document.querySelectorAll('a[href]').forEach(link=>{
  const href = link.getAttribute('href');
  if(!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || link.target === '_blank') return;

  link.addEventListener('click', e=>{
    document.getElementById('mobileNav')?.classList.remove('open');
    const overlay = document.getElementById('pt-overlay');

    if(href.startsWith('#') && href.length > 1){
      const target = document.querySelector(href);
      if(!target) return;
      e.preventDefault();
      overlay.style.transform = 'translateY(0%)';
      setTimeout(()=>{
        target.scrollIntoView({behavior:'instant', block:'start'});
        overlay.style.transform = 'translateY(-101%)';
        setTimeout(()=>{ overlay.style.transition='none'; overlay.style.transform='translateY(101%)'; requestAnimationFrame(()=>{ overlay.style.transition='transform .8s cubic-bezier(.16,.84,.44,1)'; }); }, 700);
      }, 420);
      return;
    }

    if(href.endsWith('.html') || href.includes('.html#') || href.includes('.html?')){
      e.preventDefault();
      overlay.style.transform = 'translateY(0%)';
      setTimeout(()=>{ window.location.href = href; }, 620);
    }
  });
});

// ---------- header scroll state ----------
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', ()=>{
  header?.classList.toggle('scrolled', window.scrollY > 60);
});

// ---------- mobile nav ----------
const burger = document.getElementById('burger');
const mobileNav = document.getElementById('mobileNav');
burger?.addEventListener('click', ()=> mobileNav?.classList.toggle('open'));

// ---------- custom cursor ----------
const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
let mx=0,my=0, rx=0, ry=0;
window.addEventListener('mousemove', e=>{
  mx=e.clientX; my=e.clientY;
  dot.style.left=mx+'px'; dot.style.top=my+'px';
});
function ringLoop(){
  rx += (mx-rx)*0.16; ry += (my-ry)*0.16;
  ring.style.left=rx+'px'; ring.style.top=ry+'px';
  requestAnimationFrame(ringLoop);
}
ringLoop();
document.querySelectorAll('a, button, .service-card, .feature-card, .vm-card').forEach(el=>{
  el.addEventListener('mouseenter', ()=> ring.classList.add('hover'));
  el.addEventListener('mouseleave', ()=> ring.classList.remove('hover'));
});

// ---------- magnetic buttons ----------
document.querySelectorAll('.magnetic').forEach(btn=>{
  btn.addEventListener('mousemove', e=>{
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top - r.height/2;
    btn.style.transform = `translate(${x*0.28}px, ${y*0.5}px)`;
  });
  btn.addEventListener('mouseleave', ()=> btn.style.transform='translate(0,0)');
});

// ---------- scroll reveal (staggered by position among sibling reveal-elements) ----------
const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
function siblingRevealIndex(el){
  const parent = el.parentElement;
  const siblings = Array.from(parent.children).filter(c => c.hasAttribute && c.hasAttribute('data-reveal'));
  return Math.max(0, siblings.indexOf(el));
}
const io = new IntersectionObserver((entries)=>{
  entries.forEach((entry)=>{
    if(entry.isIntersecting){
      const idx = siblingRevealIndex(entry.target);
      const delay = Math.min(idx, 5) * 90;
      setTimeout(()=> entry.target.classList.add('in'), delay);
      io.unobserve(entry.target);
    }
  });
}, {threshold:0.15, rootMargin:'0px 0px -60px 0px'});
revealEls.forEach(el=> io.observe(el));

// ---------- scroll progress bar ----------
const progressBar = document.getElementById('scrollProgress');
if(progressBar){
  window.addEventListener('scroll', ()=>{
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progressBar.style.width = scrolled + '%';
  }, {passive:true});
}

// ---------- button ripple click ----------
document.querySelectorAll('.btn').forEach(btn=>{
  btn.style.position = btn.style.position || 'relative';
  btn.style.overflow = 'hidden';
  btn.addEventListener('click', function(e){
    const rect = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height) * 1.6;
    ripple.className = 'btn-ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
    this.appendChild(ripple);
    setTimeout(()=> ripple.remove(), 650);
  });
});

// ---------- 3D tilt on cards ----------
document.querySelectorAll('.service-card, .service-hub-card, .feature-card, .platform-card, .vm-card').forEach(card=>{
  card.style.transformStyle = 'preserve-3d';
  card.addEventListener('mousemove', e=>{
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${px*6}deg) rotateX(${-py*6}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', ()=>{ card.style.transform=''; });
});

// ---------- animated counters ----------
const counters = document.querySelectorAll('.stat-num');
const cio = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const el = entry.target;
      const target = parseInt(el.dataset.count,10);
      const suffix = el.dataset.suffix || '';
      let cur = 0;
      const step = Math.max(1, Math.round(target/60));
      const tick = ()=>{
        cur += step;
        if(cur >= target){ el.textContent = target + suffix; return; }
        el.textContent = cur + suffix;
        requestAnimationFrame(tick);
      };
      tick();
      cio.unobserve(el);
    }
  });
}, {threshold:0.6});
counters.forEach(el=> cio.observe(el));

// ---------- contact form (home page inline version) ----------
document.getElementById('contactForm')?.addEventListener('submit', function(e){
  e.preventDefault();
  const btn = this.querySelector('.submit-btn');
  const original = btn.innerHTML;
  btn.innerHTML = 'تم الإرسال بنجاح ✓';
  btn.style.background = 'linear-gradient(135deg,#10B981,#06B6D4)';
  setTimeout(()=>{ btn.innerHTML = original; btn.style.background=''; this.reset(); }, 2600);
});

// ---------- hero photo parallax on scroll ----------
const heroPhoto = document.getElementById('heroPhoto');
if(heroPhoto){
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    const scale = 1.08 + Math.min(y, 600) * 0.00012;
    const shift = Math.min(y, 600) * 0.04;
    heroPhoto.style.transform = `scale(${scale}) translateY(${shift}px)`;
  }, {passive:true});
}

const heroSection = document.querySelector('.hero');
const shapes = document.querySelectorAll('.float-shape');
if(heroSection){
  heroSection.addEventListener('mousemove', e=>{
    const {clientX, clientY} = e;
    const cx = window.innerWidth/2, cy = window.innerHeight/2;
    const dx = (clientX-cx)/cx, dy = (clientY-cy)/cy;
    shapes.forEach((s,i)=>{
      const factor = (i+1)*10;
      s.style.transform = `translate(${dx*factor}px, ${dy*factor}px)`;
    });
  });
}