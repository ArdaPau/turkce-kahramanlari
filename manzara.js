"use strict";
// Haritadaki sekiz bölgenin manzaraları (TEMALAR sırasıyla). Düello sahnesinin arkasında da kullanılır.
// Hepsi 400x260 boyutunda, zemin en altta.
const MANZARA = (() => {
  const agac = (x, y, s = 1, renk = "#4f9d5b") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0V-40H6V0Z" fill="#8a5a3a"/><circle cy="-66" r="36" fill="${renk}"/><circle cx="-24" cy="-48" r="22" fill="${renk}"/><circle cx="24" cy="-48" r="22" fill="${renk}"/></g>`;
  const cam = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0V-18H5V0Z" fill="#8a5a3a"/><path d="M-34 -14L0 -70L34 -14ZM-27 -46L0 -96L27 -46Z" fill="#3f8450"/></g>`;
  const cicek = (x, y, renk, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-34M0 -8Q-14 -10 -15 -24M0 -8Q14 -10 15 -24" stroke="#3f8450" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-13 -58L-6 -48L0 -60L6 -48L13 -58V-42A13 13 0 0 1 -13 -42Z" fill="${renk}"/></g>`;
  const yildiz = (x, y, r, renk = "#ffc83d", aci = -90) => `<path fill="${renk}" d="M${Array.from({ length: 10 }, (_, i) => {
    const a = (aci + i * 36) * Math.PI / 180, u = i % 2 ? r * .4 : r;
    return `${(x + u * Math.cos(a)).toFixed(1)} ${(y + u * Math.sin(a)).toFixed(1)}`;
  }).join("L")}Z"/>`;
  const bayrak = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-3 0H3V110H-3Z" fill="#8a5a3a"/><path d="M3 0H75V48H3Z" fill="#e30a17"/><circle cx="27" cy="24" r="12" fill="#fff"/><circle cx="30" cy="24" r="9.6" fill="#e30a17"/>${yildiz(42.4, 24, 6, "#fff", 180)}</g>`;
  const tepe = (renk, y = 215) => `<path class="tepe" d="M0 260Q200 ${y * 2 - 260} 400 260Z" fill="${renk}"/>`;
  const cadir = (x, y, s, renk) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0V-48H60V0Z" fill="#fff4dc"/><path d="M-72 -46Q-20 -70 0 -112Q20 -70 72 -46Z" fill="${renk}"/><path d="M-60 -36H60V-26H-60Z" fill="${renk}"/><path d="M-17 0V-24Q0 -44 17 -24V0Z" fill="#6b3a22"/><path d="M-2 -108V-140H2V-108Z" fill="#6b3a22"/><path d="M2 -140L30 -131L2 -122Z" fill="#ffc83d"/></g>`;
  const kitap = (x, y, en, renk) => `<path d="M${x} ${y}h${en}v30h${-en}Z" fill="${renk}"/><path d="M${x + 12} ${y + 6}h${en - 12}v18h${12 - en}Z" fill="#fff4dc"/>`;

  return [
    // 1. Çiçek bahçesi
    tepe("#8fd0a4") + agac(105, 245, 1.5) + cicek(190, 248, "#e8604f", 1.1) + cicek(232, 240, "#ffc83d", 1.3) + cicek(275, 248, "#e8604f") + cicek(316, 253, "#f49ab0", 1.1) + cicek(38, 258, "#ffc83d", .9),
    // 2. Kale ve bayrak
    tepe("#e2a59c", 200) + bayrak(196, 14) + `<path d="M90 236V118h18v14h16v-14h18v14h16v-14h18v14h48v-14h18v14h16v-14h18v14h16v-14h18V236Z" fill="#c98f7d"/><path d="M70 240V96h16v14h16V96h16v144ZM282 240V96h16v14h16V96h16v144Z" fill="#b57a69"/><path d="M178 238V190Q200 160 222 190V238Z" fill="#7a4a3d"/><path d="M90 130h8v24h-8ZM302 130h8v24h-8Z" fill="#7a4a3d"/>`,
    // 3. Dağlar ve çamlar
    `<path d="M20 250L150 50L280 250Z" fill="#8fa9a0"/><path d="M116 102L150 50L184 102L166 94L150 112L134 94Z" fill="#fff"/><path d="M170 250L280 96L390 250Z" fill="#a6bdb2"/><path d="M254 133L280 96L306 133L292 128L280 142L268 128Z" fill="#fff"/>` + tepe("#9cc06c") + cam(70, 246, 1.05) + cam(122, 252, .8) + cam(318, 246, 1.15) + cam(368, 254, .8),
    // 4. Kitap dağı
    tepe("#e6c583") + kitap(95, 210, 210, "#b0413a") + kitap(115, 180, 175, "#2b7fb8") + kitap(100, 150, 190, "#2f9e6e") + kitap(135, 120, 140, "#7a56a8")
      + `<path d="M205 116Q165 92 130 102V56Q165 46 205 70Q245 46 280 56V102Q245 92 205 116Z" fill="#fff"/><path d="M203 70h4v46h-4Z" fill="#e0cfa8"/><path d="M144 70Q168 66 190 78M144 84Q168 80 190 92M266 70Q242 66 220 78M266 84Q242 80 220 92" stroke="#b9a98a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    // 5. Deniz ve gemi
    `<path d="M196 40h8v150h-8Z" fill="#8a5a3a"/><path d="M190 52Q92 96 100 168H190Z" fill="#fff"/><path d="M212 62Q296 104 288 168H212Z" fill="#ffe2ad"/><path d="M204 22L250 34L204 48Z" fill="#e8604f"/><path d="M84 180H316Q302 236 262 240H140Q98 236 84 180Z" fill="#a8652f"/><path d="M84 180H316L312 194H88Z" fill="#ffc83d"/><path d="M0 226Q25 206 50 226T100 226T150 226T200 226T250 226T300 226T350 226T400 226V260H0Z" fill="#3f97cf"/><path d="M0 244Q25 226 50 244T100 244T150 244T200 244T250 244T300 244T350 244T400 244V260H0Z" fill="#2b7fb8"/>`,
    // 6. Gözlemevi
    tepe("#a5b0e6") + `<path d="M112 240V150H258V240Z" fill="#fff"/><path d="M100 152A85 85 0 0 1 270 152Z" fill="#6b7ddb"/><path d="M196 100L300 44L314 70L212 128Z" fill="#ffc83d"/><path d="M296 40L312 32L328 64L314 74Z" fill="#e59f1b"/><path d="M168 240V200Q185 180 202 200V240Z" fill="#4b5fc1"/><path d="M100 150H270V162H100Z" fill="#4b5fc1"/>`
      + yildiz(60, 60, 15) + yildiz(120, 26, 9) + yildiz(352, 130, 12) + `<circle cx="36" cy="140" r="20" fill="#f2a65a"/><ellipse cx="36" cy="140" rx="34" ry="8" fill="none" stroke="#fff" stroke-width="5" transform="rotate(-18 36 140)"/>`,
    // 7. Oba çadırları
    tepe("#dfb083") + cadir(92, 240, .85, "#2f8f8f") + cadir(316, 242, .8, "#2b7fb8") + cadir(204, 248, 1.25, "#c8453b"),
    // 8. Taç kapı ve terazi
    tepe("#93d0cb") + `<path d="M92 244V92H308V244Z" fill="#f3e3c0"/><path d="M80 78H320V98H80Z" fill="#1f8a8a"/><path d="M142 244V168Q200 82 258 168V244Z" fill="#1f8a8a"/><path d="M158 244V176Q200 112 242 176V244Z" fill="#7a4a3d"/><path d="M52 246V70L72 34L92 70V246ZM308 246V70L328 34L348 70V246Z" fill="#e5cf9f"/><path d="M48 72L72 22L96 72ZM304 72L328 22L352 72Z" fill="#1f8a8a"/><path d="M198 22h4v54h-4ZM164 32H236" stroke="#d89a12" stroke-width="5" stroke-linecap="round"/><path d="M150 54H178A14 14 0 0 1 150 54ZM222 54H250A14 14 0 0 1 222 54Z" fill="#d89a12"/><path d="M164 32L151 54M164 32L177 54M236 32L223 54M236 32L249 54" stroke="#d89a12" stroke-width="3"/>`
  ].map(ic => `<svg class="manzara" viewBox="0 0 400 260" aria-hidden="true">${ic}</svg>`);
})();
