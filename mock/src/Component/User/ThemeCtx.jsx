import React, { createContext, useState, useEffect } from "react";

/* ─── Theme Palette Definitions ─── */
export const THEMES = {
  aurora: {
    name: "Aurora",
    emoji: "🌌",
    colors: {
      bg: "#cbd3ff", bg2: "#e4e8ff", bg3: "#b8c3ff",
      surf: "#f0f2ff", surf2: "#e4e8ff", surf3: "#d8ddff",
      border: "#a5b4fc", text: "#05081f", text2: "#2d3559",
      accent: "#4f46e5", cyan: "#0891b2", amber: "#d97706",
      rose: "#e11d48", green: "#059669", violet: "#7c3aed",
    },
    orbs: [
      "rgba(79,70,229,.24)", "rgba(124,58,237,.20)",
      "rgba(225,29,72,.15)", "rgba(8,145,178,.14)"
    ],
    navBg: "rgba(228,232,255,.86)", navBorder: "rgba(79,70,229,.18)",
    navShadow: "0 2px 24px rgba(79,70,229,.12)",
    avatarGrad: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    g1: "linear-gradient(135deg,#4f46e5,#6366f1)",
    g4: "linear-gradient(135deg,#7c3aed,#4f46e5)",
    sidebarBg: "rgba(228,232,255,.86)",
  },
  ocean: {
    name: "Ocean Breeze",
    emoji: "🌊",
    colors: {
      bg: "#b2e0ed", bg2: "#d6ebf2", bg3: "#94cfdf",
      surf: "#eaf5f8", surf2: "#d6ebf2", surf3: "#c2e2eb",
      border: "#73c0d3", text: "#04151d", text2: "#1f3a45",
      accent: "#0369a1", cyan: "#0891b2", amber: "#d97706",
      rose: "#e11d48", green: "#059669", violet: "#6d28d9",
    },
    orbs: [
      "rgba(3,105,161,.26)", "rgba(8,145,178,.20)",
      "rgba(6,182,212,.15)", "rgba(5,96,105,.12)"
    ],
    navBg: "rgba(214,235,242,.88)", navBorder: "rgba(3,105,161,.18)",
    navShadow: "0 2px 24px rgba(3,105,161,.12)",
    avatarGrad: "linear-gradient(135deg, #0369a1, #0891b2)",
    g1: "linear-gradient(135deg,#0369a1,#0284c7)",
    g4: "linear-gradient(135deg,#6d28d9,#0369a1)",
    sidebarBg: "rgba(214,235,242,.88)",
  },
  sunset: {
    name: "Sunset Glow",
    emoji: "🌅",
    colors: {
      bg: "#f9cf9f", bg2: "#f7dfc1", bg3: "#e9b27a",
      surf: "#fbf2e6", surf2: "#f7dfc1", surf3: "#f3cb9e",
      border: "#df9d54", text: "#220c02", text2: "#4c3220",
      accent: "#c2410c", cyan: "#ea580c", amber: "#d97706",
      rose: "#b91c1c", green: "#15803d", violet: "#a21caf",
    },
    orbs: [
      "rgba(194,65,12,.24)", "rgba(234,88,12,.18)",
      "rgba(217,119,6,.15)", "rgba(185,28,28,.12)"
    ],
    navBg: "rgba(247,223,193,.88)", navBorder: "rgba(194,65,12,.18)",
    navShadow: "0 2px 24px rgba(194,65,12,.12)",
    avatarGrad: "linear-gradient(135deg, #c2410c, #ea580c)",
    g1: "linear-gradient(135deg,#c2410c,#d97706)",
    g4: "linear-gradient(135deg,#a21caf,#c2410c)",
    sidebarBg: "rgba(247,223,193,.88)",
  },
  forest: {
    name: "Forest",
    emoji: "🌿",
    colors: {
      bg: "#b2d8b5", bg2: "#d5edd8", bg3: "#90c594",
      surf: "#edf7ee", surf2: "#d5edd8", surf3: "#bfe2c3",
      border: "#7ab57e", text: "#0c210e", text2: "#2a4a2c",
      accent: "#15803d", cyan: "#16a34a", amber: "#d97706",
      rose: "#b91c1c", green: "#16a34a", violet: "#6d28d9",
    },
    orbs: [
      "rgba(21,128,61,.24)", "rgba(22,163,74,.18)",
      "rgba(34,197,94,.14)", "rgba(8,145,178,.11)"
    ],
    navBg: "rgba(213,237,216,.88)", navBorder: "rgba(21,128,61,.18)",
    navShadow: "0 2px 24px rgba(21,128,61,.12)",
    avatarGrad: "linear-gradient(135deg, #15803d, #16a34a)",
    g1: "linear-gradient(135deg,#15803d,#16a34a)",
    g4: "linear-gradient(135deg,#6d28d9,#15803d)",
    sidebarBg: "rgba(213,237,216,.88)",
  },
  sakura: {
    name: "Sakura",
    emoji: "🌸",
    colors: {
      bg: "#f3a6bb", bg2: "#f5cbd8", bg3: "#e78fa8",
      surf: "#fceef2", surf2: "#f5cbd8", surf3: "#eeadbf",
      border: "#df7390", text: "#22050e", text2: "#542130",
      accent: "#be123c", cyan: "#db2777", amber: "#d97706",
      rose: "#e11d48", green: "#059669", violet: "#86198f",
    },
    orbs: [
      "rgba(190,18,60,.24)", "rgba(219,39,119,.18)",
      "rgba(134,25,143,.14)", "rgba(225,29,72,.12)"
    ],
    navBg: "rgba(245,203,216,.88)", navBorder: "rgba(190,18,60,.18)",
    navShadow: "0 2px 24px rgba(190,18,60,.12)",
    avatarGrad: "linear-gradient(135deg, #be123c, #db2777)",
    g1: "linear-gradient(135deg,#be123c,#db2777)",
    g4: "linear-gradient(135deg,#86198f,#be123c)",
    sidebarBg: "rgba(245,203,216,.88)",
  },
  midnight: {
    name: "Midnight",
    emoji: "🌙",
    colors: {
      bg: "#070a13", bg2: "#0e1524", bg3: "#121b30",
      surf: "#0e172a", surf2: "#1a263f", surf3: "#223150",
      border: "#202c44", text: "#f8fafc", text2: "#a5b4fc",
      accent: "#6366f1", cyan: "#06b6d4", amber: "#fbbf24",
      rose: "#f43f5e", green: "#10b981", violet: "#a78bfa",
    },
    orbs: [
      "rgba(99,102,241,.18)", "rgba(168,85,247,.16)",
      "rgba(6,182,212,.12)", "rgba(79,70,229,.10)"
    ],
    navBg: "rgba(14,21,36,.94)", navBorder: "rgba(99,102,241,.20)",
    navShadow: "0 4px 30px rgba(0,0,0,.4)",
    avatarGrad: "linear-gradient(135deg, #6366f1, #a78bfa)",
    g1: "linear-gradient(135deg,#6366f1,#a78bfa)",
    g4: "linear-gradient(135deg,#a78bfa,#6366f1)",
    sidebarBg: "rgba(14,21,36,.94)",
  },
};

/* ─── CSS injection ─── */
export function injectStyles(themeKey = "aurora") {
  const theme = THEMES[themeKey] || THEMES.aurora;
  const c = theme.colors;

  const id = "ep-user-styles";
  let el = document.getElementById(id);
  if (!el) { el = document.createElement("style"); el.id = id; document.head.appendChild(el); }
  const lk = document.getElementById("ep-user-font");
  if (!lk) {
    const l = document.createElement("link"); l.id = "ep-user-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300&family=Clash+Display:wght@400;500;600;700&display=swap";
    document.head.appendChild(l);
  }
  el.textContent = `
    :root {
      --bg:      ${c.bg};
      --bg2:     ${c.bg2};
      --bg3:     ${c.bg3};
      --surf:    ${c.surf};
      --surf2:   ${c.surf2};
      --surf3:   ${c.surf3};
      --border:  ${c.border};
      --text:    ${c.text};
      --text2:   ${c.text2};
      --accent:  ${c.accent};
      --cyan:    ${c.cyan};
      --amber:   ${c.amber};
      --rose:    ${c.rose};
      --green:   ${c.green};
      --violet:  ${c.violet};
      --g1: ${theme.g1};
      --g2: linear-gradient(135deg,${c.rose},${c.amber});
      --g3: linear-gradient(135deg,${c.green},${c.cyan});
      --g4: ${theme.g4};
      --sh: 0 2px 16px rgba(79,110,247,.10);
      --sh2: 0 8px 36px rgba(79,110,247,.16);
      --theme-nav-bg: ${theme.navBg};
      --theme-nav-border: ${theme.navBorder};
      --theme-nav-shadow: ${theme.navShadow};
      --theme-avatar-grad: ${theme.avatarGrad};
      --theme-sidebar-bg: ${theme.sidebarBg};
      --theme-orb1: ${theme.orbs[0]};
      --theme-orb2: ${theme.orbs[1]};
      --theme-orb3: ${theme.orbs[2]};
      --theme-orb4: ${theme.orbs[3]};
    }
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Plus Jakarta Sans',sans-serif!important;background:var(--bg);color:var(--text)}
    ::-webkit-scrollbar{width:5px;height:5px}
    ::-webkit-scrollbar-track{background:var(--bg)}
    ::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px}

    @keyframes fadeUp   {from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeIn   {from{opacity:0}to{opacity:1}}
    @keyframes slideL   {from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:translateX(0)}}
    @keyframes pop      {0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
    @keyframes spin     {to{transform:rotate(360deg)}}
    @keyframes float    {0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
    @keyframes wiggle   {0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}
    @keyframes pulse    {0%,100%{opacity:1}50%{opacity:.45}}
    @keyframes gshift   {0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
    @keyframes shimmer  {from{background-position:-200% 0}to{background-position:200% 0}}
    @keyframes slideDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
    @keyframes ticker   {from{transform:translateX(100%)}to{transform:translateX(-100%)}}
    @keyframes progress-fill{from{width:0}to{width:var(--pw,40%)}}

    .ep-grad-text{background:linear-gradient(270deg,${c.accent},${c.cyan},${c.rose},${c.amber},${c.green});background-size:300%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:gshift 6s ease infinite}
    .ep-float{animation:float 3s ease-in-out infinite}
    .ep-wiggle{animation:wiggle 1.5s ease-in-out infinite}
    .ep-pulse{animation:pulse 2s ease-in-out infinite}
    .ep-spin{animation:spin .8s linear infinite}

    /* Input */
    .ep-input{width:100%;background:var(--surf2);border:1.5px solid var(--border);border-radius:12px;padding:10px 14px;color:var(--text);font-family:inherit;font-size:14px;outline:none;transition:border-color .2s,box-shadow .2s;resize:vertical}
    .ep-input:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(79,110,247,.15)}
    .ep-input::placeholder{color:var(--text2)}
    .ep-input:disabled{opacity:.4;cursor:not-allowed}
    select.ep-input option{background:var(--surf)}

    /* Buttons */
    .ep-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:10px 20px;border-radius:12px;border:none;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;transition:all .2s;white-space:nowrap}
    .ep-btn:active{transform:scale(.97)}
    .ep-btn:disabled{opacity:.5;cursor:not-allowed}
    .ep-btn-primary{background:var(--g1);color:#fff;box-shadow:0 4px 15px rgba(79,110,247,.35)}
    .ep-btn-primary:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 6px 24px rgba(79,110,247,.5)}
    .ep-btn-success{background:var(--g3);color:#fff;box-shadow:0 4px 12px rgba(45,217,118,.3)}
    .ep-btn-success:hover:not(:disabled){transform:translateY(-1px)}
    .ep-btn-danger{background:rgba(249,79,123,.1);color:var(--rose);border:1.5px solid rgba(249,79,123,.3)}
    .ep-btn-danger:hover:not(:disabled){background:rgba(249,79,123,.2)}
    .ep-btn-ghost{background:var(--surf2);color:var(--text);border:1.5px solid var(--border)}
    .ep-btn-ghost:hover:not(:disabled){border-color:var(--accent);color:var(--accent)}
    .ep-btn-warn{background:rgba(255,176,32,.1);color:var(--amber);border:1.5px solid rgba(255,176,32,.3)}
    .ep-btn-warn:hover:not(:disabled){background:rgba(255,176,32,.2)}
    .ep-btn-violet{background:var(--g4);color:#fff;box-shadow:0 4px 15px rgba(168,85,247,.3)}
    .ep-btn-sm{padding:6px 13px;font-size:12px;border-radius:9px}
    .ep-btn-full{width:100%}

    /* Badge */
    .ep-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700}
    .ep-badge-blue{background:rgba(79,110,247,.15);color:#818cf8;border:1px solid rgba(79,110,247,.25)}
    .ep-badge-cyan{background:rgba(6,214,214,.15);color:var(--cyan);border:1px solid rgba(6,214,214,.25)}
    .ep-badge-amber{background:rgba(255,176,32,.15);color:var(--amber);border:1px solid rgba(255,176,32,.25)}
    .ep-badge-green{background:rgba(45,217,118,.15);color:var(--green);border:1px solid rgba(45,217,118,.25)}
    .ep-badge-rose{background:rgba(249,79,123,.15);color:var(--rose);border:1px solid rgba(249,79,123,.25)}
    .ep-badge-violet{background:rgba(168,85,247,.15);color:var(--violet);border:1px solid rgba(168,85,247,.25)}

    /* Card */
    .ep-card{background:var(--surf);border:1.5px solid var(--border);border-radius:20px;box-shadow:var(--sh)}
    .ep-card-body{padding:22px}
    .ep-card-hdr{padding:18px 22px;border-bottom:1.5px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}

    /* List item */
    .ep-li{display:flex;align-items:center;justify-content:space-between;padding:13px 16px;border-radius:14px;margin-bottom:8px;background:var(--surf2);border:1.5px solid var(--border);transition:all .2s;animation:fadeUp .3s ease both}
    .ep-li:hover{border-color:var(--accent);transform:translateX(3px)}

    /* Sidebar */
    .ep-sidebar{position:fixed;top:0;left:0;bottom:0;width:258px;background:var(--surf);border-right:1.5px solid var(--border);z-index:200;display:flex;flex-direction:column;transition:transform .35s cubic-bezier(.4,0,.2,1)}
    .ep-sidebar.closed{transform:translateX(-258px)}
    .ep-main{margin-left:258px;min-height:100vh;display:flex;flex-direction:column;transition:margin-left .35s cubic-bezier(.4,0,.2,1)}
    .ep-main.full{margin-left:0}

    /* Mobile */
    .ep-mob-ov{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:199;opacity:0;pointer-events:none;transition:opacity .3s}
    @media(max-width:900px){
      .ep-sidebar{transform:translateX(-258px)!important}
      .ep-sidebar.mob-open{transform:translateX(0)!important}
      .ep-main{margin-left:0!important}
      .ep-mob-ov{display:block}
      .ep-mob-ov.show{opacity:1;pointer-events:all}
      .ep-hide-mob{display:none!important}
    }
    @media(max-width:600px){
      .ep-card-body{padding:14px}
      .ep-grid2{grid-template-columns:1fr!important}
    }

    /* Modal */
    .ep-modal-ov{position:fixed;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(12px);z-index:400;display:flex;align-items:center;justify-content:center;padding:16px;animation:fadeIn .2s ease}
    .ep-modal{background:var(--surf);border:1.5px solid var(--border);border-radius:24px;width:100%;max-width:560px;max-height:90vh;overflow-y:auto;box-shadow:var(--sh2);animation:fadeUp .35s cubic-bezier(.34,1.56,.64,1)}

    /* Toast */
    .ep-toast-wrap{position:fixed;bottom:24px;right:24px;z-index:999;display:flex;flex-direction:column;gap:8px}
    .ep-toast{display:flex;align-items:center;gap:12px;padding:13px 18px;border-radius:16px;background:var(--surf);border:1.5px solid var(--border);box-shadow:var(--sh2);font-size:14px;font-weight:600;min-width:260px;color:var(--text);animation:slideDown .35s cubic-bezier(.34,1.56,.64,1)}
    .ep-toast.success{border-color:rgba(45,217,118,.4)}
    .ep-toast.error{border-color:rgba(249,79,123,.4)}
    .ep-toast.info{border-color:rgba(79,110,247,.4)}

    /* Progress */
    .ep-prog{height:6px;background:var(--border);border-radius:6px;overflow:hidden}
    .ep-prog-fill{height:100%;background:var(--g1);border-radius:6px;transition:width .8s ease}

    /* Empty */
    .ep-empty{text-align:center;padding:52px 20px}
    .ep-empty-icon{font-size:60px;display:block;margin-bottom:14px;animation:float 3s ease-in-out infinite}
    .ep-empty h3{font-size:19px;font-weight:800;color:var(--text);margin-bottom:6px}
    .ep-empty p{font-size:13px;color:var(--text2)}

    /* Spinner */
    .ep-spinner{width:18px;height:18px;border:2.5px solid rgba(255,255,255,.25);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite}

    /* Question palette */
    .ep-palette-btn{width:36px;height:36px;border-radius:9px;font-weight:700;font-size:12px;cursor:pointer;border:1.5px solid var(--border);transition:all .15s;background:var(--surf2);color:var(--text)}
    .ep-palette-btn:hover{border-color:var(--accent)}
    .ep-palette-btn.answered{background:rgba(45,217,118,.25);border-color:var(--green);color:var(--green)}
    .ep-palette-btn.review{background:rgba(255,176,32,.25);border-color:var(--amber);color:var(--amber)}
    .ep-palette-btn.review-answered{background:rgba(168,85,247,.25);border-color:var(--violet);color:var(--violet)}
    .ep-palette-btn.active{box-shadow:0 0 0 3px rgba(79,110,247,.5)}

    /* Test */
    .ep-test-opt{display:block;width:100%;text-align:left;padding:12px 16px;border-radius:12px;margin-bottom:9px;background:var(--surf2);border:1.5px solid var(--border);color:var(--text);font-family:inherit;font-size:14px;font-weight:500;cursor:pointer;transition:all .2s}
    .ep-test-opt:hover{border-color:var(--accent);background:rgba(79,110,247,.06)}
    .ep-test-opt.selected{background:rgba(79,110,247,.12);border-color:var(--accent);color:var(--accent)}

    /* Ranking podium */
    .ep-podium-1{background:linear-gradient(135deg,rgba(255,176,32,.15),rgba(255,176,32,.05));border-color:rgba(255,176,32,.4)!important}
    .ep-podium-2{background:linear-gradient(135deg,rgba(192,192,192,.12),rgba(192,192,192,.04));border-color:rgba(192,192,192,.3)!important}
    .ep-podium-3{background:linear-gradient(135deg,rgba(205,127,50,.12),rgba(205,127,50,.04));border-color:rgba(205,127,50,.3)!important}

    /* Ticker */
    .ep-ticker{overflow:hidden;white-space:nowrap;background:linear-gradient(90deg,rgba(79,110,247,.08),rgba(6,214,214,.08));border-radius:10px;padding:8px 0}
    .ep-ticker-inner{display:inline-block;animation:ticker 25s linear infinite;font-size:13px;color:var(--text2);font-weight:500}

    /* Stat glow */
    .ep-stat{background:var(--surf);border:1.5px solid var(--border);border-radius:20px;padding:22px;position:relative;overflow:hidden;transition:all .25s;animation:fadeUp .45s ease both}
    .ep-stat:hover{transform:translateY(-3px);box-shadow:var(--sh)}

    /* Form label */
    .ep-lbl{display:block;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.6px;color:var(--text2);margin-bottom:7px}
    .ep-fg{margin-bottom:16px}
    .ep-row2{display:grid;grid-template-columns:1fr 1fr;gap:14px}

    /* Section label */
    .ep-sec-lbl{font-size:10px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:var(--text2);padding:10px 14px 6px}

    /* Nav link */
    .ep-nav-lnk{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:13px;font-size:14px;font-weight:600;cursor:pointer;transition:all .2s;text-decoration:none;color:var(--text2);border:1.5px solid transparent;margin-bottom:3px;position:relative}
    .ep-nav-lnk:hover{background:var(--surf2);color:var(--text)}
    .ep-nav-lnk.active{background:rgba(79,110,247,.1);color:var(--accent);border-color:rgba(79,110,247,.25)}
    .ep-nav-lnk.active::before{content:'';position:absolute;left:0;top:20%;bottom:20%;width:3px;background:var(--accent);border-radius:0 3px 3px 0}
    .ep-nav-icon{font-size:18px;width:22px;text-align:center;flex-shrink:0}

    /* Search dropdown */
    .ep-search-drop{position:absolute;top:calc(100%+6px);left:0;right:0;background:var(--surf);border:1.5px solid var(--border);border-radius:14px;box-shadow:var(--sh2);overflow:hidden;z-index:300;animation:slideDown .2s ease}
    .ep-search-item{padding:10px 14px;cursor:pointer;font-size:13px;transition:background .15s;color:var(--text)}
    .ep-search-item:hover{background:var(--surf2)}

    /* Landing slide */
    .ep-slide-enter{animation:fadeUp .5s ease}
    .ep-feature-card{background:var(--surf2);border:1.5px solid var(--border);border-radius:16px;padding:18px;text-align:left;animation:fadeUp .4s ease both;transition:all .25s}
    .ep-feature-card:hover{border-color:var(--accent);transform:translateY(-3px)}

    /* Scratchpad */
    .ep-scratch-tool{padding:6px 12px;border-radius:9px;border:1.5px solid var(--border);background:var(--surf2);color:var(--text);font-size:12px;font-weight:600;cursor:pointer;transition:all .2s;font-family:inherit}
    .ep-scratch-tool.active{background:var(--accent);color:#fff;border-color:var(--accent)}

    /* Violation counter */
    .ep-viol{position:fixed;top:74px;right:16px;background:rgba(249,79,123,.12);border:1.5px solid rgba(249,79,123,.35);border-radius:12px;padding:8px 14px;font-size:12px;font-weight:700;color:var(--rose);z-index:500;animation:pulse 2s ease-in-out infinite}
    /* Dashboard responsive grid */
    .ep-dash-main { display: grid; grid-template-columns: 1fr 320px; gap: 20px; }
    .ep-dash-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 22px; }
    .ep-dash-actions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .ep-exams-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 18px; }
    .ep-exams-header { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 22px; }
    .ep-exams-search { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }

    @media(max-width:1100px){
      .ep-dash-main { grid-template-columns: 1fr; }
      .ep-dash-right { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
    }
    @media(max-width:860px){
      .ep-dash-stats { grid-template-columns: repeat(2, 1fr); }
      .ep-dash-actions { grid-template-columns: repeat(3, 1fr); }
    }
    @media(max-width:600px){
      .ep-dash-stats { grid-template-columns: repeat(2, 1fr); gap: 10px; }
      .ep-dash-actions { grid-template-columns: repeat(2, 1fr); }
      .ep-exams-grid { grid-template-columns: 1fr; }
      .ep-dash-right { grid-template-columns: 1fr; }
      .ep-hero-btns { flex-direction: column; width: 100%; }
      .ep-hero-btns .ep-btn { width: 100%; justify-content: center; }
    }
  `;
}

/* ─── Context ─── */
export const ThemeCtx = createContext({
  themeKey: "aurora",
  setTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [themeKey, setThemeKey] = useState(() => {
    return localStorage.getItem("ep-theme") || "aurora";
  });

  const setTheme = (key) => {
    if (THEMES[key]) {
      setThemeKey(key);
      localStorage.setItem("ep-theme", key);
    }
  };

  useEffect(() => {
    injectStyles(themeKey);
  }, [themeKey]);

  return (
    <ThemeCtx.Provider value={{ themeKey, setTheme }}>
      {children}
    </ThemeCtx.Provider>
  );
}
