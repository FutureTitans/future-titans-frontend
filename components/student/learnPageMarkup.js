// Learn · "Choose Your Level" — white-glass redesign (from the approved
// Youngpreneurs-Learn-Desktop prototype), with ONE deliberate swap: the prototype's
// own white rail is replaced by the app's current dashboard rail (green/gold, ported
// from app/student/dashboard/_prototype) so navigation stays consistent across the
// student portal. The rail is always visible and expands on hover (its dashboard
// behaviour, unchanged).
//
// Everything is scoped under #yp-learn so nothing leaks into the rest of the app.
// Styling = LEARN_PAGE_STYLE (injected as <style>), markup = buildLearnHtml(),
// behaviour = ./learnPageBehavior.js. The global Navbar + GlobalAIChat are suppressed
// on /student/modules (they already are for GlobalAIChat; Navbar gets a hide line).

import { ssiBandName, ssiBandDots } from '@/lib/ssiBand';

/* =========================================================================
   STYLES
   ========================================================================= */
export const LEARN_PAGE_STYLE = `
#yp-learn{
  --bg:#ffffff; --soft:#f7f8f4; --soft-2:#eef1ea;
  --ink:#0f2a1c; --ink-2:#34493c; --mute:#6b7d71; --faint:#9aa89f;
  --line:rgba(15,42,28,.09); --line-2:rgba(15,42,28,.16);
  --green:#0f2a1c; --green-2:#1b4a31; --green-3:#2f6b48;
  --gold:#d1ad45; --gold-d:#a8852a; --gold-l:#f6ecc8; --gold-xl:#fbf6e4;
  --lime:#d6ff3a; --lime-l:#f1fbc8; --lime-d:#4d6b00; --ok:#1f9d55; --ok-l:#e3f5ea;
  --glass:rgba(255,255,255,.74); --glass-b:rgba(255,255,255,.9);
  --shadow-s:0 1px 2px rgba(15,42,28,.05),0 2px 8px rgba(15,42,28,.04);
  --shadow:0 1px 2px rgba(15,42,28,.04),0 8px 24px -6px rgba(15,42,28,.08),0 24px 60px -20px rgba(15,42,28,.10);
  --shadow-l:0 30px 80px -20px rgba(15,42,28,.25);
  --H:'Saira','Segoe UI',system-ui,sans-serif; --B:'Inter','Segoe UI',system-ui,sans-serif;
  --UI:'Rajdhani','Segoe UI',system-ui,sans-serif;
  --rail:64px; --rail-open:224px; --n:3;
  --ease:cubic-bezier(.2,.8,.2,1); --spring:cubic-bezier(.3,1.4,.5,1);
  /* dashboard rail palette (kept distinct so the page palette can't disturb it) */
  --r-forest:#0e2a1b; --r-forest-2:#0a1e13; --r-forest-grad:linear-gradient(160deg,#123420,#0a1e13);
  --r-gold:#d4af37; --r-gold-l:#e5c872; --r-gold-grad:linear-gradient(135deg,#f5d76e 0%,#d4af37 50%,#b8952e 100%);
  position:relative; isolation:isolate; min-height:100vh; scroll-behavior:smooth;
  font-family:var(--B); color:var(--ink); background:var(--bg); font-size:15px; line-height:1.5;
  -webkit-font-smoothing:antialiased; overflow-x:clip;
}
#yp-learn *{box-sizing:border-box;margin:0;padding:0}
#yp-learn h1,#yp-learn h2,#yp-learn h3,#yp-learn h4{font-family:var(--H);letter-spacing:-.01em;line-height:1.15}
#yp-learn button,#yp-learn input{font:inherit;color:inherit}
#yp-learn button{cursor:pointer}
#yp-learn a{color:inherit;text-decoration:none}
#yp-learn ::selection{background:var(--gold-l)}
#yp-learn :focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#yp-learn .hex{clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%)}
#yp-learn .hexv{clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}

/* background */
#yp-learn .canvas{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;background:#fff}
#yp-learn .canvas::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(15,42,28,.11) 1px,transparent 1.2px);background-size:24px 24px;-webkit-mask-image:radial-gradient(ellipse 80% 70% at 60% 30%,#000 10%,transparent 75%);mask-image:radial-gradient(ellipse 80% 70% at 60% 30%,#000 10%,transparent 75%);opacity:.5}
#yp-learn .blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.55;animation:yl-drift 26s ease-in-out infinite alternate}
#yp-learn .blob.g{width:620px;height:620px;background:radial-gradient(circle,#f3dfa0,transparent 65%);top:-220px;right:4%}
#yp-learn .blob.m{width:560px;height:560px;background:radial-gradient(circle,#d7efdf,transparent 65%);bottom:-240px;left:18%;animation-delay:-9s}
#yp-learn .blob.l{width:300px;height:300px;background:radial-gradient(circle,rgba(214,255,58,.45),transparent 65%);top:38%;right:-80px;animation-delay:-16s;opacity:.35}
@keyframes yl-drift{to{transform:translate(-60px,50px) scale(1.12)}}
#yp-learn #yl-net{position:fixed;inset:0;z-index:0;pointer-events:none}

#yp-learn .glass{background:var(--glass);backdrop-filter:blur(20px) saturate(160%);-webkit-backdrop-filter:blur(20px) saturate(160%);border:1px solid var(--glass-b);box-shadow:var(--shadow);border-radius:24px}
#yp-learn .reveal{opacity:0;translate:0 18px;transition:opacity .6s var(--ease),translate .7s var(--ease)}
#yp-learn .reveal.in{opacity:1;translate:0 0}

/* =========================================================
   LEFT RAIL (ported from the dashboard — green/gold accents)
   ========================================================= */
#yp-learn .rail{position:fixed;left:12px;top:16px;bottom:16px;width:var(--rail);z-index:40;border-radius:20px;display:flex;flex-direction:column;justify-content:space-between;padding:12px 10px;transition:width .45s var(--ease),box-shadow .3s;overflow:hidden;background:var(--glass);backdrop-filter:blur(22px) saturate(170%);-webkit-backdrop-filter:blur(22px) saturate(170%);border:1px solid var(--glass-b);box-shadow:var(--shadow)}
#yp-learn .rail:hover,#yp-learn .rail:focus-within{width:var(--rail-open);box-shadow:var(--shadow-l)}
#yp-learn .rail svg,#yp-learn .dock svg{width:1em;height:1em;flex:none}
#yp-learn .rail nav{display:flex;flex-direction:column;gap:6px}
#yp-learn .rail-link,#yp-learn .rail-cta{position:relative;display:flex;align-items:center;gap:14px;height:44px;padding:0 12px;border-radius:12px;font-family:var(--UI);font-weight:700;font-size:15px;letter-spacing:.04em;color:var(--ink-2);white-space:nowrap;transition:background .25s,color .25s}
#yp-learn .rail-link svg,#yp-learn .rail-cta svg{font-size:20px}
#yp-learn .rail-link span,#yp-learn .rail-cta span{opacity:0;transform:translateX(-6px);transition:opacity .3s,transform .3s var(--ease)}
#yp-learn .rail:hover .rail-link span,#yp-learn .rail:hover .rail-cta span,#yp-learn .rail:focus-within .rail-link span,#yp-learn .rail:focus-within .rail-cta span{opacity:1;transform:none}
#yp-learn .rail-link:hover{background:rgba(14,42,27,.06);color:var(--r-forest)}
#yp-learn .rail-link.active{background:var(--r-forest);color:var(--r-gold-l);box-shadow:0 8px 20px -8px rgba(14,42,27,.6)}
#yp-learn .rail-link.active svg{color:var(--r-gold-l)}
#yp-learn .rail-link.active::after{content:"";position:absolute;left:-10px;top:12px;bottom:12px;width:3px;border-radius:3px;background:var(--r-gold)}
#yp-learn .rail-cta{background:var(--r-gold-grad);color:var(--r-forest-2);box-shadow:0 8px 20px -8px rgba(212,175,55,.8)}
#yp-learn .rail-sep{height:1px;margin:10px 8px 6px;background:rgba(14,42,27,.1);flex:none}
#yp-learn .rail-stat{position:relative;display:flex;align-items:center;gap:10px;height:40px;padding:0 12px;border-radius:12px;font-family:var(--UI);font-weight:800;color:var(--ink-2);white-space:nowrap;transition:background .25s}
#yp-learn .rail-stat:hover{background:rgba(14,42,27,.06)}
#yp-learn .rail-stat svg{font-size:19px;flex:none}
#yp-learn .rail-stat b{font-size:15px;color:var(--r-forest);min-width:12px}
#yp-learn .rail-stat span{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--sage,#6b7d71);font-weight:700;opacity:0;transform:translateX(-6px);transition:opacity .3s,transform .3s var(--ease)}
#yp-learn .rail:hover .rail-stat span,#yp-learn .rail:focus-within .rail-stat span{opacity:1;transform:none}
#yp-learn .rail-stat.stat-streak svg{color:#c4683f}
#yp-learn .rail-stat.stat-ssi svg{color:var(--gold-d,#a8852a)}
#yp-learn .rail-logout{position:relative;display:flex;align-items:center;gap:14px;height:44px;padding:0 12px;border-radius:12px;font-family:var(--UI);font-weight:700;font-size:15px;letter-spacing:.04em;color:var(--ink-2);white-space:nowrap;cursor:pointer;border:0;width:100%;text-align:left;background:none;margin-top:6px;transition:background .25s,color .25s}
#yp-learn .rail-logout svg{font-size:20px;flex:none}
#yp-learn .rail-logout span{opacity:0;transform:translateX(-6px);transition:opacity .3s,transform .3s var(--ease)}
#yp-learn .rail:hover .rail-logout span,#yp-learn .rail:focus-within .rail-logout span{opacity:1;transform:none}
#yp-learn .rail-logout:hover{background:rgba(220,38,38,.1);color:#b91c1c}

/* mobile dock (shown ≤920px) */
#yp-learn .dock{display:none}

/* =========================================================
   PAGE + TOP BAR
   ========================================================= */
#yp-learn .page{position:relative;z-index:2;padding:20px 32px 60px calc(var(--rail) + 40px);max-width:1760px;margin:0 auto}
#yp-learn .topbar{display:flex;align-items:center;gap:14px;height:56px;margin-bottom:18px}
#yp-learn .crumbs{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--mute);font-weight:500}
#yp-learn .crumbs b{color:var(--ink);font-weight:600}
#yp-learn .crumbs svg{opacity:.5}
#yp-learn .sp{flex:1}
#yp-learn .partner{display:flex;align-items:center;gap:10px;padding:7px 14px 7px 8px;border-radius:14px;background:rgba(255,255,255,.7);border:1px solid var(--line)}
#yp-learn .partner .pi{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--gold-xl);color:var(--gold-d)}
#yp-learn .partner small{display:block;font-size:10px;font-weight:700;letter-spacing:.12em;color:var(--mute)}
#yp-learn .partner b{font-family:var(--H);font-size:13px;letter-spacing:.04em}
#yp-learn .icon-btn{position:relative;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.7);border:1px solid var(--line);color:var(--ink-2);transition:.2s}
#yp-learn .icon-btn:hover{background:#fff;box-shadow:var(--shadow-s);color:var(--ink)}
#yp-learn .icon-btn .dot{position:absolute;top:10px;right:11px;width:8px;height:8px;border-radius:50%;background:#d64545;border:2px solid #fff}

/* buttons */
#yp-learn .btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;height:48px;padding:0 22px;border-radius:14px;border:0;font-family:var(--H);font-weight:700;font-size:15px;transition:transform .2s var(--spring),box-shadow .2s,background .2s;white-space:nowrap}
#yp-learn .btn:active{transform:scale(.97)}
#yp-learn .btn-gold{background:linear-gradient(135deg,#e2c25d,var(--gold) 50%,var(--gold-d));color:var(--green);box-shadow:0 12px 26px -10px rgba(168,133,42,.7)}
#yp-learn .btn-gold:hover{transform:translateY(-1px);box-shadow:0 16px 32px -10px rgba(168,133,42,.8)}
#yp-learn .eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold-d)}
#yp-learn .eyebrow::before{content:"";width:18px;height:2px;background:var(--gold);border-radius:2px}

/* hero */
#yp-learn .lhero{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:36px;padding:36px 40px;align-items:center;overflow:hidden}
#yp-learn .lhero>*{position:relative;z-index:1}
#yp-learn .lhero::after{content:"";position:absolute;z-index:0;right:-60px;top:-80px;width:380px;height:380px;background:radial-gradient(circle,var(--gold-l),transparent 70%);pointer-events:none}
#yp-learn .lhero h1{font-size:clamp(46px,5.4vw,84px);font-weight:900;line-height:.95;margin:14px 0 22px;letter-spacing:-.025em}
#yp-learn .lhero h1 em{font-style:normal;background:linear-gradient(100deg,var(--gold-d),var(--gold) 50%,#e5c665);-webkit-background-clip:text;background-clip:text;color:transparent}
#yp-learn .notice{position:relative;display:flex;gap:16px;align-items:flex-start;padding:18px 22px 18px 24px;border-radius:18px;background:linear-gradient(100deg,var(--gold-xl),rgba(255,255,255,.7));border:1px solid rgba(209,173,69,.3);max-width:780px}
#yp-learn .notice::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:4px;border-radius:0 4px 4px 0;background:linear-gradient(var(--gold),var(--gold-d))}
#yp-learn .notice .tag-imp{flex:none;font-family:var(--H);font-weight:800;font-size:10px;letter-spacing:.2em;padding:6px 10px;border-radius:999px;background:var(--green);color:var(--gold);margin-top:2px}
#yp-learn .notice p{font-size:16.5px;line-height:1.6;color:var(--ink-2)}
#yp-learn .any{display:inline-block;font-family:var(--H);font-weight:900;font-size:14px;letter-spacing:.08em;padding:1px 10px;margin:0 2px;border-radius:8px;background:var(--green);color:var(--gold);animation:yl-wob 3.5s ease-in-out infinite}
@keyframes yl-wob{0%,86%,100%{transform:none}90%{transform:rotate(-4deg) scale(1.08)}95%{transform:rotate(3deg) scale(1.08)}}

/* class picker */
#yp-learn .picker{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:22px}
#yp-learn .picker>span{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
#yp-learn .seg-pick{position:relative;display:flex;padding:5px;border-radius:16px;background:var(--soft-2);border:1px solid var(--line)}
#yp-learn .seg-pick button{position:relative;z-index:1;border:0;background:none;padding:9px 18px;border-radius:12px;font-family:var(--H);font-weight:700;font-size:15px;color:var(--ink-2);transition:color .25s;white-space:nowrap}
#yp-learn .seg-pick button:hover{color:var(--ink)}
#yp-learn .seg-pick button.on{color:#fff}
#yp-learn .seg-pick .ind{position:absolute;top:5px;bottom:5px;left:5px;border-radius:12px;background:var(--green);box-shadow:0 8px 18px -8px rgba(15,42,28,.6);opacity:0;transition:transform .4s var(--spring),width .4s,opacity .3s}
#yp-learn .picker .clear{border:0;background:none;color:var(--mute);font-size:13px;text-decoration:underline;display:none}
#yp-learn .picker.has .clear{display:inline}

/* final challenge */
#yp-learn .final{position:relative;padding:24px;border-radius:22px;background:#fff;border:1px solid var(--line);box-shadow:var(--shadow-s);text-align:center;overflow:hidden}
#yp-learn .final .trophy{width:92px;height:102px;margin:0 auto 14px;display:grid;place-items:center;background:var(--green);color:var(--gold);position:relative}
#yp-learn .final .trophy .lk{position:absolute;bottom:14px;right:16px;width:26px;height:26px;border-radius:50%;background:#fff;border:2px solid var(--gold);display:grid;place-items:center}
#yp-learn .final.unlocked .trophy{background:linear-gradient(160deg,#e2c25d,var(--gold-d));color:var(--green)}
#yp-learn .final.unlocked .trophy .lk{display:none}
#yp-learn .final h3{font-size:22px;font-weight:800}
#yp-learn .final p{color:var(--mute);font-size:14px;margin-top:6px;line-height:1.45}
#yp-learn .final .fbar{height:8px;border-radius:999px;background:var(--soft-2);margin:16px 0 8px;overflow:hidden}
#yp-learn .final .fbar i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,var(--gold),var(--green-3));transition:width 1.2s}
#yp-learn .final .fnum{display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:var(--mute)}
#yp-learn .final .fnum b{color:var(--ink)}

/* level path */
#yp-learn .path{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin:44px 0 22px}
#yp-learn .path::before{content:"";position:absolute;left:calc(100% / (2 * var(--n,3)));right:calc(100% / (2 * var(--n,3)));top:62px;height:2px;background:repeating-linear-gradient(90deg,var(--gold) 0 4px,transparent 4px 10px);opacity:.7}
#yp-learn .path .beam{position:absolute;left:calc(100% / (2 * var(--n,3)));right:calc(100% / (2 * var(--n,3)));top:60px;height:6px;overflow:hidden;pointer-events:none}
#yp-learn .path .beam::after{content:"";position:absolute;top:1px;height:4px;width:140px;border-radius:4px;background:linear-gradient(90deg,transparent,var(--gold),transparent);animation:yl-beam 3.4s linear infinite}
@keyframes yl-beam{from{left:-140px}to{left:100%}}
#yp-learn .node{display:flex;flex-direction:column;align-items:center;gap:12px;background:none;border:0;position:relative;z-index:1;cursor:pointer}
#yp-learn .node .lv{font-family:var(--H);font-weight:800;font-size:13px;letter-spacing:.22em;color:var(--gold-d)}
#yp-learn .node .hx{position:relative;width:76px;height:84px;display:grid;place-items:center;filter:drop-shadow(0 10px 16px rgba(15,42,28,.12))}
#yp-learn .node .hx::before{content:"";position:absolute;inset:0;background:linear-gradient(160deg,#e2c25d,var(--gold-d));clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
#yp-learn .node .hx::after{content:"";position:absolute;inset:3px;background:#fff;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);transition:background .3s}
#yp-learn .node .hx svg{position:relative;z-index:1;color:var(--gold-d);transition:color .3s,transform .4s}
#yp-learn .node .orbit{position:absolute;inset:-14px;border-radius:50%;border:1px dashed rgba(168,133,42,.45);animation:yl-spin 18s linear infinite;opacity:0;transition:opacity .3s}
@keyframes yl-spin{to{transform:rotate(360deg)}}
#yp-learn .node .nm{font-family:var(--H);font-weight:700;font-size:15px;color:var(--mute);transition:color .3s}
#yp-learn .node:hover .hx svg,#yp-learn .node.lit .hx svg{transform:scale(1.15) rotate(90deg)}
#yp-learn .node.lit .hx::after{background:var(--green)}
#yp-learn .node.lit .hx svg{color:var(--gold)}
#yp-learn .node.lit .orbit,#yp-learn .node:hover .orbit{opacity:1}
#yp-learn .node.lit .nm{color:var(--ink)}
#yp-learn .node .you{position:absolute;top:-30px;left:50%;transform:translateX(-50%) translateY(6px);white-space:nowrap;font-family:var(--H);font-weight:800;font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding:5px 10px;border-radius:999px;background:var(--lime);color:var(--green);opacity:0;transition:.35s var(--spring)}
#yp-learn .node.rec .you{opacity:1;transform:translateX(-50%)}

/* module cards */
#yp-learn .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;align-items:start}
#yp-learn .mcard{display:flex;flex-direction:column;padding:12px;border-radius:28px;transition:transform .3s,box-shadow .3s,border-color .3s,opacity .6s,translate .7s;transform-style:preserve-3d}
#yp-learn .mcard.lit{border-color:rgba(209,173,69,.7);box-shadow:0 1px 2px rgba(15,42,28,.04),0 30px 70px -26px rgba(168,133,42,.45)}
#yp-learn .cards.focus .mcard:not(.rec){opacity:.5}
#yp-learn .cards.focus .mcard:not(.rec):hover{opacity:1}
#yp-learn .cover{position:relative;border-radius:20px;overflow:hidden;aspect-ratio:2/1;cursor:pointer;background:var(--soft-2)}
#yp-learn .cover img{width:100%;height:100%;object-fit:cover;transition:transform .7s var(--ease)}
#yp-learn .mcard:hover .cover img{transform:scale(1.07)}
#yp-learn .cover-ph{width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(135deg,#eef1ea,#fbf6e4);color:var(--gold-d);font-family:var(--H);font-weight:800;letter-spacing:.2em;font-size:12px;transition:transform .7s var(--ease)}
#yp-learn .mcard:hover .cover-ph{transform:scale(1.07)}
#yp-learn .cover::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(15,42,28,.55))}
#yp-learn .lvl-badge{position:absolute;left:14px;bottom:14px;z-index:2;display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border-radius:999px;font-family:var(--H);font-weight:800;font-size:11px;letter-spacing:.16em;text-transform:uppercase;background:rgba(255,255,255,.92);color:var(--green);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#yp-learn .lvl-badge i{font-style:normal;padding:3px 7px;border-radius:999px;background:var(--green);color:var(--gold);letter-spacing:.06em}
#yp-learn .dur{position:absolute;right:14px;top:14px;z-index:2;display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;font-weight:600;font-size:12px;background:rgba(255,255,255,.92);color:var(--ink)}
#yp-learn .play{position:absolute;inset:0;z-index:2;display:grid;place-items:center;opacity:0;transition:opacity .3s}
#yp-learn .play span{display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:999px;font-family:var(--H);font-weight:800;font-size:13px;letter-spacing:.1em;text-transform:uppercase;background:#fff;color:var(--green);box-shadow:var(--shadow-l);transform:scale(.85);transition:transform .35s var(--spring)}
#yp-learn .cover:hover .play{opacity:1}
#yp-learn .cover:hover .play span{transform:none}
#yp-learn .rec-ribbon{position:absolute;left:14px;top:14px;z-index:2;padding:6px 11px;border-radius:999px;font-family:var(--H);font-weight:800;font-size:11px;letter-spacing:.12em;text-transform:uppercase;background:var(--lime);color:var(--green);opacity:0;transform:translateY(-8px);transition:.35s var(--spring)}
#yp-learn .mcard.rec .rec-ribbon{opacity:1;transform:none}
#yp-learn .mbody{padding:18px 10px 6px;display:flex;flex-direction:column;gap:14px;flex:1}
#yp-learn .who{display:flex;align-items:center;gap:12px}
#yp-learn .who img{width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #fff;box-shadow:0 0 0 2px var(--gold),var(--shadow-s)}
#yp-learn .who .av-ph{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,var(--gold),var(--gold-d));color:#fff;font-family:var(--H);font-weight:800;border:2px solid #fff;box-shadow:0 0 0 2px var(--gold),var(--shadow-s)}
#yp-learn .who small{display:block;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--faint)}
#yp-learn .who b{font-family:var(--H);font-weight:700;font-size:15px}
#yp-learn .mcard h3{font-size:21px;font-weight:800;line-height:1.2}
#yp-learn .desc{position:relative;color:var(--ink-2);font-size:14.5px;line-height:1.65;max-height:calc(1.65em*4);overflow:hidden;transition:max-height .5s ease}
#yp-learn .desc::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2.2em;background:linear-gradient(rgba(255,255,255,0),#fbfcfa);transition:opacity .3s}
#yp-learn .mcard.open .desc{max-height:40em}
#yp-learn .mcard.open .desc::after{opacity:0}
#yp-learn .more{align-self:flex-start;border:0;background:none;color:var(--gold-d);font-weight:700;font-size:14px;display:inline-flex;gap:6px;align-items:center;padding:0}
#yp-learn .more svg{transition:transform .3s}
#yp-learn .mcard.open .more svg{transform:rotate(180deg)}
#yp-learn .meta-row{display:flex;flex-wrap:wrap;gap:8px}
#yp-learn .m{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:12px;font-size:13px;font-weight:600;background:var(--soft);border:1px solid var(--line);color:var(--ink-2);position:relative}
#yp-learn .m.recm{background:var(--gold-xl);border-color:rgba(209,173,69,.4);color:var(--gold-d)}
#yp-learn .m.boss{background:var(--lime-l);border-color:rgba(160,200,30,.45);color:var(--lime-d);cursor:help}
#yp-learn .m.boss svg{animation:yl-spark 2.4s ease-in-out infinite}
@keyframes yl-spark{50%{transform:rotate(45deg) scale(1.2)}}
#yp-learn .m .tt,#yp-learn .chs i .tt{position:absolute;bottom:calc(100% + 8px);left:50%;padding:8px 11px;border-radius:10px;background:var(--green);color:#fff;font-size:12.5px;font-weight:600;line-height:1.35;opacity:0;pointer-events:none;transition:.2s;z-index:5}
#yp-learn .m .tt{transform:translateX(-50%) translateY(4px);width:200px}
#yp-learn .m:hover .tt{opacity:1;transform:translateX(-50%)}
#yp-learn .comp{margin-top:auto;padding-top:6px}
#yp-learn .comp .top{display:flex;justify-content:space-between;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin-bottom:9px}
#yp-learn .comp .top b{color:var(--gold-d);letter-spacing:0;font-size:14px;font-family:var(--H)}
#yp-learn .chs{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
#yp-learn .chs i{height:8px;border-radius:4px;background:var(--soft-2);position:relative;cursor:pointer;transition:transform .15s,background .15s}
#yp-learn .chs i:hover{transform:scaleY(1.6);background:var(--gold-l)}
#yp-learn .chs i.done{background:var(--gold)}
#yp-learn .chs i .tt{transform:translateX(-50%) scaleY(.625);white-space:nowrap;font-style:normal}
#yp-learn .chs i:hover .tt{opacity:1}
#yp-learn .enter{position:relative;overflow:hidden;width:100%;margin-top:14px}
#yp-learn .enter .arr{transition:transform .3s}
#yp-learn .enter:hover .arr{transform:translateX(5px)}
#yp-learn .enter.locked{background:var(--soft-2);color:var(--ink-2);box-shadow:none;border:1px solid var(--line)}
#yp-learn .enter.locked:hover{transform:none}
#yp-learn .ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,.6);transform:scale(0);animation:yl-rip .6s ease-out forwards;pointer-events:none}
@keyframes yl-rip{to{transform:scale(4);opacity:0}}

/* drawer */
#yp-learn .drawer-dim{position:fixed;inset:0;z-index:80;background:rgba(15,42,28,.25);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);opacity:0;pointer-events:none;transition:.35s}
#yp-learn .drawer{position:fixed;top:14px;right:14px;bottom:14px;z-index:81;width:min(520px,calc(100% - 28px));border-radius:28px;overflow:auto;background:#fff;border:1px solid var(--line);box-shadow:var(--shadow-l);transform:translateX(calc(100% + 30px));transition:transform .5s var(--ease)}
#yp-learn.drawer-open .drawer{transform:none}
#yp-learn.drawer-open .drawer-dim{opacity:1;pointer-events:auto}
#yp-learn .dcover{position:relative;aspect-ratio:2/1}
#yp-learn .dcover img{width:100%;height:100%;object-fit:cover}
#yp-learn .dcover .cover-ph{aspect-ratio:auto;height:100%}
#yp-learn .dcover::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,#fff)}
#yp-learn .dclose{position:absolute;top:14px;right:14px;z-index:2;width:42px;height:42px;border-radius:14px;border:0;background:rgba(255,255,255,.92);color:var(--ink);display:grid;place-items:center;box-shadow:var(--shadow-s)}
#yp-learn .dbody{padding:0 28px 28px;margin-top:-30px;position:relative;z-index:1;display:flex;flex-direction:column;gap:16px}
#yp-learn .dbody h2{font-size:27px;font-weight:900;line-height:1.12}
#yp-learn .dbody .full{color:var(--ink-2);font-size:15px;line-height:1.65}
#yp-learn .dbody .eyebrow::before{display:none}
#yp-learn .dbody .lvl-badge{border:1px solid var(--line)}
#yp-learn .chlist{display:flex;flex-direction:column;gap:8px}
#yp-learn .ch{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:16px;background:var(--soft);border:1px solid var(--line)}
#yp-learn .ch .n{width:36px;height:40px;flex:none;display:grid;place-items:center;font-family:var(--H);font-weight:900;background:var(--gold-xl);color:var(--gold-d)}
#yp-learn .ch.next{background:#fff;border-color:var(--green-3);box-shadow:var(--shadow-s)}
#yp-learn .ch.next .n{background:var(--green);color:var(--gold)}
#yp-learn .ch b{font-family:var(--H);font-weight:700}
#yp-learn .ch small{display:block;color:var(--faint);font-size:12px}
#yp-learn .ch .st{margin-left:auto;font-size:12px;font-weight:700;color:var(--faint)}
#yp-learn .ch.next .st{color:var(--green-3)}

/* toast + help */
#yp-learn .toast{position:fixed;left:50%;bottom:28px;z-index:99;display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:14px;background:var(--green);color:#fff;font-weight:600;font-size:14px;box-shadow:var(--shadow-l);transform:translate(-50%,calc(100% + 60px));transition:transform .45s var(--spring)}
#yp-learn .toast.show{transform:translate(-50%,0)}
#yp-learn .toast .ti{color:var(--lime)}
#yp-learn .help{position:fixed;right:24px;bottom:24px;z-index:50;width:56px;height:56px;border-radius:18px;border:0;display:grid;place-items:center;background:var(--green);color:var(--lime);box-shadow:0 16px 30px -10px rgba(15,42,28,.6);transition:transform .3s var(--spring)}
#yp-learn .help:hover{transform:rotate(90deg) scale(1.05)}

/* responsive */
@media (max-width:1400px){ #yp-learn .lhero{grid-template-columns:minmax(0,1fr) 320px} #yp-learn .mcard h3{font-size:19px} }
@media (max-width:1100px){
  #yp-learn .lhero{grid-template-columns:1fr;padding:30px 28px}
  #yp-learn .final{display:grid;grid-template-columns:auto 1fr;gap:4px 20px;text-align:left;align-items:center}
  #yp-learn .final .trophy{grid-row:1/5;margin:0}
  #yp-learn .cards,#yp-learn .path{grid-template-columns:repeat(3,minmax(290px,1fr))}
  #yp-learn .scroller{overflow-x:auto;margin:0 -32px;padding:0 32px 16px;scroll-snap-type:x mandatory;scrollbar-width:thin}
  #yp-learn .scroller .mcard{scroll-snap-align:start}
  #yp-learn .partner{display:none}
}
@media (max-width:1023px){ #yp-learn .page{padding:16px 22px 60px calc(var(--rail) + 30px)} #yp-learn .scroller{margin:0 -22px;padding:0 22px 16px} }
@media (max-width:920px){
  #yp-learn{--rail:0px}
  #yp-learn .rail{display:none}
  #yp-learn .page{padding:16px 16px 120px}
  #yp-learn .dock{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;height:66px;display:flex;align-items:center;justify-content:space-around;padding:0 6px;border-radius:22px}
  #yp-learn .dock a{display:flex;flex-direction:column;align-items:center;gap:2px;font-family:var(--UI);font-weight:700;font-size:11px;letter-spacing:.06em;color:var(--mute);padding:6px 10px;border-radius:12px;transition:color .25s}
  #yp-learn .dock a svg{font-size:22px}
  #yp-learn .dock a.active{color:var(--r-forest)}
  #yp-learn .dock-main{width:56px;height:56px;margin-top:-30px;border-radius:18px !important;background:var(--r-gold-grad);color:var(--r-forest-2) !important;display:grid !important;place-items:center;box-shadow:0 12px 26px -8px rgba(212,175,55,.9)}
  #yp-learn .help{bottom:94px;right:16px}
  #yp-learn .toast{bottom:96px}
}
@media (max-width:760px){
  #yp-learn .page{padding:12px 12px 120px}
  #yp-learn .topbar{height:48px;margin-bottom:12px}
  #yp-learn .crumbs .c1,#yp-learn .crumbs svg{display:none}
  #yp-learn .lhero{padding:22px 18px}
  #yp-learn .lhero h1{font-size:44px}
  #yp-learn .notice{flex-direction:column;gap:10px;padding:16px 16px 16px 20px}
  #yp-learn .notice p{font-size:15px}
  #yp-learn .seg-pick button{padding:9px 12px;font-size:14px}
  #yp-learn .final{grid-template-columns:1fr;text-align:center}
  #yp-learn .final .trophy{grid-row:auto;margin:0 auto 8px}
  #yp-learn .scroller{margin:0 -12px;padding:0 12px 14px}
  #yp-learn .cards,#yp-learn .path{grid-template-columns:repeat(3,86%);gap:14px}
  #yp-learn .path{margin-top:34px}
  #yp-learn .node .hx{width:60px;height:66px}
  #yp-learn .path::before{top:54px} #yp-learn .path .beam{top:52px}
  #yp-learn .help{bottom:94px;right:16px;width:50px;height:50px}
  #yp-learn .toast{bottom:96px;transform:translate(-50%,calc(100% + 160px))}
  #yp-learn .drawer{top:auto;left:8px;right:8px;bottom:8px;width:auto;max-height:88vh;transform:translateY(calc(100% + 20px))}
}
@media (prefers-reduced-motion:reduce){#yp-learn *{animation:none!important;transition:none!important}}

/* ===== addendum: rail as a horizontal TOP navbar (always visible, no hover-expand) =====
   Desktop only (>=921px); below that the mobile dock still takes over. */
@media (min-width:921px){
  #yp-learn .rail{top:12px;left:12px;right:12px;bottom:auto;width:auto;height:60px;flex-direction:row;justify-content:flex-start;align-items:center;gap:6px;padding:0 12px 0 16px;overflow:visible}
  #yp-learn .rail:hover,#yp-learn .rail:focus-within{width:auto;box-shadow:var(--shadow)}
  #yp-learn .rail nav{flex-direction:row;align-items:center;gap:4px;flex:1;min-width:0}
  #yp-learn .rail-link,#yp-learn .rail-cta,#yp-learn .rail-logout{width:auto;height:40px;margin-top:0}
  #yp-learn .rail-cta{height:42px}
  #yp-learn .rail-link span,#yp-learn .rail-cta span,#yp-learn .rail-logout span,#yp-learn .rail-stat span{opacity:1;transform:none}
  #yp-learn .rail-link.active::after{display:none}
  #yp-learn .rail-sep{flex:1 1 auto;width:auto;height:0;min-width:6px;margin:0;background:none}
  #yp-learn .rail-stat{width:auto;height:38px;padding:0 10px;gap:7px}
  #yp-learn .rail-stat span{font-size:10px}
  #yp-learn{--rail:0px}
  #yp-learn .page{padding-top:92px!important}
}
@media (min-width:921px) and (max-width:1250px){#yp-learn .rail-stat span{display:none}}
@media (min-width:921px) and (max-width:1120px){#yp-learn .rail-logout span{display:none}}
@media (min-width:921px) and (max-width:1024px){#yp-learn .rail-link span,#yp-learn .rail-cta span{display:none}}
`;

/* =========================================================================
   DATA NORMALISATION
   ========================================================================= */
const TIER_BY_DIFF = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const CLASS_BY_DIFF = {
  beginner: ['6-7', '6–7'],
  intermediate: ['8-10', '8–10'],
  advanced: ['11-12', '11–12'],
};

export function normalizeModules(raw) {
  const list = Array.isArray(raw) ? raw : [];
  return list.map((m, i) => {
    const diff = m.difficulty || 'beginner';
    const [classKey, classLabel] = CLASS_BY_DIFF[diff] || ['', ''];
    const chapterObjs = (Array.isArray(m.chapters) ? m.chapters : [])
      .slice()
      .sort((a, b) => (a?.order || 0) - (b?.order || 0));
    const chapters = chapterObjs.length;
    const pct = Math.max(0, Math.min(100, Math.round(Number(m.userProgress?.completionPercentage) || 0)));
    const completed = Array.isArray(m.userProgress?.completedChapters)
      ? m.userProgress.completedChapters.map(String)
      : [];
    let chaptersDone = completed.length;
    if (!chaptersDone && pct > 0 && chapters) chaptersDone = Math.round((pct / 100) * chapters);
    chaptersDone = Math.max(0, Math.min(chapters, chaptersDone));
    const chapterTitles = chapterObjs.map((c, ci) => ({
      title: c?.title || `Chapter ${ci + 1}`,
      done: completed.length ? completed.includes(String(c?._id)) : ci < chaptersDone,
    }));
    return {
      id: String(m._id || ''),
      level: i + 1,
      tier: TIER_BY_DIFF[diff] || 'Module',
      title: m.title || 'Untitled module',
      by: m.mentorName || 'Youngpreneurs',
      role: 'Instructor',
      avatar: m.mentorProfilePicture || '',
      cover: m.coverImage || '',
      desc: m.description || '',
      classLabel,
      classKey,
      minutes: m.estimatedCompletionTime || 60,
      chapters,
      chaptersDone,
      pct,
      done: pct >= 100,
      aiBoss: m.aiInteractionEnabled !== false,
      chapterTitles,
    };
  });
}

/* =========================================================================
   MARKUP
   ========================================================================= */
export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// Icons used inside cards / drawer (plain strings so behaviour can reuse them).
export const IC = {
  clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  book: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/></svg>',
  cap: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>',
  spark: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>',
  target: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  arrow: '<svg class="arr" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 4v16l14-8z"/></svg>',
  chev: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m6 9 6 6 6-6"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
};

function coverInner(m) {
  if (m.cover) return `<img src="${esc(m.cover)}" alt="${esc(m.title)} cover" loading="lazy">`;
  return `<div class="cover-ph">MODULE</div>`;
}
function avatarInner(m) {
  if (m.avatar) return `<img src="${esc(m.avatar)}" alt="">`;
  const initial = (m.by || 'Y').trim().charAt(0).toUpperCase() || 'Y';
  return `<div class="av-ph">${esc(initial)}</div>`;
}

function enterButton(m, isPaid) {
  if (!isPaid) {
    return `<button class="btn btn-gold enter locked" data-enter="${esc(m.id)}" data-locked="1" type="button">${IC.lock}Unlock to enter${IC.arrow}</button>`;
  }
  const label = m.done ? 'Review Stage' : m.chaptersDone > 0 ? 'Continue Stage' : 'Enter Stage';
  return `<button class="btn btn-gold enter" data-enter="${esc(m.id)}" type="button">${IC.bolt}${label}${IC.arrow}</button>`;
}

function cardHtml(m, i, isPaid) {
  const segCount = Math.max(m.chapters, 1);
  const segs = Array.from({ length: segCount }, (_, c) =>
    `<i class="${c < m.chaptersDone ? 'done' : ''}"><span class="tt">Chapter ${c + 1}${c < m.chaptersDone ? ' · done' : ''}</span></i>`
  ).join('');
  return `
    <article class="glass mcard reveal" data-i="${i}" style="transition-delay:0s,0s,0s,${i * 90}ms,${i * 90}ms">
      <div class="cover" data-open="${i}">
        ${coverInner(m)}
        <span class="rec-ribbon">Recommended for you</span>
        <span class="dur">${IC.clock}${m.minutes} min</span>
        <span class="lvl-badge"><i>L${m.level}</i>${esc(m.tier)}</span>
        <span class="play"><span>${IC.play}Preview chapters</span></span>
      </div>
      <div class="mbody">
        <div class="who">${avatarInner(m)}<div><small>${esc(m.role)}</small><b>${esc(m.by)}</b></div></div>
        <h3>${esc(m.title)}</h3>
        <div class="desc">${esc(m.desc)}</div>
        <button class="more" data-more="${i}" type="button">Read more ${IC.chev}</button>
        <div class="meta-row">
          ${m.classLabel ? `<span class="m recm">${IC.cap}Class ${esc(m.classLabel)}</span>` : ''}
          <span class="m">${IC.book}${m.chapters} chapters</span>
          ${m.aiBoss ? `<span class="m boss">${IC.spark}AI boss<span class="tt">An AI boss challenge is available in this module.</span></span>` : ''}
        </div>
        <div class="comp">
          <div class="top"><span>Completion</span><b>${m.pct}%</b></div>
          <div class="chs">${segs}</div>
        </div>
        ${enterButton(m, isPaid)}
      </div>
    </article>`;
}

function nodeHtml(m, i) {
  return `
    <button class="node" data-i="${i}" type="button" title="Jump to Level ${m.level}">
      <span class="you">Your pick</span>
      <span class="lv">LEVEL ${m.level}</span>
      <span class="hx"><span class="orbit"></span>${IC.target}</span>
      <span class="nm">${esc(m.tier)}</span>
    </button>`;
}

const SPRITE = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="yl-home" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="yl-book" viewBox="0 0 24 24"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="yl-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="yl-bulb" viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="yl-flag" viewBox="0 0 24 24"><path d="M5 21V4m0 0h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="yl-trophy" viewBox="0 0 24 24"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 13v4m-4 4h8m-6-4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="yl-box" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="yl-flame" viewBox="0 0 24 24"><path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1.2-3.9 2.3-5 .2 1.6 1 2.6 2 3C11 8.5 11.3 5 12 2z" fill="currentColor"/></symbol>
  <symbol id="yl-bolt" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/></symbol>
  <symbol id="yl-logout" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</defs></svg>`;

function railHtml(R, streak = 0, ssi = 0) {
  return `
<aside class="rail glass" aria-label="Main navigation">
  <nav>
    <a href="${R.dashboard}" class="rail-link" data-nav title="Dashboard"><svg><use href="#yl-home"/></svg><span>Dashboard</span></a>
    <a href="${R.modules}" class="rail-link active" data-nav aria-current="page" title="Learn"><svg><use href="#yl-book"/></svg><span>Learn</span></a>
    <a href="${R.profile}" class="rail-link" data-nav title="Titan Journey"><svg><use href="#yl-flag"/></svg><span>Titan Journey</span></a>
    <a href="${R.club}" class="rail-link" data-nav title="Innovation Club"><svg><use href="#yl-users"/></svg><span>Innovation Club</span></a>
    <a href="${R.products}" class="rail-link" data-nav title="Products"><svg><use href="#yl-box"/></svg><span>Products</span></a>
    <a href="${R.dashboard}#game" class="rail-link" data-nav title="Catch Zunnova"><svg><use href="#yl-trophy"/></svg><span>Catch Zunnova</span></a>
    <div class="rail-sep" aria-hidden="true"></div>
    <a href="${R.profile}" class="rail-stat stat-streak" data-nav title="Learning streak"><svg><use href="#yl-flame"/></svg><b>${streak}</b><span>Day streak</span></a>
    <a href="${R.profile}" class="rail-stat stat-ssi" data-nav title="Founder Path: ${ssiBandName(ssi)}"><svg><use href="#yl-bolt"/></svg><b style="color:#c9a227;letter-spacing:2px;font-size:13px">${ssiBandDots(ssi)}</b><span>Founder Path</span></a>
  </nav>
  <a href="${R.submission}" class="rail-cta" data-nav title="Build an Idea"><svg><use href="#yl-bulb"/></svg><span>Build an Idea</span></a>
  <button class="rail-logout" data-logout type="button" title="Log out"><svg><use href="#yl-logout"/></svg><span>Log out</span></button>
</aside>
<nav class="dock glass" aria-label="Mobile navigation">
  <a href="${R.dashboard}" data-nav><svg><use href="#yl-home"/></svg><span>Home</span></a>
  <a href="${R.modules}" class="active" data-nav><svg><use href="#yl-book"/></svg><span>Learn</span></a>
  <a href="${R.submission}" class="dock-main" data-nav><svg><use href="#yl-bulb"/></svg></a>
  <a href="${R.club}" data-nav><svg><use href="#yl-users"/></svg><span>Club</span></a>
  <a href="${R.profile}" data-nav><svg><use href="#yl-flag"/></svg><span>Journey</span></a>
</nav>`;
}

const ROUTES = {
  dashboard: '/student/dashboard',
  modules: '/student/modules',
  profile: '/student/profile',
  club: '/student/innovation-club',
  submission: '/student/submission',
  products: '/products',
};

export function buildLearnHtml(norm, opts = {}) {
  const { isPaid = false, streak = 0, ssi = 0 } = opts;
  const n = norm.length || 3;
  const doneCount = norm.filter((m) => m.done).length;
  const unlocked = doneCount > 0;
  const finalMsg = unlocked
    ? 'You’re eligible! The final challenge is unlocked.'
    : 'Complete any one module to become eligible.';

  const cards = norm.length
    ? norm.map((m, i) => cardHtml(m, i, isPaid)).join('\n')
    : EMPTY_STATE_HTML;
  const nodes = norm.map((m, i) => nodeHtml(m, i)).join('\n');
  const pathStyle = n !== 3 ? `--n:${n};grid-template-columns:repeat(${n},1fr)` : `--n:${n}`;
  const cardsStyle = n !== 3 ? `grid-template-columns:repeat(${n},1fr)` : '';

  return `
${SPRITE}
<div class="canvas"><div class="blob g"></div><div class="blob m"></div><div class="blob l"></div></div>
<canvas id="yl-net"></canvas>
${railHtml(ROUTES, streak, ssi)}
<main class="page">
  <div class="topbar">
    <div class="crumbs"><span class="c1">Learn</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m9 6 6 6-6 6"/></svg><b>Choose Your Level</b></div>
    <div class="sp"></div>
    <div class="partner"><div class="pi"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg></div><div><small>KNOWLEDGE PARTNER</small><b>IIT KHARAGPUR</b></div></div>
    <button class="icon-btn" title="Notifications" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg><span class="dot"></span></button>
  </div>

  <section class="glass lhero reveal">
    <div>
      <span class="eyebrow">Learn · ${n} levels · start anywhere</span>
      <h1>Choose Your <em>Level</em></h1>
      <div class="notice">
        <span class="tag-imp">IMPORTANT</span>
        <p>You have the freedom to start anywhere! Select <span class="any">ANY</span> level that matches your interests or skill level. Complete a module to build your idea and become eligible to participate in the final challenge.</p>
      </div>
      <div class="picker" id="yl-picker">
        <span>Not sure? I'm in class</span>
        <div class="seg-pick" id="yl-segPick"><span class="ind" id="yl-pickInd"></span></div>
        <button class="clear" id="yl-pickClear" type="button">Clear</button>
      </div>
    </div>
    <aside class="final${unlocked ? ' unlocked' : ''}" id="yl-final">
      <div class="trophy hexv"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg><span class="lk"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a8852a" stroke-width="3"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span></div>
      <h3>Final Challenge</h3>
      <p id="yl-finalMsg">${finalMsg}</p>
      <div><div class="fbar"><i id="yl-finalBar"></i></div><div class="fnum"><span>Modules completed</span><span><b id="yl-finalNum">${Math.min(doneCount, 1)}</b> / 1</span></div></div>
    </aside>
  </section>

  <div class="scroller" id="yl-scroller">
    <div class="path" id="yl-path" style="${pathStyle}"><div class="beam"></div>${nodes}</div>
    <div class="cards" id="yl-cards" style="${cardsStyle}">${cards}</div>
  </div>
</main>

<div class="drawer-dim" id="yl-drawerDim"></div>
<aside class="drawer" id="yl-drawer" aria-hidden="true"></aside>

<button class="help" title="Need help?" type="button"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/><circle cx="12" cy="12" r="10"/></svg></button>
<div class="toast" id="yl-toast"><span class="ti" id="yl-toastIc">✓</span><span id="yl-toastMsg">Saved</span></div>`;
}

// Empty-state placeholder used when there are no published modules.
export const EMPTY_STATE_HTML = `<div style="grid-column:1/-1;text-align:center;padding:80px 20px;">
  <div style="font-size:48px;margin-bottom:16px;color:var(--gold);">◆</div>
  <h3 style="margin:0 0 8px;font-size:22px;font-weight:700;color:var(--ink);">No levels yet</h3>
  <p style="margin:0;font-size:14px;color:var(--mute);">Check back soon for new modules to explore.</p>
</div>`;
