const DEFAULTS = {
  URLS: [
    'https://blog2.qhub.de5.net#de5.net',
		'https://blog2.ghub.eu.cc#eu.cc',
		'https://blog2.qhub.cc.cd#cc.cd',
		'https://blog2.qhub.ccwu.cc#ccwu.cc',
		'https://blog2.qhub.indevs.in#indevs.in',
		'https://blog22.youxiu688.dpdns.org#dpdns.org'
  ],
  NAME: "My Blog",
  TITLE: "BlogCDN 智能路由",
  ICO: "https://img.qhub.de5.net/file/1787650682905_666.webp",
  PNG: "https://img.qhub.de5.net/file/1787650682905_666.webp",
  IMG: "https://img.qhub.de5.net/file/1787650690458_桌面.webp",
  BEIAN: 'Powered by <a href="https://github.com/cmliu/Blog-CDN-Gateway" target="_blank" rel="noopener noreferrer">Blog-CDN-Gateway</a>',
  JUMP_DELAY: 3000,
  TEST_COUNT: 3,
  TEST_TIMEOUT: 3500,
  RECHECK_TIMEOUT: 2500
};

export async function handleRequest(request, env = {}) {
  const reqUrl = new URL(request.url);
  const cfg = getConfig(env);
  if (reqUrl.pathname === "/favicon.ico" && cfg.ICO) {
    return Response.redirect(cfg.ICO, 302);
  }

  const html = renderPage({
    urls: cfg.URLS,
    path: reqUrl.pathname,
    search: reqUrl.search,
    name: cfg.NAME,
    title: cfg.TITLE,
    icon: cfg.ICO,
    avatar: cfg.PNG,
    background: cfg.IMG,
    footer: cfg.BEIAN,
    jumpDelay: cfg.JUMP_DELAY,
    testCount: cfg.TEST_COUNT,
    testTimeout: cfg.TEST_TIMEOUT,
    recheckTimeout: cfg.RECHECK_TIMEOUT
  });

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=UTF-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin"
    }
  });
}

function getConfig(env) {
  const read = (key) => env[key] ?? DEFAULTS[key];
  const list = parseUrls(read("URLS"));
  return {
    URLS: list,
    NAME: String(read("NAME")),
    TITLE: String(read("TITLE")),
    ICO: String(read("ICO") || ""),
    PNG: String(read("PNG") || ""),
    IMG: String(read("IMG") || ""),
    BEIAN: String(read("BEIAN")),
    JUMP_DELAY: clampNumber(read("JUMP_DELAY"), 600, 0, 10000),
    TEST_COUNT: 3,
    TEST_TIMEOUT: clampNumber(read("TEST_TIMEOUT"), 3500, 800, 15000),
    RECHECK_TIMEOUT: clampNumber(read("RECHECK_TIMEOUT"), 2500, 500, 10000)
  };
}

function clampNumber(value, fallback, min, max) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function parseUrls(value) {
  const entries = Array.isArray(value)
    ? value
    : String(value || "").split(/[\n,\t]+/);
  return entries.map((entry) => String(entry).trim()).filter(Boolean).map((entry, index) => {
    const hash = entry.indexOf("#");
    const rawUrl = (hash < 0 ? entry : entry.slice(0, hash)).trim();
    const label = (hash < 0 ? "" : entry.slice(hash + 1)).trim();
    try {
      const u = new URL(rawUrl);
      if (!["http:", "https:"].includes(u.protocol)) return null;
      u.hash = "";
      return { url: u.origin + u.pathname.replace(/\/+$/, ""), name: label || `线路 ${index + 1}` };
    } catch {
      return null;
    }
  }).filter(Boolean);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}

function renderPage(data) {
  const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
  const background = data.background
    ? `url("${escapeHtml(data.background)}")`
    : "var(--default-bg)";
  const iconTag = data.icon ? `<link rel="icon" href="${escapeHtml(data.icon)}">` : "";
  const avatarTag = data.avatar
    ? `<img class="logo" src="${escapeHtml(data.avatar)}" alt="Logo">`
    : `<div class="logo logo-fallback" aria-label="Logo">CDN</div>`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${escapeHtml(data.name)} - ${escapeHtml(data.title)}</title>
${iconTag}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--primary:#10b981;--accent:#2563eb;--danger:#dc2626;--page:#eef2ff;--default-bg:linear-gradient(135deg,rgba(14,165,233,.18),transparent 34%),linear-gradient(315deg,rgba(16,185,129,.18),transparent 38%),repeating-linear-gradient(90deg,rgba(37,99,235,.08) 0 1px,transparent 1px 72px),repeating-linear-gradient(0deg,rgba(37,99,235,.06) 0 1px,transparent 1px 72px),linear-gradient(135deg,#f8fafc 0%,#ecfeff 46%,#eef2ff 100%);--overlay:linear-gradient(135deg,rgba(255,255,255,.12),rgba(15,23,42,.18)),rgba(0,0,0,.08);--panel:rgba(255,255,255,.78);--border:rgba(255,255,255,.56);--text:#1f2937;--secondary:#4b5563;--muted:#6b7280;--shadow:0 24px 70px rgba(15,23,42,.18);--item:rgba(255,255,255,.64);--item-hover:rgba(255,255,255,.92);--item-border:rgba(255,255,255,.36);--fastest:rgba(236,253,245,.92);--fastest-border:#34d399;--good:#047857;--good-bg:#dcfce7;--fair:#b45309;--fair-bg:#fef3c7;--poor:#b91c1c;--poor-bg:#fee2e2;--checking:rgba(0,0,0,.05);--footer-border:rgba(148,163,184,.22)}
@media(prefers-color-scheme:dark){:root{--primary:#34d399;--accent:#60a5fa;--danger:#f87171;--page:#020617;--default-bg:linear-gradient(135deg,rgba(37,99,235,.22),transparent 36%),linear-gradient(315deg,rgba(16,185,129,.14),transparent 40%),repeating-linear-gradient(90deg,rgba(148,163,184,.08) 0 1px,transparent 1px 72px),repeating-linear-gradient(0deg,rgba(148,163,184,.06) 0 1px,transparent 1px 72px),linear-gradient(135deg,#020617 0%,#0f172a 52%,#111827 100%);--overlay:linear-gradient(135deg,rgba(15,23,42,.28),rgba(0,0,0,.58)),rgba(0,0,0,.46);--panel:rgba(17,24,39,.78);--border:rgba(255,255,255,.12);--text:#f3f4f6;--secondary:#9ca3af;--muted:#94a3b8;--shadow:0 24px 70px rgba(0,0,0,.35);--item:rgba(31,41,55,.6);--item-hover:rgba(31,41,55,.9);--item-border:rgba(255,255,255,.1);--fastest:rgba(6,95,70,.32);--fastest-border:#059669;--good:#34d399;--good-bg:rgba(5,150,105,.2);--fair:#fbbf24;--fair-bg:rgba(217,119,6,.22);--poor:#f87171;--poor-bg:rgba(220,38,38,.22);--checking:rgba(255,255,255,.1);--footer-border:rgba(148,163,184,.18)}}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:Outfit,sans-serif;position:relative;min-height:100vh;min-height:100svh;display:flex;justify-content:center;align-items:center;background:var(--page) ${background} center/cover fixed;color:var(--text);overflow-x:hidden;padding:32px 16px}
body:before{content:"";position:fixed;inset:0;background:var(--overlay);backdrop-filter:blur(4px);pointer-events:none;z-index:0;transition:background .3s}
.container{position:relative;z-index:1;background:var(--panel);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid var(--border);border-radius:12px;padding:28px;width:min(92vw,760px);box-shadow:var(--shadow);display:grid;gap:24px;transform:translateY(20px);opacity:0;animation:slideUp .8s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes slideUp{to{transform:translateY(0);opacity:1}}.topbar{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:18px;align-items:center}.logo-wrapper{position:relative;width:84px;height:84px}.logo{width:100%;height:100%;border-radius:50%;border:4px solid rgba(255,255,255,.78);object-fit:cover;box-shadow:0 12px 28px rgba(15,23,42,.18);transition:transform .5s}.logo-fallback{display:grid;place-items:center;background:linear-gradient(135deg,#10b981,#2563eb);color:white;font-weight:700}.logo-wrapper.is-ready .logo:hover{transform:scale(1.05) rotate(5deg)}.status-ring{position:absolute;inset:-7px;border-radius:50%;border:2px solid transparent;border-top-color:var(--primary);border-right-color:var(--accent);opacity:0;transition:opacity .25s}.logo-wrapper.is-ready .status-ring{animation:spin 2s linear infinite;opacity:1}@keyframes spin{to{transform:rotate(360deg)}}.header-copy{min-width:0}.eyebrow{color:var(--muted);font-size:12px;font-weight:700;margin-bottom:5px;text-transform:uppercase}h1{font-size:30px;line-height:1.18;font-weight:700;background:linear-gradient(135deg,var(--text),var(--accent));-webkit-background-clip:text;-webkit-text-fill-color:transparent;overflow-wrap:anywhere}.subtitle{font-size:15px;color:var(--secondary);margin-top:8px}.subtitle.success{color:var(--primary)}.subtitle.error{color:var(--danger)}.summary-badge{justify-self:end;min-width:112px;border-radius:8px;border:1px solid rgba(16,185,129,.22);background:rgba(236,253,245,.7);color:var(--primary);display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 14px;font-size:13px;font-weight:700;white-space:nowrap}.summary-badge.error{border-color:rgba(220,38,38,.28);background:rgba(254,226,226,.72);color:var(--danger)}@media(prefers-color-scheme:dark){.summary-badge{background:rgba(5,150,105,.14);border-color:rgba(52,211,153,.24)}.summary-badge.error{background:rgba(127,29,29,.34);border-color:rgba(248,113,113,.24)}}.status-dot{width:8px;height:8px;border-radius:50%;background:currentColor;box-shadow:0 0 0 4px rgba(16,185,129,.14)}.url-list{width:100%;list-style:none;display:flex;flex-direction:column;gap:10px}.url-item{background:var(--item);padding:14px 16px;border-radius:8px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center;transition:all .3s cubic-bezier(.4,0,.2,1);border:1px solid var(--item-border);opacity:0;animation:fadeIn .5s ease forwards}.url-item:nth-child(1){animation-delay:.2s}.url-item:nth-child(2){animation-delay:.3s}.url-item:nth-child(3){animation-delay:.4s}.url-item:nth-child(4){animation-delay:.5s}.url-item:nth-child(5){animation-delay:.6s}.url-item:nth-child(6){animation-delay:.7s}@keyframes fadeIn{to{opacity:1}}.url-item:hover{background:var(--item-hover);transform:translateY(-2px);box-shadow:0 10px 24px rgba(15,23,42,.08)}.url-item.fastest{background:var(--fastest);border-color:var(--fastest-border);box-shadow:0 8px 20px rgba(16,185,129,.15);position:relative;overflow:hidden}.url-item.fastest:before{content:"";position:absolute;top:0;left:-100%;width:100%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:shine .8s ease-in-out forwards}@keyframes shine{to{left:100%}}.url-info{display:flex;position:relative;min-width:0;padding-left:20px}.url-info:before{content:"";position:absolute;top:8px;left:0;width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px rgba(37,99,235,.12)}.url-name{font-weight:600;font-size:16px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.url-latency{font-size:15px;font-weight:600;min-height:36px;padding:0 16px;border-radius:8px;background:var(--checking);min-width:98px;display:flex;align-items:center;justify-content:center;transition:all .3s;white-space:nowrap}.latency-good{color:var(--good);background:var(--good-bg)}.latency-fair{color:var(--fair);background:var(--fair-bg)}.latency-poor{color:var(--poor);background:var(--poor-bg)}.latency-checking{color:var(--secondary);animation:pulse 1.5s infinite}@keyframes pulse{50%{opacity:.55}}.footer{border-top:1px solid var(--footer-border);padding-top:18px;margin-top:2px;font-size:13px;color:var(--secondary);text-align:center}.footer a{color:var(--primary);text-decoration:none;font-weight:600;position:relative}.footer a:after{content:"";position:absolute;bottom:-2px;left:0;width:0;height:2px;background:var(--primary);transition:width .3s}.footer a:hover:after{width:100%}
@media(max-width:640px){body{align-items:center;padding:18px 12px}body.short{align-items:flex-start}.container{width:100%;padding:22px;gap:20px}.topbar{grid-template-columns:auto minmax(0,1fr);gap:14px}.logo-wrapper{width:68px;height:68px}h1{font-size:26px}.summary-badge{grid-column:1/-1;justify-self:stretch}.url-item{grid-template-columns:minmax(0,1fr);gap:12px}.url-latency{width:100%}}
</style>
</head>
<body>
<div class="container">
 <div class="topbar">
  <div class="logo-wrapper"><div class="status-ring"></div>${avatarTag}</div>
  <div class="header-copy"><div class="eyebrow">${escapeHtml(data.name)}</div><h1>${escapeHtml(data.title)}</h1><div class="subtitle">正在为您寻找最佳线路...</div></div>
  <div class="summary-badge"><span class="status-dot"></span><span class="summary-label">实时测速</span></div>
 </div>
 <ul class="url-list" id="urlList"></ul>
 <div class="footer">${data.footer}</div>
</div>
<script>
const routes=${json(data.urls)}, currentPath=${json(data.path)}, currentSearch=${json(data.search)};
const jumpDelay=${data.jumpDelay}, sampleCount=${data.testCount}, timeoutMs=${data.testTimeout}, recheckTimeout=${data.recheckTimeout};
const list=document.getElementById("urlList"), container=document.querySelector(".container"), logoWrap=document.querySelector(".logo-wrapper"), logo=document.querySelector(".logo");
const subtitle=document.querySelector(".subtitle"), badge=document.querySelector(".summary-badge"), badgeLabel=document.querySelector(".summary-label");
function fit(){const mobile=matchMedia("(max-width:640px)").matches;const h=visualViewport?.height||innerHeight;const s=getComputedStyle(document.body);document.body.classList.toggle("short",mobile&&container.offsetHeight+parseFloat(s.paddingTop)+parseFloat(s.paddingBottom)>h)}
function latencyText(ms){return (ms/1000).toFixed(ms<1000?2:1)+" 秒"}
function paintLatency(el,ms,ok){el.className="url-latency "+(ok?(ms<=1000?"latency-good":ms<=2000?"latency-fair":"latency-poor"):"latency-poor")}
function joinTarget(base){const target=new URL(base);target.pathname=target.pathname.replace(/\\/$/,"")+currentPath;target.search=currentSearch;return target.href}
routes.forEach((r,i)=>{const li=document.createElement("li");li.className="url-item";li.id="item-"+i;const info=document.createElement("span");info.className="url-info";const name=document.createElement("span");name.className="url-name";name.textContent=r.name;info.append(name);const latency=document.createElement("span");latency.className="url-latency latency-checking";latency.id="latency-"+i;latency.textContent="测速中";li.append(info,latency);list.append(li)});
function probe(url,timeout=timeoutMs){return new Promise(async resolve=>{const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),timeout), start=performance.now();try{const response=await fetch(url,{method:"HEAD",mode:"cors",cache:"no-store",redirect:"follow",signal:ctl.signal});const ms=performance.now()-start;resolve({ok:response.status>=200&&response.status<400,ms,status:response.status})}catch(e){resolve({ok:false,ms:null,status:0,error:e?.name||"network"})}finally{clearTimeout(timer)}})}
function median(values){const a=[...values].sort((x,y)=>x-y),m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2}
async function testRoute(route,index){const samples=[];let lastStatus=0;for(let n=0;n<sampleCount;n++){const result=await probe(route.url);lastStatus=result.status;if(result.ok)samples.push(result.ms)}const ok=samples.length>0;return {route,index,ok,ms:ok?median(samples):null,samples,lastStatus}}
async function revalidate(candidate){const result=await probe(candidate.route.url,recheckTimeout);return result.ok}
async function run(){if(!routes.length){subtitle.textContent="没有配置可用线路";subtitle.classList.add("error");badge.classList.add("error");badgeLabel.textContent="检测失败";return}
 const results=await Promise.all(routes.map(testRoute));
 results.forEach(r=>{const el=document.getElementById("latency-"+r.index);el.textContent=r.ok?latencyText(r.ms):(r.lastStatus?"HTTP "+r.lastStatus:"失败");paintLatency(el,r.ms,r.ok)});
 fit();const ranked=results.filter(r=>r.ok).sort((a,b)=>a.ms-b.ms);
 if(!ranked.length){subtitle.textContent="所有线路均不可用，请检查 CDN 跨域设置";subtitle.classList.add("error");badge.classList.add("error");badgeLabel.textContent="检测失败";return}
 let selected=null;
 for(const candidate of ranked){subtitle.textContent="正在确认最优线路："+candidate.route.name;if(await revalidate(candidate)){selected=candidate;break}
  const el=document.getElementById("latency-"+candidate.index);el.textContent="复测失败";paintLatency(el,0,false)}
 if(!selected){subtitle.textContent="测速线路在跳转前均失效，请稍后重试";subtitle.classList.add("error");badge.classList.add("error");badgeLabel.textContent="检测失败";return}
 document.getElementById("item-"+selected.index).classList.add("fastest");subtitle.textContent="即将跳转至: "+selected.route.name+"（中位数 "+latencyText(selected.ms)+"）";subtitle.classList.add("success");badgeLabel.textContent="命中线路";fit();
 setTimeout(()=>location.replace(joinTarget(selected.route.url)),jumpDelay)
}
if(logo&&logo.complete&&logo.naturalWidth>0)logoWrap.classList.add("is-ready");else if(logo)logo.addEventListener("load",()=>logoWrap.classList.add("is-ready"),{once:true});
addEventListener("resize",fit);if(visualViewport)visualViewport.addEventListener("resize",fit);addEventListener("load",fit);fit();run();
</script>
</body></html>`;
}
