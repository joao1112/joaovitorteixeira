/* As peças interativas, uma por tipo de projeto. O tipo é escolhido em dados.js (vivo.tipo).
   edicoes  feed  livro  filmes  formas  cores  lupa */
window.PECAS = (() => {
'use strict';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const dica = (t) => `<p class="p-dica">${esc(t)}</p>`;
/* arrasto comum a várias peças */
function arrasta(el, { comeca, move, solta }) {
  let a = null;
  el.addEventListener('pointerdown', (e) => { if (e.button) return; a = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; if (comeca && comeca(e) === false) { a = null; return; } try { el.setPointerCapture(e.pointerId); } catch {} });
  el.addEventListener('pointermove', (e) => { if (!a) return; a.dx = e.clientX - a.x; a.dy = e.clientY - a.y; move(a.dx, a.dy, e); });
  const f = (e) => { if (!a) return; const b = a; a = null; solta && solta(b.dx, b.dy, e); };
  el.addEventListener('pointerup', f); el.addEventListener('pointercancel', f);
}
const T = {};

/* duas edições do mesmo evento, uma por baixo da outra */
T.edicoes = (el, v) => {
  el.innerHTML = `<div class="ed"><img src="${esc(v.b.src)}" alt="${esc(v.b.alt)}" draggable="false"><img class="ed-a" src="${esc(v.a.src)}" alt="${esc(v.a.alt)}" draggable="false"><i aria-hidden="true"></i><input type="range" min="0" max="100" step="0.1" value="${v.inicio || 50}" aria-label="Comparar as edições de ${esc(v.a.nome)} e ${esc(v.b.nome)}"></div><p class="ed-n" aria-hidden="true"><b>${esc(v.a.nome)}</b><b>${esc(v.b.nome)}</b></p>${dica(v.dica)}`;
  const c = $('.ed', el), r = $('input', el), n = $$('.ed-n b', el);
  const poe = () => { const k = +r.value; c.style.setProperty('--k', k + '%'); n[0].style.opacity = lim(k / 40, .2); n[1].style.opacity = lim((100 - k) / 40, .2); };
  r.addEventListener('input', poe); poe();
};

/* mural de posts e fotos: clique para abrir, setas para passar, link para o Instagram */
T.feed = (el, v, p, curto) => {
  const L = v.posts, ver = curto ? L.slice(0, v.curto || 4) : L;
  el.innerHTML = `<ul class="fd">${ver.map((q, i) => `<li class="${q.largo ? 'lg' : ''}"><button type="button" data-n="${i}" aria-label="Ampliar: ${esc(q.alt)}"><img src="${esc(q.src)}" alt="" loading="lazy"></button></li>`).join('')}</ul>${dica(v.dica)}
  <dialog class="fd-d" aria-label="Posts de ${esc(p.nome)}"><div class="fd-c"><img alt=""><div><p class="fd-t"></p><a class="bt" target="_blank" rel="noopener">Ver este post no Instagram</a><p class="fd-b"><button type="button" data-d="-1">Anterior</button><button type="button" data-d="1">Próximo</button><button type="button" data-x>Fechar</button></p></div></div></dialog>`;
  const d = $('dialog', el); let n = 0;
  const mostra = (k) => { n = (k + L.length) % L.length; const q = L[n], im = $('.fd-c img', d); im.src = q.src; im.alt = q.alt; $('.fd-t', d).textContent = q.legenda; const a = $('a.bt', d); a.href = 'https://www.instagram.com/p/' + q.id + '/'; if (!calmo()) im.animate([{ transform: 'rotate(-3deg) scale(1.05)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.15,1)' }); };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-n]'), s = e.target.closest('[data-d]'); if (b) { mostra(+b.dataset.n); d.showModal(); } else if (s) mostra(n + +s.dataset.d); else if (e.target === d || e.target.closest('[data-x]')) d.close(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') mostra(n + 1); if (e.key === 'ArrowLeft') mostra(n - 1); if (e.key === 'Escape') e.stopPropagation(); });
};

/* livro em três dimensões, com frente, lombada e verso */
T.livro = (el, v) => {
  el.innerHTML = `<div class="lv-p" tabindex="0" role="group" aria-label="${esc(v.alt)} Use as setas para girar."><div class="lv"><img class="f" src="${esc(v.frente)}" alt="" draggable="false"><img class="v" src="${esc(v.verso)}" alt="" draggable="false"><img class="l" src="${esc(v.lombada)}" alt="" draggable="false"><u class="r"></u><u class="t"></u><u class="b"></u></div></div><div class="p-linha">${dica(v.dica)}<button type="button" class="bt">Ver a contracapa</button></div>`;
  const o = $('.lv', el), bt = $('.bt', el), palco = $('.lv-p', el); let y = 28, x = -4, y0, x0, vy = 0, alvo = 28, raf = 0, leva = false;
  const pinta = () => { o.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`; const k = ((y % 360) + 360) % 360, tr = k > 90 && k < 270; bt.textContent = tr ? 'Ver a capa' : 'Ver a contracapa'; bt.dataset.tr = tr ? 1 : ''; };
  const passo = () => { raf = 0; if (leva) return; vy = (vy + (alvo - y) * .02) * .84; y += vy; x += (-4 - x) * .1; pinta(); if (Math.abs(vy) + Math.abs(alvo - y) > .05) raf = requestAnimationFrame(passo); };
  const anda = () => { if (calmo()) { y = alvo; x = -4; return pinta(); } if (!raf) raf = requestAnimationFrame(passo); };
  arrasta(palco, { comeca: () => { leva = true; y0 = y; x0 = x; }, move: (dx, dy) => { const n = y0 + dx * .55; vy = n - y; y = n; x = lim(x0 - dy * .12, -24, 16); pinta(); }, solta: (dx) => { leva = false; if (Math.abs(dx) < 4) alvo = y0 + 180; else alvo = Math.round((y + vy * 6 - 28) / 180) * 180 + 28; anda(); } });
  bt.onclick = () => { alvo += 180; anda(); };
  palco.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); alvo += e.key === 'ArrowRight' ? 60 : -60; anda(); } });
  pinta();
};

/* vídeos verticais: cada tira guarda 8 quadros. Passam sozinhos; com o mouse, você corre o vídeo. O clique abre o reel */
T.filmes = (el, v) => {
  el.innerHTML = `<ul class="fi"><li class="fi-m"><img src="${esc(v.marca)}" alt="${esc(v.alt)}"></li>${v.videos.map((q) => `<li><a href="https://www.instagram.com/reel/${esc(q.id)}/" target="_blank" rel="noopener" aria-label="${esc(q.titulo)}. Assistir no Instagram"><span class="fi-q" style="background-image:url('${esc(q.tira)}')"><i></i></span><strong>${esc(q.titulo)}</strong><span>${esc(q.nota)}</span></a></li>`).join('')}</ul>${dica(v.dica)}`;
  const Q = $$('.fi-q', el).map((e, i) => ({ e, n: 0, t: i * 260, na: false }));
  const poe = (o, n) => { o.n = n; o.e.style.backgroundPosition = `${n / 7 * 100}% 0`; o.e.style.setProperty('--k', (n + 1) / 8); };
  Q.forEach((o) => { poe(o, 0); const a = o.e.parentElement; a.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const c = o.e.getBoundingClientRect(); o.na = true; poe(o, Math.floor(lim((e.clientX - c.left) / c.width, 0, .999) * 8)); }); a.addEventListener('pointerleave', () => { o.na = false; }); });
  if (calmo()) return;
  let ve = false; new IntersectionObserver((x) => { ve = x[0].isIntersecting; }, { threshold: .2 }).observe(el);
  const h = setInterval(() => { if (!el.isConnected) return clearInterval(h); if (!ve || document.hidden || el.closest('.fora')) return; for (const o of Q) { if (o.na) continue; o.t += 130; if (o.t >= 1300) { o.t = 0; poe(o, (o.n + 1) % 8); } } }, 130);
};

/* formas soltas da marca para arrastar em volta do logotipo */
T.formas = (el, v) => {
  const F = v.formas;
  el.innerHTML = `<div class="fm" style="background:${esc(v.fundo)}"><img class="fm-l" src="${esc(v.logo)}" alt="${esc(v.alt)}" draggable="false">${F.map((f, i) => `<img class="fm-f" data-i="${i}" src="${esc(f.src)}" alt="" draggable="false" style="--w:${f.w}">`).join('')}</div><div class="p-linha">${dica(v.dica)}<button type="button" class="bt">Embaralhar</button></div>`;
  const q = $('.fm', el), E = $$('.fm-f', q).map((e, i) => ({ e, x: F[i].x, y: F[i].y, r: F[i].r, vx: 0, vy: 0, vr: 0 })); let raf = 0, topo = 5;
  const pinta = (o) => { o.e.style.left = o.x + '%'; o.e.style.top = o.y + '%'; o.e.style.transform = `translate(-50%,-50%) rotate(${o.r}deg) scale(${o.na ? 1.12 : 1})`; };
  const passo = () => { raf = 0; let vivo = false; for (const o of E) { if (o.na) continue; if (Math.abs(o.vx) + Math.abs(o.vy) + Math.abs(o.vr) < .03) continue; vivo = true; o.x += o.vx; o.y += o.vy; o.r += o.vr; if (o.x < 5 || o.x > 95) { o.vx *= -.8; o.x = lim(o.x, 5, 95); } if (o.y < 8 || o.y > 92) { o.vy *= -.8; o.y = lim(o.y, 8, 92); } o.vx *= .95; o.vy *= .95; o.vr *= .95; pinta(o); } if (vivo && q.isConnected) raf = requestAnimationFrame(passo); };
  const anda = () => { if (!raf) raf = requestAnimationFrame(passo); };
  E.forEach((o) => { let x0, y0, ux, uy; pinta(o);
    arrasta(o.e, { comeca: () => { o.na = true; x0 = ux = o.x; y0 = uy = o.y; o.vx = o.vy = 0; o.e.style.zIndex = ++topo; pinta(o); }, move: (dx, dy) => { const W = q.clientWidth, H = q.clientHeight; ux = o.x; uy = o.y; o.x = lim(x0 + dx / W * 100, 2, 98); o.y = lim(y0 + dy / H * 100, 3, 97); o.r += (o.x - ux) * 1.6; pinta(o); }, solta: (dx, dy) => { o.na = false; if (calmo()) return pinta(o); if (Math.abs(dx) + Math.abs(dy) < 5) o.vr = 18; else { o.vx = lim(o.x - ux, -3, 3); o.vy = lim(o.y - uy, -4, 4); o.vr = o.vx * 2; } pinta(o); anda(); } }); });
  $('.bt', el).onclick = () => { E.forEach((o) => { if (calmo()) { o.x = 8 + Math.random() * 84; o.y = 10 + Math.random() * 80; return pinta(o); } o.vx = (Math.random() - .5) * 5; o.vy = (Math.random() - .5) * 6; o.vr = (Math.random() - .5) * 26; }); anda(); };
};

/* versões de cor da marca; no fundo de luz, o degradê segue o mouse */
T.cores = (el, v) => {
  const M = v.marcas, C = v.fundos; let m = 0, c = 0;
  el.innerHTML = `<div class="cr"><img alt="" draggable="false"></div><div class="p-linha cr-b"><p role="group" aria-label="Fundo">${C.map((f, i) => `<button type="button" class="am" data-c="${i}" style="--c:${esc(f.amostra)}" aria-label="${esc(f.nome)}" title="${esc(f.nome)}"></button>`).join('')}</p><p role="group" aria-label="Versão da marca">${M.map((f, i) => `<button type="button" class="op" data-m="${i}">${esc(f.nome)}</button>`).join('')}</p></div>${dica(v.dica)}`;
  const q = $('.cr', el), im = $('img', q);
  const poe = () => { const f = C[c]; q.style.background = f.luz ? `radial-gradient(circle at var(--x,96%) var(--y,98%),${f.luz[0]} 0,${f.luz[1]} 42%,${f.luz[2]} 78%)` : f.cor; im.src = M[m][f.tinta]; im.alt = `${v.alt}, versão ${M[m].nome.toLowerCase()} em fundo ${f.nome.toLowerCase()}`; im.className = m ? 'ic' : ''; $$('[data-c]', el).forEach((b, i) => b.setAttribute('aria-pressed', i === c)); $$('[data-m]', el).forEach((b, i) => b.setAttribute('aria-pressed', i === m)); };
  el.addEventListener('click', (e) => { const a = e.target.closest('[data-c]'), b = e.target.closest('[data-m]'); if (a) c = +a.dataset.c; else if (b) m = +b.dataset.m; else if (e.target.closest('.cr')) { c = (c + 1) % C.length; if (!c) m = (m + 1) % M.length; } else return; poe(); });
  q.addEventListener('pointermove', (e) => { if (calmo()) return; const r = q.getBoundingClientRect(); q.style.setProperty('--x', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); q.style.setProperty('--y', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });
  poe();
};

/* lente de aumento sobre a aplicação */
T.lupa = (el, v) => {
  el.innerHTML = `<div class="lp"><img src="${esc(v.src)}" alt="${esc(v.alt)}" draggable="false"><b aria-hidden="true"></b></div>${dica(v.dica)}`;
  const q = $('.lp', el), l = $('b', q), im = $('img', q), Z = 2.3;
  const poe = (x, y) => { const W = q.clientWidth, H = q.clientHeight, d = l.offsetWidth / 2, nw = im.naturalWidth || 3, nh = im.naturalHeight || 2, k = Math.max(W / nw, H / nh), bw = nw * k, bh = nh * k; l.style.transform = `translate(${x - d}px,${y - d}px)`; l.style.backgroundSize = `${bw * Z}px ${bh * Z}px`; l.style.backgroundPosition = `${-((x + (bw - W) / 2) * Z - d)}px ${-((y + (bh - H) / 2) * Z - d)}px`; };
  l.style.backgroundImage = `url("${v.src}")`;
  const meio = () => poe(q.clientWidth * v.x, q.clientHeight * v.y);
  q.addEventListener('pointermove', (e) => { const r = q.getBoundingClientRect(); poe(e.clientX - r.left, e.clientY - r.top); }); q.addEventListener('pointerdown', (e) => { const r = q.getBoundingClientRect(); poe(e.clientX - r.left, e.clientY - r.top); });
  q.addEventListener('pointerleave', meio); im.addEventListener('load', meio); new ResizeObserver(meio).observe(q);
};

return (el, p, curto) => { el.classList.add('vivo', 'v-' + p.vivo.tipo); T[p.vivo.tipo](el, p.vivo, p, curto); };
})();
