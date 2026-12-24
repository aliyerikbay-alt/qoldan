const DEFAULT_DATA = {
  name: "QOLDAN",
  slogan: "Сіздің сенімді серіктесіңіз",
  theme: "#6d5dfc",
  logo: "",
  banner: "",
  whatsappMessage: "Сәлеметсіз бе! Номер айтасыз ба, төлем жіберейін деп едім",
  links: {
    kaspiNumber: { enabled: true, value: "+7 777 123 45 67" },
    kaspiPay: { enabled: true, value: "kaspi.kz/pay" },
    halyk: { enabled: false, value: "" },
    freedom: { enabled: false, value: "" },
    twoGis: { enabled: false, value: "" },
    telegram: { enabled: true, value: "@qoldan_kz" },
    whatsapp: { enabled: true, value: "+77771234567" },
    whatsappGroup: { enabled: false, value: "" },
    instagram: { enabled: true, value: "@qoldan.kz" },
    facebook: { enabled: false, value: "" },
    tiktok: { enabled: false, value: "" },
    linkedin: { enabled: false, value: "" },
    gmail: { enabled: true, value: "hello@qoldan.kz" }
  },
  wifiName: "",
  wifiPassword: "",
  active: true
};

const LINK_META = {
  kaspiNumber: ["Kaspi номер", "phone", "#ef3f42"],
  kaspiPay: ["Kaspi Pay", "credit-card", "#ef3f42"],
  halyk: ["Halyk Bank", "landmark", "#30a8a1"],
  freedom: ["Freedom Bank", "landmark", "#1f6f43"],
  twoGis: ["2GIS", "map-pin", "#35a44a"],
  telegram: ["Telegram", "send", "#229ed9"],
  whatsapp: ["WhatsApp", "message-circle", "#25d366"],
  whatsappGroup: ["WhatsApp тобы", "users", "#25d366"],
  instagram: ["Instagram", "instagram", "linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)"],
  facebook: ["Facebook", "facebook", "#1877f2"],
  tiktok: ["TikTok", "music-2", "#111827"],
  linkedin: ["LinkedIn", "linkedin", "#0a66c2"],
  gmail: ["Gmail", "mail", "#ea4335"]
};

const STORAGE_KEY = "qoldan-profile-v1";
const USER_KEY = "qoldan-users-v1";
const SESSION_KEY = "qoldan-session-v1";
let state = loadProfile();
let currentView = "home";
let modal = null;

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadProfile() {
  try {
    return { ...deepClone(DEFAULT_DATA), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return deepClone(DEFAULT_DATA);
  }
}

function saveProfile() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  document.documentElement.style.setProperty("--brand", state.theme);
  document.documentElement.style.setProperty("--brand-rgb", hexToRgb(state.theme));
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2400);
}

function icons() {
  document.querySelectorAll("i[data-lucide]").forEach(icon => {
    icon.classList.add(`icon-${icon.dataset.lucide}`);
  });
}

function renderQR(container, text, size) {
  container.innerHTML = "";
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  container.innerHTML = qr.createImgTag(Math.max(2, Math.floor(size / qr.getModuleCount())), 4);
  const img = container.querySelector("img");
  if (img) {
    img.style.width = `${size}px`;
    img.style.height = `${size}px`;
  }
}

function appFrame(content, title = "Басты бет") {
  document.getElementById("app").innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand"><div class="brand-mark">Q</div><span>QOLDAN</span></div>
        <nav class="nav">
          ${navItem("home","layout-dashboard","Басты бет")}
          ${navItem("links","link-2","Сілтемелер")}
          ${navItem("card","badge","Визитка")}
          ${navItem("poster","qr-code","QR постер")}
          ${navItem("admin","settings","Кабинет")}
        </nav>
        <div class="sidebar-bottom">
          <nav class="nav"><button onclick="logout()"><i data-lucide="log-out"></i>Шығу</button></nav>
        </div>
      </aside>
      <main class="main">
        <header class="topbar">
          <div class="topbar-title">${title}</div>
          <div class="top-actions">
            <button class="btn btn-ghost" onclick="openPreview()">Профильді көру</button>
            <div class="avatar">${escapeHtml((getSession()?.name || "Q")[0].toUpperCase())}</div>
          </div>
        </header>
        <div class="content">${content}</div>
      </main>
      <nav class="mobile-nav">
        ${mobileNav("home","layout-dashboard","Басты")}
        ${mobileNav("links","link-2","Сілтемелер")}
        ${mobileNav("card","badge","Визитка")}
        ${mobileNav("poster","qr-code","Постер")}
        ${mobileNav("admin","settings","Кабинет")}
      </nav>
    </div>
    ${modal || ""}
  `;
  icons();
}

function navItem(view, icon, label) {
  return `<button class="${currentView===view?'active':''}" onclick="navigate('${view}')"><i data-lucide="${icon}"></i>${label}</button>`;
}
function mobileNav(view, icon, label) {
  return `<button class="${currentView===view?'active':''}" onclick="navigate('${view}')"><i data-lucide="${icon}"></i><span>${label}</span></button>`;
}

function navigate(view) {
  currentView = view;
  modal = null;
  if (view === "home") renderHome();
  if (view === "links") renderLinks();
  if (view === "card") renderCard();
  if (view === "poster") renderPoster();
  if (view === "admin") renderAdmin();
}

function renderHome() {
  const content = `
    <div class="grid">
      <div class="card">
        <div class="card-head"><div><div class="card-title">Басты бет параметрлері</div><div class="card-subtitle">Логотип, баннер және бренд стилі</div></div></div>
        <div class="cover-upload" id="bannerPreview">
          ${state.banner ? `<img src="${state.banner}" alt="Banner">` : ""}
          <label class="upload-overlay" for="bannerInput"><i data-lucide="image-plus"></i></label>
          <input id="bannerInput" type="file" accept="image/*" hidden>
        </div>
        <div class="profile-row">
          <label class="logo-upload" for="logoInput">
            ${state.logo ? `<img src="${state.logo}" alt="Logo">` : `<div style="height:100%;display:grid;place-items:center;font-weight:800;color:var(--brand)">Q</div>`}
            <span class="logo-add"><i data-lucide="plus" style="width:14px"></i></span>
          </label>
          <input id="logoInput" type="file" accept="image/*" hidden>
          <div class="profile-name"><strong>${escapeHtml(state.name)}</strong><span>${escapeHtml(state.slogan)}</span></div>
        </div>
        <div class="form-grid" style="margin-top:18px">
          <div class="field"><label>Аты</label><input id="profileName" value="${escapeHtml(state.name)}" maxlength="40"></div>
          <div class="field"><label>Қысқа ұран</label><input id="profileSlogan" value="${escapeHtml(state.slogan)}" maxlength="80"></div>
          <div class="field full"><label>Бренд түсі</label><div class="theme-dots">
            ${["#6d5dfc","#0d9488","#2563eb","#dc2626","#db2777","#111827"].map(c => `<button class="theme-dot ${state.theme===c?'selected':''}" style="background:${c}" onclick="setTheme('${c}')"></button>`).join("")}
            <input type="color" value="${state.theme}" onchange="setTheme(this.value)" style="width:32px;height:32px;border:0;padding:0;background:none">
          </div></div>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:18px"><button class="btn btn-primary" onclick="saveHome()">Сақтау</button></div>
      </div>
      ${previewCard()}
    </div>`;
  appFrame(content);
  bindImage("bannerInput", "banner");
  bindImage("logoInput", "logo");
  applyTheme();
}

function previewCard() {
  const links = Object.entries(state.links).filter(([,v]) => v.enabled).slice(0,5).map(([key,v]) => {
    const meta = LINK_META[key];
    return `<a class="preview-link" style="background:${meta[2]}" href="${linkHref(key,v.value)}" target="_blank"><i data-lucide="${meta[1]}" style="width:16px"></i>${escapeHtml(meta[0])}</a>`;
  }).join("");
  return `<aside class="card preview-card">
    <div class="preview-banner">${state.banner ? `<img src="${state.banner}" alt="">` : ""}</div>
    <div class="preview-body">
      ${state.logo ? `<img class="preview-logo" src="${state.logo}" alt="">` : `<div class="preview-logo preview-logo-placeholder">Q</div>`}
      <h2>${escapeHtml(state.name)}</h2><p>${escapeHtml(state.slogan)}</p>
      <div class="preview-actions">${links}</div>
    </div>
  </aside>`;
}

function bindImage(inputId, field) {
  const input = document.getElementById(inputId);
  input?.addEventListener("change", async e => {
    const file = e.target.files[0];
    if (!file) return;
    state[field] = await compressImage(file);
    saveProfile();
    renderHome();
    toast("Сурет сақталды");
  });
}

function compressImage(file) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 900;
        const ratio = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", .78));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function setTheme(color) {
  state.theme = color;
  saveProfile();
  renderHome();
}

function saveHome() {
  state.name = document.getElementById("profileName").value.trim() || "QOLDAN";
  state.slogan = document.getElementById("profileSlogan").value.trim();
  saveProfile();
  toast("Өзгерістер сақталды");
  renderHome();
}

function applyTheme() {
  document.documentElement.style.setProperty("--brand", state.theme);
  document.documentElement.style.setProperty("--brand-rgb", hexToRgb(state.theme));
}

function renderLinks() {
  const rows = Object.entries(LINK_META).map(([key, meta]) => {
    const item = state.links[key] || { enabled:false, value:"" };
    return `<div class="link-row">
      <div class="link-icon" style="${meta[2].startsWith("linear") ? `background:${meta[2]}` : `background:${meta[2]}`}"><i data-lucide="${meta[1]}" style="width:18px"></i></div>
      <div class="link-info"><strong>${meta[0]}</strong><span>${escapeHtml(item.value || "Сілтеме қосылмаған")}</span></div>
      <button class="switch ${item.enabled?'on':''}" onclick="toggleLink('${key}')"><span></span></button>
    </div>`;
  }).join("");
  const content = `<div class="grid">
    <div class="card">
      <div class="card-head"><div><div class="card-title">Сілтемелер</div><div class="card-subtitle">Көрсеткіңіз келетін арналарды қосыңыз</div></div></div>
      <div class="links-list">${rows}</div>
    </div>
    ${previewCard()}
  </div>`;
  appFrame(content, "Сілтемелер");
}

function toggleLink(key) {
  const item = state.links[key];
  item.enabled = !item.enabled;
  if (item.enabled) openLinkModal(key);
  else { saveProfile(); renderLinks(); toast("Сілтеме өшірілді"); }
}

function openLinkModal(key) {
  const meta = LINK_META[key];
  const item = state.links[key];
  const markup = `<div class="modal-backdrop" id="activeModal" onclick="closeModal(event)">
    <div class="modal" onclick="event.stopPropagation()">
      <div class="modal-head"><h3>${meta[0]}</h3><button class="icon-btn" onclick="closeModal()"><i data-lucide="x"></i></button></div>
      <div class="field"><label>${key === "kaspiNumber" || key === "whatsapp" ? "Нөмір немесе сілтеме" : "Сілтеме"}</label>
        <input id="linkValue" value="${escapeHtml(item.value)}" placeholder="${placeholderFor(key)}"></div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
        <button class="btn btn-secondary" onclick="closeModal()">Болдырмау</button>
        <button class="btn btn-primary" onclick="saveLink('${key}')">Сақтау</button>
      </div>
    </div>
  </div>`;
  const wrapper = document.createElement("div");
  wrapper.innerHTML = markup;
  document.body.appendChild(wrapper.firstElementChild);
  icons();
}

function placeholderFor(key) {
  const map = { kaspiNumber:"+7 777 123 45 67", kaspiPay:"https://kaspi.kz/pay/...", telegram:"@qoldan_kz", whatsapp:"+77771234567", whatsappGroup:"https://chat.whatsapp.com/...", instagram:"@qoldan.kz", gmail:"hello@qoldan.kz" };
  return map[key] || "https://";
}

function saveLink(key) {
  state.links[key].value = document.getElementById("linkValue").value.trim();
  saveProfile();
  closeModal();
  renderLinks();
  toast("Сілтеме сақталды");
}

function closeModal(event) {
  if (event && event.target !== event.currentTarget) return;
  modal = null;
  document.getElementById("activeModal")?.remove();
}

function currentTitle() {
  return { home:"Басты бет", links:"Сілтемелер", card:"Визитка", poster:"QR постер", admin:"Кабинет" }[currentView] || "Басты бет";
}

function linkHref(key, value) {
  if (!value) return "#";
  if (["telegram"].includes(key)) return `https://t.me/${value.replace("@","")}`;
  if (["whatsapp","kaspiNumber"].includes(key)) {
    const phone = value.replace(/\D/g,"");
    if (key === "whatsapp") {
      return `https://wa.me/${phone}?text=${encodeURIComponent(state.whatsappMessage)}`;
    }
  }
  if (["instagram"].includes(key)) return `https://instagram.com/${value.replace("@","")}`;
  if (["facebook"].includes(key)) return value.startsWith("http") ? value : `https://facebook.com/${value}`;
  if (["tiktok"].includes(key)) return value.startsWith("http") ? value : `https://tiktok.com/@${value.replace("@","")}`;
  if (["linkedin"].includes(key)) return value.startsWith("http") ? value : `https://linkedin.com/in/${value}`;
  if (["gmail"].includes(key)) return `mailto:${value}`;
  if (["whatsappGroup"].includes(key)) return value;
  if (["twoGis"].includes(key)) return value.startsWith("http") ? value : `https://2gis.kz/search/${encodeURIComponent(value)}`;
  if (key === "kaspiNumber") return `tel:${value}`;
  return value.startsWith("http") ? value : `https://${value}`;
}

function openPreview() {
  const preview = document.createElement("div");
  preview.className = "modal-backdrop";
  preview.innerHTML = `<div class="modal" style="width:min(390px,100%)">
    <div class="modal-head"><h3>Профиль көрінісі</h3><button class="icon-btn" onclick="this.closest('.modal-backdrop').remove()"><i data-lucide="x"></i></button></div>
    ${previewCard()}
  </div>`;
  document.body.appendChild(preview);
  icons();
}

function renderCard() {
  const content = `<div class="grid">
    <div class="card">
      <div class="card-head"><div><div class="card-title">Жеке визитка</div><div class="card-subtitle">Клиентке жіберуге және басып шығаруға дайындаңыз</div></div></div>
      <div class="form-grid">
        <div class="field"><label>Аты-жөні</label><input id="bcName" value="Айдос Қасымов"></div>
        <div class="field"><label>Қызметі</label><input id="bcRole" value="Қарым-қатынас менеджері"></div>
        <div class="field"><label>Нөмірі</label><input id="bcPhone" value="+7 777 123 45 67"></div>
        <div class="field"><label>Email</label><input id="bcEmail" value="hello@qoldan.kz"></div>
        <div class="field full"><label>Фото</label><input id="bcPhoto" type="file" accept="image/*"></div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px">
        <button class="btn btn-secondary" onclick="downloadVCard()"><i data-lucide="contact" style="width:16px"></i>vCard сақтау</button>
        <button class="btn btn-primary" onclick="updateCardPreview()">QR жаңарту</button>
      </div>
    </div>
    <aside class="card" style="padding:18px">
      <div id="businessCardPreview" class="business-card-preview">
        <div class="bc-top">
          <div id="bcPhotoPreview" class="bc-photo" style="display:grid;place-items:center;background:rgba(255,255,255,.12)">A</div>
          <div class="bc-info"><h3 id="bcNamePreview">Айдос Қасымов</h3><p id="bcRolePreview">Қарым-қатынас менеджері</p></div>
        </div>
        <div class="bc-bottom">
          <div><strong id="bcPhonePreview">+7 777 123 45 67</strong><small id="bcEmailPreview">hello@qoldan.kz</small></div>
          <div class="bc-qr" id="bcQr"></div>
        </div>
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:12px" onclick="downloadCardImage()">Визитканы суретке сақтау</button>
    </aside>
  </div>`;
  appFrame(content, "Визитка");
  ["bcName","bcRole","bcPhone","bcEmail"].forEach(id => document.getElementById(id).addEventListener("input", updateCardPreview));
  document.getElementById("bcPhoto").addEventListener("change", async e => {
    const file = e.target.files[0];
    if (!file) return;
    const data = await compressImage(file);
    const photo = document.getElementById("bcPhotoPreview");
    photo.innerHTML = `<img src="${data}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`;
  });
  updateCardPreview();
}

function updateCardPreview() {
  document.getElementById("bcNamePreview").textContent = document.getElementById("bcName").value;
  document.getElementById("bcRolePreview").textContent = document.getElementById("bcRole").value;
  document.getElementById("bcPhonePreview").textContent = document.getElementById("bcPhone").value;
  document.getElementById("bcEmailPreview").textContent = document.getElementById("bcEmail").value;
  const qr = document.getElementById("bcQr");
  const vcard = makeVCard();
  renderQR(qr, vcard, 66);
}

function makeVCard() {
  const name = document.getElementById("bcName")?.value || "QOLDAN";
  const role = document.getElementById("bcRole")?.value || "";
  const phone = document.getElementById("bcPhone")?.value || "";
  const email = document.getElementById("bcEmail")?.value || "";
  const parts = name.trim().split(/\s+/);
  const first = parts.shift() || name;
  const last = parts.join(" ");
  return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nN:${last};${first};;;\nORG:QOLDAN\nTITLE:${role}\nTEL;TYPE=CELL:${phone}\nEMAIL:${email}\nEND:VCARD`;
}

function downloadVCard() {
  const blob = new Blob([makeVCard()], { type:"text/vcard;charset=utf-8" });
  downloadBlob(blob, "qoldan-contact.vcf");
  toast("Контакт сақталды");
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

function downloadCardImage() {
  const card = document.getElementById("businessCardPreview");
  const canvas = document.createElement("canvas");
  canvas.width = 1000; canvas.height = 630;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0,0,1000,630);
  gradient.addColorStop(0,"#171a24"); gradient.addColorStop(1,"#30364b");
  ctx.fillStyle = gradient; ctx.fillRect(0,0,1000,630);
  ctx.fillStyle = state.theme; ctx.beginPath(); ctx.arc(900,-40,200,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#fff";
  ctx.font="800 46px Manrope";
  ctx.fillText(document.getElementById("bcName").value,150,250);
  ctx.font="500 26px Manrope"; ctx.fillStyle="#cfd4e3";
  ctx.fillText(document.getElementById("bcRole").value,150,300);
  ctx.fillStyle="#fff"; ctx.font="700 30px Manrope";
  ctx.fillText(document.getElementById("bcPhone").value,55,540);
  ctx.font="500 22px Manrope"; ctx.fillStyle="#cfd4e3";
  ctx.fillText(document.getElementById("bcEmail").value,55,575);
  const qrImg = card.querySelector("img");
  if (qrImg) {
    ctx.fillStyle="#fff"; ctx.fillRect(805,410,140,140);
    ctx.drawImage(qrImg,812,417,126,126);
  }
  canvas.toBlob(blob => downloadBlob(blob,"qoldan-vizitka.png"));
  toast("Визитка суреті дайын");
}

function renderPoster() {
  const content = `<div class="grid">
    <div class="card">
      <div class="card-head"><div><div class="card-title">QR постер</div><div class="card-subtitle">Кафе, дүкен немесе қабылдау пунктіне қойыңыз</div></div></div>
      <div class="wifi-row">
        <div class="field"><label>Wi-Fi аты</label><input id="wifiName" value="${escapeHtml(state.wifiName)}"></div>
        <div class="field"><label>Wi-Fi паролі</label><input id="wifiPassword" value="${escapeHtml(state.wifiPassword)}"></div>
        <button class="btn btn-primary" onclick="saveWifi()">Сақтау</button>
      </div>
      <div style="margin-top:18px;display:flex;justify-content:flex-end">
        <button class="btn btn-primary" onclick="downloadPoster()"><i data-lucide="download" style="width:16px"></i>Постерді жүктеу</button>
      </div>
    </div>
    <aside class="card" style="padding:18px">
      <div class="poster-preview" id="posterPreview">
        ${state.logo ? `<img class="poster-logo" src="${state.logo}" alt="">` : `<div class="poster-logo" style="display:grid;place-items:center;background:var(--brand);color:#fff;font-weight:800;font-size:24px">Q</div>`}
        <h3>${escapeHtml(state.name)}</h3>
        <p>${escapeHtml(state.slogan)}</p>
        <div class="poster-qr" id="posterQr"></div>
        <strong style="display:block;margin-top:8px;font-size:12px">Бізге тапсырыс беріңіз</strong>
        ${state.wifiName ? `<small style="color:${'#687083'};display:block;margin-top:8px">Wi-Fi: ${escapeHtml(state.wifiName)}</small>` : ""}
      </div>
    </aside>
  </div>`;
  appFrame(content, "QR постер");
  const qr = document.getElementById("posterQr");
  renderQR(qr, location.href.split("#")[0], 145);
}

function saveWifi() {
  state.wifiName = document.getElementById("wifiName").value.trim();
  state.wifiPassword = document.getElementById("wifiPassword").value;
  saveProfile();
  toast("Wi-Fi деректері сақталды");
  renderPoster();
}

function downloadPoster() {
  const canvas = document.createElement("canvas");
  canvas.width = 800; canvas.height = 1000;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle="#fff"; ctx.fillRect(0,0,800,1000);
  ctx.fillStyle=state.theme; ctx.fillRect(0,0,800,190);
  ctx.fillStyle="#111827"; ctx.font="800 52px Manrope"; ctx.textAlign="center";
  ctx.fillText(state.name,400,280);
  ctx.font="500 26px Manrope"; ctx.fillStyle="#687083";
  ctx.fillText(state.slogan,400,330);
  ctx.fillStyle="#111827"; ctx.font="800 34px Manrope";
  ctx.fillText("Бізге тапсырыс беріңіз",400,430);
  const posterQr = document.getElementById("posterQr").querySelector("img");
  if (posterQr) ctx.drawImage(posterQr,250,470,300,300);
  ctx.font="600 24px Manrope"; ctx.fillStyle="#687083";
  if (state.wifiName) ctx.fillText(`Wi-Fi: ${state.wifiName}  •  Пароль: ${state.wifiPassword}`,400,865);
  canvas.toBlob(blob => downloadBlob(blob,"qoldan-poster.png"));
  toast("QR постер дайын");
}

function renderAdmin() {
  const session = getSession();
  const content = `<div class="grid">
    <div>
      <div class="card" style="margin-bottom:18px">
        <div class="card-head"><div><div class="card-title">WhatsApp автоматты хабарлама</div><div class="card-subtitle">Клиент WhatsApp батырмасын басқанда автоматты жіберіледі</div></div></div>
        <div class="field"><label>Хабарлама мәтіні</label><textarea id="waMessage" rows="3">${escapeHtml(state.whatsappMessage)}</textarea></div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn btn-primary" onclick="saveMessage()">Хабарламаны сақтау</button></div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">Профиль статусы</div><div class="card-subtitle">Профильге клиенттер қол жеткізуі</div></div></div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div><strong>${state.active ? "Белсенді" : "Өшірулі"}</strong><div class="card-subtitle">${state.active ? "Профиль қабылдауға дайын" : "Профиль уақытша жабылған"}</div></div>
          <button class="switch ${state.active?'on':''}" onclick="toggleActive()"><span></span></button>
        </div>
      </div>
    </div>
    <aside class="card">
      <div class="card-head"><div><div class="card-title">Жеке кабинет</div><div class="card-subtitle">Қауіпсіз қолжетімділік</div></div></div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
        <div class="avatar">${escapeHtml((session?.name || "Q")[0].toUpperCase())}</div>
        <div><strong>${escapeHtml(session?.name || "Пайдаланушы")}</strong><div class="card-subtitle">${escapeHtml(session?.email || "")}</div></div>
      </div>
      ${session?.role === "admin" ? `<button class="btn btn-secondary" style="width:100%" onclick="confirmPayment()">Төлемді растау</button>` : `<div class="card-subtitle">Тариф: базалық</div>`}
    </aside>
  </div>`;
  appFrame(content, "Кабинет");
}

function saveMessage() {
  state.whatsappMessage = document.getElementById("waMessage").value.trim();
  saveProfile();
  toast("Автоматты хабарлама сақталды");
}

function toggleActive() {
  state.active = !state.active;
  saveProfile();
  renderAdmin();
  toast(state.active ? "Профиль іске қосылды" : "Профиль өшірілді");
}

function confirmPayment() {
  const users = JSON.parse(localStorage.getItem(USER_KEY) || "[]");
  users.forEach(user => { user.access = true; });
  localStorage.setItem(USER_KEY, JSON.stringify(users));
  toast("Барлық өңделген төлемдер расталды");
}

function renderAuth(mode = "login") {
  document.getElementById("app").innerHTML = `<main class="auth-screen">
    <section class="auth-card">
      <div class="brand"><div class="brand-mark">Q</div><span>QOLDAN</span></div>
      <h1>${mode === "login" ? "Кабинетке кіру" : "Жаңа аккаунт"}</h1>
      <p class="auth-sub">${mode === "login" ? "Өз профиліңізді басқару үшін кіріңіз" : "QOLDAN әлеміне тіркеліп көріңіз"}</p>
      ${mode === "register" ? `<div class="field"><label>Аты-жөні</label><input id="authName" placeholder="Аты-жөні"></div>` : ""}
      <div class="field"><label>Email</label><input id="authEmail" type="email" placeholder="email@example.com"></div>
      <div class="field"><label>Құпиясөз</label><input id="authPassword" type="password" placeholder="••••••••"></div>
      <button class="btn btn-primary" onclick="submitAuth('${mode}')">${mode === "login" ? "Кіру" : "Тіркелу"}</button>
      <button class="auth-switch" onclick="renderAuth('${mode === "login" ? "register" : "login"}')">${mode === "login" ? "Аккаунт жоқ па? Тіркелу" : "Аккаунт бар ма? Кіру"}</button>
    </section>
  </main>`;
}

function submitAuth(mode) {
  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value;
  const name = document.getElementById("authName")?.value.trim();
  if (!email || !password || (mode === "register" && !name)) {
    toast("Барлық өрістерді толтырыңыз");
    return;
  }
  const users = JSON.parse(localStorage.getItem(USER_KEY) || "[]");
  if (mode === "register") {
    if (users.some(u => u.email === email)) {
      toast("Бұл email тіркелген");
      return;
    }
    const user = { name, email, password, role:"user", access:false };
    users.push(user);
    localStorage.setItem(USER_KEY, JSON.stringify(users));
    setSession({ name, email, role:"user", access:false });
  } else {
    let user = users.find(u => u.email === email && u.password === password);
    if (!user && email === "admin@qoldan.kz" && password === "qoldan123") {
      user = { name:"Бас админ", email, role:"admin", access:true };
    }
    if (!user) {
      toast("Email немесе құпиясөз қате");
      return;
    }
    setSession(user);
  }
  saveProfile();
  navigate("home");
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  renderAuth("login");
}

function init() {
  applyTheme();
  const session = getSession();
  if (session) navigate("home");
  else renderAuth("login");
}

init();
