// 전시 작품 자리에 들어가는 그림. 모두 여기서 그린 것이라 다른 곳의 사진을 쓰지 않는다.
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const ridge = (r, w, base, amp, n) => {
  const k = [1, 2.3, 4.7, 9.1].map((f, i) => [f, r() * 6.28, amp / (1 + i * 1.25)]);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [t * w, base + k.reduce((a, [f, p, m]) => a + Math.sin(t * f * 3.1 + p) * m, 0)];
  });
};
const smooth = (p) => {
  let d = `M${p[0].map((v) => v.toFixed(1))}`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${p[i].map((v) => v.toFixed(1))} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)},${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`;
  return `${d}L${p.at(-1).map((v) => v.toFixed(1))}`;
};
const mixHex = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
let uid = 0;
const grad = (stops, x2 = 0, y2 = 1) => { const id = `g${++uid}`; return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`]; };

const ART = {
  // 저녁 호수. 산 그림자가 물에 비친다.
  lake(w, h, seed = 11) {
    const r = rnd(seed), sky = grad([[0, "#5f7f9c"], [0.5, "#b9b7b2"], [0.8, "#ecc597"], [1, "#f3d9b1"]]), sea = grad([[0, "#dcbb95"], [0.35, "#8f9aa3"], [1, "#2f4a60"]]);
    const y = h * 0.6; let o = "", m = "";
    [["#93a0a9", 0.17, 0.055], ["#647b8b", 0.1, 0.06], ["#38536a", 0.035, 0.045]].forEach(([c, up, amp], i) => {
      const p = ridge(r, w, y - h * up, h * amp, 46);
      o += `<path d="${smooth(p)}L${w},${y + 1}L0,${y + 1}Z" fill="${c}"/>`;
      m += `<path d="${smooth(p.map(([a, b]) => [a, y + (y - b) * 0.8]))}L${w},${y}L0,${y}Z" fill="${mixHex(c, "#4c6274", 0.45)}" opacity="${0.5 + i * 0.1}"/>`;
    });
    let s = "";
    for (let i = 0; i < 26; i++) { const t = i / 26, yy = y + (h - y) * (0.05 + t * t * 0.95), l = w * (0.03 + r() * 0.1) * (0.5 + t); s += `<rect x="${(w * 0.69 + (r() - 0.5) * w * 0.22 * (0.35 + t) - l / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${l.toFixed(1)}" height="${(h * 0.004 * (0.6 + t)).toFixed(2)}" rx="1" fill="#f8dcb0" opacity="${(0.62 - t * 0.38).toFixed(2)}"/>`; }
    return `<defs>${sky[1]}${sea[1]}</defs><rect width="${w}" height="${h}" fill="url(#${sky[0]})"/><circle cx="${w * 0.69}" cy="${h * 0.36}" r="${h * 0.062}" fill="#fdeccb"/>${o}<rect y="${y}" width="${w}" height="${h - y}" fill="url(#${sea[0]})"/>${m}${s}`;
  },
  // 안개 낀 능선
  fog(w, h, seed = 23) {
    const r = rnd(seed), sky = grad([[0, "#d9ddd9"], [1, "#f0ebe0"]]); let o = "", d = sky[1];
    for (let i = 0; i < 6; i++) { const t = i / 5, c = mixHex("#c3ccc9", "#23413f", t), g = grad([[0, c], [1, mixHex(c, "#eef0ea", 0.62 - t * 0.45)]]); d += g[1]; o += `<path d="${smooth(ridge(r, w, h * (0.32 + t * 0.52), h * 0.055, 50))}L${w},${h}L0,${h}Z" fill="url(#${g[0]})"/>`; }
    return `<defs>${d}</defs><rect width="${w}" height="${h}" fill="url(#${sky[0]})"/>${o}`;
  },
  // 달 뜬 억새밭
  reed(w, h, seed = 7) {
    const u = Math.min(w, h * 1.1), r = rnd(seed), sky = grad([[0, "#22314a"], [0.62, "#6b6d84"], [1, "#c79a7c"]]); let o = "";
    const N = Math.round(230 * Math.max(1, (w / u) * 1.5));
    for (let i = 0; i < N; i++) {
      const t = i / N, x = (r() * 1.1 - 0.08) * w, y0 = h * (0.86 + t * 0.2), l = (u * 0.55 + h * 0.36) * (0.16 + r() * 0.2) * (0.6 + t * 0.6), b = (0.05 + r() * 0.1) * l + l * 0.12, c = mixHex("#7a5f58", "#e6bf8c", r() * 0.6 + (1 - t) * 0.12);
      o += `<path d="M${x.toFixed(1)},${y0.toFixed(1)}Q${x.toFixed(1)},${(y0 - l * 0.6).toFixed(1)} ${(x + b).toFixed(1)},${(y0 - l).toFixed(1)}" stroke="${c}" stroke-width="${(u * 0.0026).toFixed(2)}" fill="none"/><path d="M${(x + b * 0.62).toFixed(1)},${(y0 - l * 0.8).toFixed(1)}Q${(x + b * 0.8).toFixed(1)},${(y0 - l * 0.96).toFixed(1)} ${(x + b * 1.5).toFixed(1)},${(y0 - l * 1.1).toFixed(1)}" stroke="${mixHex(c, "#f6dcb2", 0.45)}" stroke-width="${(u * 0.0085).toFixed(2)}" stroke-linecap="round" fill="none"/>`;
    }
    return `<defs>${sky[1]}</defs><rect width="${w}" height="${h}" fill="url(#${sky[0]})"/><circle cx="${w * 0.3}" cy="${h * 0.3}" r="${u * 0.075}" fill="#f6ead2"/><path d="${smooth(ridge(r, w, h * 0.74, h * 0.02, 30))}L${w},${h}L0,${h}Z" fill="#4b4450"/>${o}`;
  },
  // 벽에 든 창빛
  window(w, h) {
    const g = grad([[0, "#b9785a"], [1, "#8e5341"]], 1, 1), l = grad([[0, "#ffdfa9"], [1, "#eeaf78"]], 1, 1); let o = "";
    for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) { const x = w * (0.27 + a * 0.235), y = h * (0.17 + b * 0.205), k = w * 0.075; o += `<path d="M${x},${y + a * h * 0.045}l${w * 0.205},${h * 0.04}l${k * 0.3},${h * 0.175}l${-w * 0.205},${-h * 0.04}Z" fill="url(#${l[0]})"/>`; }
    return `<defs>${g[1]}${l[1]}</defs><rect width="${w}" height="${h}" fill="url(#${g[0]})"/>${o}<rect y="${h * 0.88}" width="${w}" height="${h * 0.12}" fill="#5e372e"/>`;
  },
  // 해 질 녘 바다
  sea(w, h, seed = 31) {
    const r = rnd(seed), s = grad([[0, "#e8d9c6"], [0.75, "#e9a98a"], [1, "#d98873"]]), b = grad([[0, "#8a6a77"], [1, "#2c3a52"]]); let o = "";
    for (let i = 0; i < 60; i++) { const t = i / 60, l = w * (0.04 + r() * 0.16) * (0.4 + t); o += `<rect x="${(r() * w - l / 2).toFixed(1)}" y="${(h * (0.565 + t * t * 0.43)).toFixed(1)}" width="${l.toFixed(1)}" height="${(h * 0.0045 * (0.5 + t)).toFixed(2)}" fill="#f0b79a" opacity="${(0.5 - t * 0.35).toFixed(2)}"/>`; }
    return `<defs>${s[1]}${b[1]}</defs><rect width="${w}" height="${h}" fill="url(#${s[0]})"/><path d="M${w * 0.36},${h * 0.56}a${w * 0.14},${w * 0.14} 0 0 1 ${w * 0.28},0Z" fill="#fff0d2"/><rect y="${h * 0.56}" width="${w}" height="${h * 0.44}" fill="url(#${b[0]})"/>${o}`;
  },
  // 은행나무 길
  road(w, h, seed = 5) {
    const r = rnd(seed), s = grad([[0, "#e7ead9"], [1, "#f6e7b8"]]); let o = "";
    const vx = w * 0.52, vy = h * 0.6;
    o += `<path d="M0,${vy}H${w}V${h}H0Z" fill="#cfa646"/><path d="M${vx - w * 0.012},${vy}H${vx + w * 0.012}L${w * 0.86},${h}H${w * 0.14}Z" fill="#8f8c86"/>`;
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
      const t = ((i + 1) / 6) ** 2.1, x = vx + side * (w * 0.025 + t * w * 0.5), base = vy + t * h * 0.3, tr = h * (0.05 + t * 0.34), R = h * (0.04 + t * 0.24);
      o += `<path d="M${x - R * 0.05},${base}h${R * 0.1}l${-R * 0.02},${-tr}h${-R * 0.06}Z" fill="#5b4a37"/>`;
      for (let k = 0; k < 15; k++) { const a = r() * 6.28, q = Math.sqrt(r()); o += `<circle cx="${(x + Math.cos(a) * R * 0.72 * q).toFixed(1)}" cy="${(base - tr - R * 0.25 + Math.sin(a) * R * 0.75 * q).toFixed(1)}" r="${(R * (0.2 + r() * 0.24)).toFixed(1)}" fill="${mixHex("#c98f1f", "#f7d566", r())}"/>`; }
    }
    return `<defs>${s[1]}</defs><rect width="${w}" height="${h}" fill="url(#${s[0]})"/>${o}`;
  },
};
const art = (name, w, h, seed) => `<svg class="art" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[name](w, h, seed)}</svg>`;
document.querySelectorAll("[data-art]").forEach((e) => { const [n, w, h, s] = e.dataset.art.split(" "); e.innerHTML = art(n, +w, +h, s ? +s : undefined); });
