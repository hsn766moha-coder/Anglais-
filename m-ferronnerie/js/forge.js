/* Portail forgé : géométrie générée, aux dimensions de l'écran. */
window.Forge = (() => {
  const f = n => Math.round(n * 10) / 10;
  /* Volute : courbure croissante vers les extrémités, comme un fer roulé à chaud. */
  function volute({ s = 1, c = 1, tours = 1.35, n = 2.4, cx, cy, w, h, rot = 0, miroir = false }) {
    const N = 120, pts = []; let a = 0, x = 0, y = 0; const k = tours * 2 * Math.PI * (n + 1);
    for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1; pts.push([x, y]); const q = k * Math.abs(t) ** n * (t < 0 ? 1 : s === -1 ? -1 : 1) * c; a += q / N * 2; x += Math.cos(a) / N; y += Math.sin(a) / N; }
    /* aligne l'axe principal sur la verticale */
    const m = pts[N / 2], m2 = pts[N / 2 + 1], dir = Math.atan2(m2[1] - m[1], m2[0] - m[0]) - Math.PI / 2 - rot;
    let P = pts.map(([X, Y]) => [X * Math.cos(-dir) - Y * Math.sin(-dir), X * Math.sin(-dir) + Y * Math.cos(-dir)]);
    if (miroir) P = P.map(([X, Y]) => [-X, Y]);
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    P = P.map(([X, Y]) => [cx + (X - (x0 + x1) / 2) / (x1 - x0) * w, cy + (Y - (y0 + y1) / 2) / (y1 - y0) * h]);
    let d = `M${f(P[0][0])} ${f(P[0][1])}`;
    for (let i = 1; i < N; i++) d += `Q${f(P[i][0])} ${f(P[i][1])} ${f((P[i][0] + P[i + 1][0]) / 2)} ${f((P[i][1] + P[i + 1][1]) / 2)}`;
    return d;
  }
  const lance = (x, y, e = 1) => `M${f(x)} ${f(y - 34 * e)}C${f(x + 3 * e)} ${f(y - 22 * e)} ${f(x + 10 * e)} ${f(y - 16 * e)} ${f(x)} ${f(y)}C${f(x - 10 * e)} ${f(y - 16 * e)} ${f(x - 3 * e)} ${f(y - 22 * e)} ${f(x)} ${f(y - 34 * e)}Z`;

  function construire(hote, W, H, pleinLarge, mobile) {
    /* unités = pixels CSS ; x mesuré depuis l'axe central */
    const D = W / 2, e = mobile ? .62 : Math.max(.7, Math.min(1.1, W / 1000)), fleche = H * .2, tete = 46 * e;
    const arc = x => tete + fleche * (1 - Math.cos(Math.min(1, Math.abs(x) / D) * Math.PI)) / 2;
    const bas = H - 12 * e, r2 = H - H * .25, r1 = r2 - 26 * e, R = mobile ? D * .47 : Math.min(D * .4, H * .255), my = (arc(0) + r1) / 2 + 6 * e;
    const couches = { h: '', f: '', p: '', r: '' };
    const trait = (d, ep, dl) => { const st = `style="--d:${f(dl) / 1}s"`; couches.h += `<path class="h" pathLength="1" ${st} stroke-width="${f(ep * 3.4)}" d="${d}"/>`; couches.f += `<path class="f" pathLength="1" ${st} stroke-width="${f(ep)}" d="${d}"/>`; couches.r += `<path class="r" stroke-width="${f(Math.max(.8, ep * .22))}" transform="translate(${f(-ep * .24)} ${f(-ep * .2)})" d="${d}"/>`; };
    const plein = (d, dl) => couches.p += `<path class="plein" style="--d:${dl.toFixed(2)}s" d="${d}"/>`;
    const gros = 11 * e, fin = 5.4 * e, vol = 4.6 * e;
    /* cadre d'un vantail (côté droit : x de 0 à D), dessiné deux fois en miroir */
    const poly = (off, x0 = 3, x1 = D) => { let d = ''; for (let i = 0; i <= 24; i++) { const x = x0 + (x1 - x0) * i / 24; d += (i ? 'L' : 'M') + f(x) + ' ' + f(arc(x) + off); } return d; };
    trait(`M${f(5 * e)} ${bas}V${f(arc(0))}`, gros * .8, .05); trait(`M${f(D - 5 * e)} ${bas}V${f(arc(D))}`, gros, .05);
    trait(poly(0), gros, .15); trait(poly(24 * e), fin, .25);
    trait(`M3 ${f(bas)}H${f(D)}`, gros, .1); trait(`M3 ${f(r1)}H${f(D)}`, fin * 1.2, .3); trait(`M3 ${f(r2)}H${f(D)}`, fin * 1.2, .35);
    const nb = Math.round(D / (mobile ? 25 : 50 * e)), pas = D / nb;
    for (let i = 1; i < nb; i++) {
      const x = i * pas, y = arc(x), dl = .3 + i / nb * .5;
      if (x < R + 8 * e) { const q = Math.sqrt(Math.max(0, (R + 4 * e) ** 2 - x * x)); if (my - q > y + 30 * e) trait(`M${f(x)} ${f(y)}V${f(my - q)}`, fin, dl); if (my + q < r1 - 4) trait(`M${f(x)} ${f(my + q)}V${f(r1)}`, fin, dl); }
      else { trait(`M${f(x)} ${f(y)}V${f(r1)}`, fin, dl); const b = f(y + (r1 - y) * .5); plein(`M${f(x - 7 * e)} ${b}a${f(7 * e)} ${f(5 * e)} 0 1 0 ${f(14 * e)} 0a${f(7 * e)} ${f(5 * e)} 0 1 0 ${f(-14 * e)} 0`, dl); }
      plein(lance(x, y - 3 * e, e), dl);
    }
    /* frise basse : volutes en S */
    const nf = Math.max(3, Math.round(D / (mobile ? 46 : 92 * e))), pf = D / nf, hf = bas - r2;
    for (let i = 0; i < nf; i++) { const cx = (i + .5) * pf; trait(volute({ s: -1, cx, cy: r2 + hf / 2, w: pf * .72, h: hf * .8, tours: 1.15, miroir: i % 2 }), vol, .5 + i * .07); if (i) trait(`M${f(i * pf)} ${f(r2)}V${f(bas)}`, fin, .45 + i * .05); }
    /* volutes hautes, entre les barreaux */
    for (let i = Math.ceil((R + 14 * e) / pas); i < nb - .5; i++) { const cx = (i + .5) * pas, y = arc(cx) + 24 * e, hh = (r1 - y) * .34; trait(volute({ s: -1, cx, cy: y + hh / 2 + 8 * e, w: pas * .74, h: hh, tours: 1.1, miroir: i % 2 }), vol * .9, .7 + i * .05); trait(volute({ s: -1, cx, cy: r1 - hh / 2 - 8 * e, w: pas * .74, h: hh, tours: 1.1, miroir: !(i % 2) }), vol * .9, .8 + i * .05); }
    /* médaillon : un demi-cercle par vantail */
    const demi = r => `M0 ${f(my - r)}A${f(r)} ${f(r)} 0 0 1 0 ${f(my + r)}`;
    trait(demi(R), gros * .8, .55); trait(demi(R - 15 * e), fin, .65); plein(`${demi(R - 15 * e)}Z`, .75);
    /* couronne au-dessus du cintre */
    const ch = 44 * e; trait(volute({ s: 1, c: 1, cx: 34 * e, cy: arc(0) - ch * .42, w: 54 * e, h: ch * .8, rot: Math.PI / 2, tours: .95 }), vol * .9, .9);
    plein(lance(0, arc(0) + 2 * e, 1.75 * e), .95);

    const mw = (R - 15 * e) * 1.56, M = cote => `<g class="mono" transform="translate(${cote * 0} ${f(my)}) scale(${(mw / 200).toFixed(3)})">${document.querySelector('#m path').outerHTML.replace('fill="currentColor"', '')}</g>`;
    const gx = (pleinLarge - W) / 2;
    const vant = cote => `<svg class="vant ${cote < 0 ? 'vg' : 'vd'}" width="${f(D)}" height="${f(H)}" viewBox="${cote < 0 ? -f(D) : 0} 0 ${f(D)} ${f(H)}" style="left:${f(cote < 0 ? gx : gx + D)}px;bottom:0;transform-origin:${cote < 0 ? '0' : '100%'} 50%"><defs><clipPath id="cp${cote}"><rect x="${cote < 0 ? -D : 0}" y="0" width="${f(D)}" height="${f(H)}"/></clipPath></defs><g transform="scale(${cote} 1)">${couches.h}${couches.f}${couches.p}${couches.r}</g><g clip-path="url(#cp${cote})">${M(cote)}</g></svg>`;

    /* clôture de chaque côté, comme sur le logo */
    const vantaux = vant(-1) + vant(1); couches.h = couches.f = couches.p = couches.r = '';
    const L = gx + 4, hc = H * .62, top = H - hc, pc = 42 * e;
    trait(`M${f(7 * e)} ${f(H)}V${f(arc(D) - 22 * e)}`, gros * 1.7, .1); plein(`M0 ${f(arc(D) - 30 * e)}a${f(8 * e)} ${f(8 * e)} 0 1 0 ${f(15 * e)} 0a${f(8 * e)} ${f(8 * e)} 0 1 0 ${f(-15 * e)} 0`, .5); plein(lance(7.5 * e, arc(D) - 32 * e, .9 * e), .5);
    if (L > 30) {
      trait(`M${f(14 * e)} ${f(top)}H${f(L + 20)}`, gros * .8, .5); trait(`M${f(14 * e)} ${f(top + 62 * e)}H${f(L + 20)}`, fin, .6); trait(`M${f(14 * e)} ${f(H - 14 * e)}H${f(L + 20)}`, gros * .8, .5);
      for (let i = 1; 14 * e + i * pc < L + 30; i++) { const x = 14 * e + i * pc; trait(`M${f(x)} ${f(top)}V${f(H - 14 * e)}`, fin, .6 + i * .05); if (i % 2) trait(volute({ s: -1, cx: x, cy: top + 31 * e, w: 30 * e, h: 48 * e, tours: 1, miroir: i % 4 > 1 }), vol * .8, .8 + i * .05); }
    }
    const clot = cote => `<svg class="clot ${cote < 0 ? 'cg' : 'cd'}" width="${f(Math.max(20, L))}" height="${f(H)}" viewBox="0 0 ${f(Math.max(20, L))} ${f(H)}" style="bottom:0;${cote < 0 ? 'right' : 'left'}:${f(gx + W - 2)}px"><g ${cote < 0 ? `transform="translate(${f(Math.max(20, L))} 0) scale(-1 1)"` : ''}>${couches.h}${couches.f}${couches.p}${couches.r}</g></svg>`;
    hote.innerHTML = clot(-1) + clot(1) + vantaux;
    return { D, gx, arc };
  }
  return { construire };
})();
