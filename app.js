// app.js
// 简单 hash 路由 + 页面状态管理，无需任何构建工具，直接打开 index.html 即可体验

(function () {
  const pages = document.querySelectorAll(".page");
  const bottomNavItems = document.querySelectorAll(".bottom-nav-item");
  const goProfileBtn = document.getElementById("goProfileBtn");

  let currentCaregiverId = 1;

  function showPage(pageName) {
    pages.forEach((p) => {
      p.classList.toggle("active", p.dataset.page === pageName);
    });
    bottomNavItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.link === pageName);
    });
    if (!location.hash || location.hash.replace("#", "") !== pageName) {
      location.hash = pageName;
    }
    // 页面进入时按需刷新数据
    switch (pageName) {
      case "elder-profile":
        renderElderProfile();
        break;
      case "care-matching":
        renderCareMatching();
        break;
      case "care-detail":
        renderCareDetail(currentCaregiverId);
        break;
      case "service-tracking":
        renderServiceTracking();
        break;
      case "knowledge":
        renderKnowledgeArticles();
        break;
      case "profile":
        renderProfile();
        break;
      default:
        break;
    }
  }

  function initRouter() {
    document.body.addEventListener("click", (e) => {
      const target = e.target.closest("[data-link]");
      if (target) {
        const page = target.dataset.link;
        e.preventDefault();
        showPage(page);
      }
    });

    window.addEventListener("hashchange", () => {
      const hash = location.hash.replace("#", "") || "home";
      showPage(hash);
    });

    if (goProfileBtn) {
      goProfileBtn.addEventListener("click", () => showPage("profile"));
    }
  }

  function initLoginTabs() {
    const tabs = document.querySelectorAll(".tab");
    const forms = document.querySelectorAll("[data-tab-content]");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.tab;
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        forms.forEach((f) => {
          f.classList.toggle("hidden", f.dataset.tabContent !== key);
        });
      });
    });

    const loginPwdForm = document.getElementById("loginPwdForm");
    const loginSmsForm = document.getElementById("loginSmsForm");

    if (loginPwdForm) {
      loginPwdForm.addEventListener("submit", (e) => {
        e.preventDefault();
        alert("模拟登录成功，将自动跳转到首页和老人档案。");
        showPage("home");
      });
    }
    if (loginSmsForm) {
      loginSmsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        alert("模拟验证码登录成功，将自动跳转到首页和老人档案。");
        showPage("home");
      });
    }
  }

  async function renderElderProfile() {
    const card = document.getElementById("elderProfileCard");
    const list = document.getElementById("medicalHistoryList");
    if (!card || !list) return;
    const profile = await MockApi.getElderProfile();
    const history = await MockApi.getMedicalHistory();
    card.innerHTML = `
      <div class="user-summary">
        <div class="user-avatar">${profile.name.slice(0, 1)}</div>
        <div>
          <div class="user-info-main">${profile.name} · ${profile.age} 岁 · ${
      profile.gender
    }</div>
          <div class="user-info-sub">${profile.address}</div>
          <div class="user-info-sub">${profile.contact}</div>
        </div>
      </div>
      <div style="margin-top:10px;font-size:12px;color:var(--text-sub);">
        <div>慢性病史：${profile.chronic.join("，")}</div>
        <div>过敏史：${profile.allergy.join("，")}</div>
        <div>风险提示：${profile.risk}</div>
      </div>
    `;
    list.innerHTML = history
      .map(
        (item) => `
      <li>
        <div class="timeline-title">${item.title}</div>
        <div class="timeline-time">${item.time}</div>
        <div class="timeline-desc">${item.desc}</div>
      </li>`
      )
      .join("");
  }

  async function renderCareMatching() {
    const recommended = document.getElementById("recommendedCaregiver");
    const list = document.getElementById("caregiverList");
    if (!recommended || !list) return;
    const data = await MockApi.getCaregivers();
    const best = data[0];
    currentCaregiverId = best.id;
    recommended.innerHTML = `
      <div class="card-header">
        <h3>智能推荐护工</h3>
        <span style="font-size:11px;color:var(--primary);">综合匹配度最高</span>
      </div>
      <div class="caregiver-card">
        <div class="caregiver-avatar">${best.name.slice(0, 1)}</div>
        <div class="caregiver-info">
          <div class="caregiver-name">${best.name} · ${
      best.gender
    }</div>
          <div class="caregiver-meta">从业 ${best.years} 年 · 评分 ${
      best.score
    } · 距离 ${best.distance}</div>
          <div class="caregiver-tags">
            ${best.tags
              .map((t) => `<span class="caregiver-tag">${t}</span>`)
              .join("")}
          </div>
        </div>
        <div class="caregiver-action">
          <span style="color:var(--primary);">优先推荐</span>
          <button class="link-button small" data-care-id="${best.id}" data-action="detail">查看详情</button>
        </div>
      </div>
    `;
    list.innerHTML = data
      .map(
        (cg) => `
      <div class="caregiver-card">
        <div class="caregiver-avatar">${cg.name.slice(0, 1)}</div>
        <div class="caregiver-info">
          <div class="caregiver-name">${cg.name} · ${cg.gender}</div>
          <div class="caregiver-meta">从业 ${cg.years} 年 · 评分 ${
          cg.score
        } · 距离 ${cg.distance}</div>
          <div class="caregiver-tags">
            ${cg.tags
              .map((t) => `<span class="caregiver-tag">${t}</span>`)
              .join("")}
          </div>
        </div>
        <div class="caregiver-action">
          <span>服务时间</span>
          <span style="color:var(--text-sub);">${cg.timeRange}</span>
          <button class="link-button small" data-care-id="${cg.id}" data-action="detail">查看</button>
        </div>
      </div>`
      )
      .join("");

    list.addEventListener("click", onCaregiverClick);
    recommended.addEventListener("click", onCaregiverClick);
  }

  async function renderCareDetail(id) {
    const card = document.getElementById("careDetailCard");
    const orderSummary = document.getElementById("orderSummaryCard");
    if (!card) return;
    const cg = await MockApi.getCaregiverById(id);
    currentCaregiverId = cg.id;
    card.innerHTML = `
      <div class="user-summary">
        <div class="user-avatar">${cg.name.slice(0, 1)}</div>
        <div>
          <div class="user-info-main">${cg.name} · ${
      cg.gender
    }</div>
          <div class="user-info-sub">从业 ${cg.years} 年 · 评分 ${
      cg.score
    } · 距离 ${cg.distance}</div>
        </div>
      </div>
      <div style="margin-top:10px;font-size:13px;">
        <div><strong>服务范围：</strong>${cg.services}</div>
        <div><strong>可服务时间：</strong>${cg.timeRange}</div>
        <div style="margin-top:6px;"><strong>资质证书：</strong>${
          cg.certificate
        }</div>
        <div style="margin-top:6px;font-size:12px;color:var(--text-sub);">
          ${cg.skills}
        </div>
      </div>
    `;
    if (orderSummary) {
      orderSummary.innerHTML = `
        <div class="card-header">
          <h3>本次预约护工</h3>
        </div>
        <div style="font-size:13px;">
          <div>护工：${cg.name}（评分 ${cg.score}）</div>
          <div>服务范围：${cg.services}</div>
          <div>可服务时间：${cg.timeRange}</div>
        </div>
      `;
    }
  }

  function onCaregiverClick(e) {
    const btn = e.target.closest("[data-care-id]");
    if (!btn) return;
    const id = Number(btn.dataset.careId);
    currentCaregiverId = id;
    renderCareDetail(id);
    showPage("care-detail");
  }

  async function renderServiceTracking() {
    const timelineEl = document.getElementById("serviceTimeline");
    const clockList = document.getElementById("clockRecordList");
    if (!timelineEl || !clockList) return;
    const tl = await MockApi.getServiceTimeline();
    const records = await MockApi.getClockRecords();
    timelineEl.innerHTML = tl
      .map(
        (item) => `
      <li>
        <div class="timeline-title">${item.title}</div>
        <div class="timeline-time">${item.time}</div>
        <div class="timeline-desc">${item.desc}</div>
      </li>`
      )
      .join("");
    clockList.innerHTML = records
      .map(
        (r) => `
      <li class="record-item">
        <div>${r.text}</div>
        <div class="record-time">${r.time}</div>
        <div class="record-media">${r.media}</div>
      </li>`
      )
      .join("");
  }

  async function renderKnowledgeArticles(filter = "all") {
    const wrapper = document.getElementById("knowledgeList");
    if (!wrapper) return;
    const data = await MockApi.getKnowledgeArticles();
    const filtered =
      filter === "all" ? data : data.filter((a) => a.category === filter);
    wrapper.innerHTML = filtered
      .map(
        (a) => `
      <div class="knowledge-card" data-article-id="${a.id}">
        <div class="knowledge-cover">${
          a.category === "surgery"
            ? "术后护理"
            : a.category === "chronic"
            ? "慢病管理"
            : "中医养生"
        }</div>
        <div class="knowledge-body">
          <div class="knowledge-title">${a.title}</div>
          <div class="knowledge-summary">${a.summary}</div>
          <div class="knowledge-meta">
            <span>${a.duration} · 适合家属阅读</span>
            <div class="knowledge-actions">
              <button data-action="like">${
                a.liked ? "已点赞" : "点赞"
              }</button>
              <button data-action="collect">${
                a.collected ? "已收藏" : "收藏"
              }</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");
  }

  async function renderProfile() {
    const profileCard = document.getElementById("userProfileCard");
    const orderHistoryList = document.getElementById("orderHistoryList");
    const favoriteList = document.getElementById("favoriteList");
    if (!profileCard || !orderHistoryList || !favoriteList) return;

    const [user, orders, favorites, articles] = await Promise.all([
      MockApi.getUserProfile(),
      MockApi.getOrderHistory(),
      MockApi.getFavorites(),
      MockApi.getKnowledgeArticles(),
    ]);

    profileCard.innerHTML = `
      <div class="user-summary">
        <div class="user-avatar">${user.name.slice(0, 1)}</div>
        <div>
          <div class="user-info-main">${user.name} · ${
      user.role
    }</div>
          <div class="user-info-sub">${user.city}</div>
          <div class="user-info-sub">${user.phone}</div>
        </div>
      </div>
    `;

    orderHistoryList.innerHTML = orders
      .map(
        (o) => `
      <li>
        <div class="timeline-title">${o.title}</div>
        <div class="timeline-time">${o.time}</div>
        <div class="timeline-desc">${o.status}</div>
      </li>`
      )
      .join("");

    const favIds = new Set(favorites.map((f) => f.id));
    const favArticles = articles.filter((a) => favIds.has(a.id));
    if (!favArticles.length) {
      favoriteList.innerHTML =
        '<li class="record-item">尚未收藏任何知识文章，可在“健康知识”页面进行收藏。</li>';
    } else {
      favoriteList.innerHTML = favArticles
        .map(
          (a) => `
        <li class="record-item">
          <div>${a.title}</div>
          <div class="record-time">${
            a.category === "surgery"
              ? "术后护理"
              : a.category === "chronic"
              ? "慢性病管理"
              : "中医养生"
          }</div>
        </li>`
        )
        .join("");
    }
  }

  function initKnowledgeFilters() {
    const chips = document.querySelectorAll("[data-knowledge-filter]");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        renderKnowledgeArticles(chip.dataset.knowledgeFilter);
      });
    });

    const list = document.getElementById("knowledgeList");
    if (!list) return;
    list.addEventListener("click", async (e) => {
      const card = e.target.closest(".knowledge-card");
      const action = e.target.dataset.action;
      if (!card || !action) return;
      const id = Number(card.dataset.articleId);
      if (action === "like") {
        await MockApi.toggleArticleLike(id);
      } else if (action === "collect") {
        const article = (await MockApi.getKnowledgeArticles()).find(
          (a) => a.id === id
        );
        if (article) {
          await MockApi.toggleArticleCollect(id);
          await MockApi.addFavoriteArticle(article);
        }
      }
      const currentFilter =
        document.querySelector(".chip.active")?.dataset.knowledgeFilter ||
        "all";
      renderKnowledgeArticles(currentFilter);
    });
  }

  function initServiceTrackingActions() {
    const addBtn = document.getElementById("addMockRecordBtn");
    if (addBtn) {
      addBtn.addEventListener("click", async () => {
        const now = new Date();
        const time = `${now.getHours().toString().padStart(2, "0")}:${now
          .getMinutes()
          .toString()
          .padStart(2, "0")}`;
        await MockApi.addClockRecord({
          time,
          text: "模拟新增一条护工现场记录，便于家属了解服务细节。",
          media: "现场照片 × 1",
        });
        renderServiceTracking();
      });
    }
  }

  function initTCMPage() {
    const uploadBtn = document.getElementById("mockUploadBtn");
    const analyzeBtn = document.getElementById("analyzeTcmBtn");
    const resultCard = document.getElementById("tcmResultCard");
    if (uploadBtn) {
      uploadBtn.addEventListener("click", () => {
        alert("这里为模拟上传，接入后端后可替换为真实上传接口。");
      });
    }
    if (analyzeBtn && resultCard) {
      analyzeBtn.addEventListener("click", () => {
        resultCard.style.display = "block";
        resultCard.innerHTML = `
          <div class="card-header">
            <h3>体质分析结果（模拟）</h3>
          </div>
          <div style="font-size:13px;">
            <div><strong>体质类型：</strong>阳虚质</div>
            <div style="margin-top:6px;">
              常见表现为畏寒怕冷、手脚冰凉、精神不振等，建议注意保暖、避免生冷。
            </div>
            <div style="margin-top:8px;">
              <strong>饮食建议：</strong>多选择温热性食物，如生姜、羊肉、红枣等，少喝冰饮。
            </div>
            <div style="margin-top:4px;">
              <strong>运动建议：</strong>以散步、太极、八段锦等舒缓运动为主，循序渐进。
            </div>
            <div style="margin-top:4px;">
              <strong>作息建议：</strong>保证充足睡眠，避免熬夜，适当午休。
            </div>
          </div>
        `;
      });
    }
  }

  function initMisc() {
    const editElderBtn = document.getElementById("editElderBtn");
    if (editElderBtn) {
      editElderBtn.addEventListener("click", () => {
        alert("这里为档案编辑入口，后续可跳转到专门的编辑表单页并提交到后端。");
      });
    }
    const mockChatBtn = document.getElementById("mockChatBtn");
    if (mockChatBtn) {
      mockChatBtn.addEventListener("click", () => {
        alert("这里为模拟实时聊天入口，后续可接入 IM 或呼叫功能。");
      });
    }
    const confirmOrderBtn = document.getElementById("confirmOrderBtn");
    if (confirmOrderBtn) {
      confirmOrderBtn.addEventListener("click", () => {
        alert("模拟预约成功，接下来将进入服务追踪页。");
        showPage("service-tracking");
      });
    }
  }

  function bootstrap() {
    initRouter();
    initLoginTabs();
    initKnowledgeFilters();
    initServiceTrackingActions();
    initTCMPage();
    initMisc();
    const defaultPage = location.hash.replace("#", "") || "home";
    showPage(defaultPage);
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();


