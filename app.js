/**
 * ReCraft Studio — Application Controller
 * Connects the curated dataset, explainable scoring engine, inline SVG artwork,
 * and persistent user progress (bookmarks, completions, custom projects, weights).
 */

(() => {
  const STORAGE_KEY = "recraft_studio_state_v1";
  const { MATERIALS, CATEGORIES, PROJECTS } = window.UPCYCLE_DATA;
  const { DEFAULT_WEIGHTS, normalizeWeights, parseMaterialQuery, recommend, scoreProject, synthesizeIdea } =
    window.UPCYCLE_MODEL;
  const { heroSvg, cardSvg } = window.UPCYCLE_ART;

  const WEIGHT_META = [
    { key: "material", label: "Material Match", short: "M", color: "#244234" },
    { key: "tools", label: "Tool Readiness", short: "T", color: "#436A7F" },
    { key: "skill", label: "Skill Compatibility", short: "S", color: "#7FA07A" },
    { key: "time", label: "Time Budget Fit", short: "D", color: "#D59B43" },
    { key: "eco", label: "Eco-Impact Priority", short: "E", color: "#C65F3E" },
  ];

  const defaultPersisted = {
    savedIds: [],
    completedIds: [],
    customProjects: [],
    weights: { ...DEFAULT_WEIGHTS },
    stepChecks: {},
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultPersisted };
      const parsed = JSON.parse(raw);
      return {
        savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : [],
        completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
        customProjects: Array.isArray(parsed.customProjects) ? parsed.customProjects : [],
        weights: { ...DEFAULT_WEIGHTS, ...(parsed.weights || {}) },
        stepChecks: parsed.stepChecks && typeof parsed.stepChecks === "object" ? parsed.stepChecks : {},
      };
    } catch {
      return { ...defaultPersisted };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  let persisted = loadState();

  const ui = {
    activeTab: "suggester",
    selectedMaterials: [],
    customTerms: [],
    category: "all",
    skill: "any",
    time: "any",
    tools: "any",
    sortBy: "match",
    synthesized: null,
    synthSeed: 0,
    newIdeaMaterials: [],
    activeProjectId: null,
  };

  // ---------- Helpers ----------
  function getAllProjects() {
    return [...persisted.customProjects, ...PROJECTS];
  }

  function findProject(id) {
    if (ui.synthesized && ui.synthesized.id === id) return ui.synthesized;
    return getAllProjects().find((p) => p.id === id) || null;
  }

  function getCategoryLabel(id) {
    return CATEGORIES.find((c) => c.id === id)?.label || id;
  }

  function getMaterialLabel(id) {
    return MATERIALS.find((m) => m.id === id)?.label || id;
  }

  function formatTime(min) {
    if (min < 60) return `${min}m`;
    const h = Math.floor(min / 60);
    const rem = min % 60;
    return rem ? `${h}h ${rem}m` : `${h}h`;
  }

  function showToast(msg) {
    const region = document.getElementById("toastRegion");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 2400);
  }

  function getCurrentInput() {
    return {
      materials: ui.selectedMaterials,
      customTerms: ui.customTerms,
      category: ui.category,
      skill: ui.skill,
      time: ui.time,
      tools: ui.tools,
      sortBy: ui.sortBy,
    };
  }

  // ---------- Init Static UI ----------
  function initStatic() {
    document.getElementById("heroIllustration").innerHTML = heroSvg();

    const categorySelect = document.getElementById("categorySelect");
    categorySelect.innerHTML = CATEGORIES.map(
      (c) => `<option value="${c.id}">${c.label}</option>`
    ).join("");

    renderMaterialPicker();
    renderFormMaterialPicker();
    renderWeightSliders();
    bindEvents();
    renderAll();
  }

  function renderMaterialPicker() {
    const wrap = document.getElementById("materialPicker");
    wrap.innerHTML = MATERIALS.map((m) => {
      const selected = ui.selectedMaterials.includes(m.id);
      return `<button type="button" class="mat-pill ${selected ? "selected" : ""}" data-mat="${m.id}" aria-pressed="${selected}">
        <span>${m.icon}</span>
        <span>${m.label}</span>
      </button>`;
    }).join("");
  }

  function renderFormMaterialPicker() {
    const wrap = document.getElementById("newIdeaMaterials");
    wrap.innerHTML = MATERIALS.map((m) => {
      const sel = ui.newIdeaMaterials.includes(m.id);
      return `<button type="button" class="form-mat-chip ${sel ? "selected" : ""}" data-form-mat="${m.id}">
        ${m.icon} ${m.label}
      </button>`;
    }).join("");
  }

  function renderSelectedTray() {
    const tray = document.getElementById("selectedTray");
    const chips = document.getElementById("selectedChips");
    const total = ui.selectedMaterials.length + ui.customTerms.length;

    if (total === 0) {
      tray.hidden = true;
      chips.innerHTML = "";
      return;
    }

    tray.hidden = false;
    const matHtml = ui.selectedMaterials
      .map(
        (id) => `<span class="active-chip">
          ${getMaterialLabel(id)}
          <button type="button" data-remove-mat="${id}" aria-label="Remove ${getMaterialLabel(id)}">×</button>
        </span>`
      )
      .join("");
    const customHtml = ui.customTerms
      .map(
        (term) => `<span class="active-chip custom">
          "${escapeHtml(term)}"
          <button type="button" data-remove-custom="${escapeHtml(term)}" aria-label="Remove ${escapeHtml(term)}">×</button>
        </span>`
      )
      .join("");

    chips.innerHTML = matHtml + customHtml;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- Render Results ----------
  function renderResults() {
    const projects = getAllProjects();
    const ranked = recommend(projects, getCurrentInput(), persisted.weights);

    // Hero live counts
    document.getElementById("heroCatalogCount").textContent = String(projects.length);

    const grid = document.getElementById("projectsGrid");
    const heading = document.getElementById("resultsHeading");
    const summary = document.getElementById("resultsSummary");

    const activeItemsCount = ui.selectedMaterials.length + ui.customTerms.length;
    if (activeItemsCount > 0) {
      heading.textContent = `Top Suggestions (${ranked.length})`;
      const topScore = ranked[0]?.match.score ?? 0;
      summary.textContent = `Best match scores ${topScore}% using your active weights and ${activeItemsCount} material input${activeItemsCount > 1 ? "s" : ""}.`;
    } else {
      heading.textContent = `Explore Blueprints (${ranked.length})`;
      summary.textContent = `Showing all ${ranked.length} ranked ideas. Select materials above to personalize match scores.`;
    }

    // Synthesized Idea Banner
    const synthMount = document.getElementById("synthesizedMount");
    if (ui.synthesized) {
      const s = ui.synthesized;
      synthMount.innerHTML = `
        <div class="synth-banner">
          <div class="synth-art">${cardSvg(s.illustration, s.palette)}</div>
          <div>
            <span class="synth-tag">Synthesized Custom Blueprint</span>
            <h3>${escapeHtml(s.title)}</h3>
            <p>${escapeHtml(s.summary)} · ~${formatTime(s.timeMin)} · saves ${s.co2Kg} kg CO₂e</p>
          </div>
          <div class="synth-actions">
            <button class="btn btn-secondary btn-sm" data-open-detail="${s.id}">View Blueprint</button>
            <button class="btn btn-ghost btn-sm" style="color:#fff" id="regenSynthBtn">Try Another Remix</button>
          </div>
        </div>
      `;
    } else {
      synthMount.innerHTML = "";
    }

    if (ranked.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No exact blueprint matches that category yet.</h3>
          <p class="muted-text small-gap">Try switching back to All Categories or synthesize a custom concept for your exact items.</p>
          <button class="btn btn-accent" id="emptySynthBtn">Synthesize Custom Idea</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = ranked
      .map(({ project: p, match }) => {
        const isSaved = persisted.savedIds.includes(p.id);
        const isDone = persisted.completedIds.includes(p.id);
        const tier = match.score >= 78 ? "high" : match.score >= 54 ? "mid" : "low";
        return `
        <article class="project-card">
          <div class="card-art-wrap">
            ${cardSvg(p.illustration, p.palette)}
            <span class="score-pill ${tier}" title="Model match score based on your active weights">
              <span class="score-dot"></span>
              ${match.score}% match
            </span>
            <button
              type="button"
              class="card-bookmark-btn ${isSaved ? "saved" : ""}"
              data-toggle-save="${p.id}"
              title="${isSaved ? "Remove bookmark" : "Bookmark blueprint"}"
              aria-label="${isSaved ? "Remove bookmark" : "Bookmark blueprint"}"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
                <path d="M6 4h12v16l-6-4-6 4V4z" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
          <div class="card-body">
            <div class="card-meta-top">
              <span>${getCategoryLabel(p.category)}${p.isCustom ? " · Community" : ""}</span>
              ${isDone ? `<span class="done-tag">✓ Built</span>` : `<span>${p.skill}</span>`}
            </div>
            <h3>${escapeHtml(p.title)}</h3>
            <p class="card-summary">${escapeHtml(p.summary)}</p>
            <div class="reason-row">
              ${match.reasons
                .slice(0, 3)
                .map((r) => {
                  const cls = r.includes("Needs") ? "warn" : r.includes("CO₂") ? "eco" : "";
                  return `<span class="reason-pill ${cls}">${escapeHtml(r)}</span>`;
                })
                .join("")}
            </div>
            <div class="card-specs">
              <span>⏱ ${formatTime(p.timeMin)}</span>
              <span>🌿 ${p.co2Kg}kg CO₂</span>
              <span>💵 $${p.savedUsd}</span>
            </div>
            <div class="card-footer">
              <button type="button" class="btn btn-primary btn-sm" data-open-detail="${p.id}">View Blueprint</button>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  // ---------- Render Model Lab ----------
  function renderWeightSliders() {
    const container = document.getElementById("weightSliders");
    container.innerHTML = WEIGHT_META.map(
      (meta) => `
      <div class="slider-item">
        <div class="slider-head">
          <span class="label-wrap">
            <span class="swatch" style="background:${meta.color}"></span>
            ${meta.label}
          </span>
          <code id="wVal-${meta.key}">${persisted.weights[meta.key]}</code>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value="${persisted.weights[meta.key]}"
          data-weight-key="${meta.key}"
        />
      </div>`
    ).join("");
  }

  function renderModelLab() {
    const nw = normalizeWeights(persisted.weights);

    // Stacked bar
    document.getElementById("weightStackedBar").innerHTML = WEIGHT_META.map(
      (m) =>
        `<div class="weight-seg" style="width:${(nw[m.key] * 100).toFixed(1)}%;background:${m.color}" title="${m.label}: ${Math.round(
          nw[m.key] * 100
        )}%"></div>`
    ).join("");

    // Labels
    WEIGHT_META.forEach((m) => {
      const el = document.getElementById(`wVal-${m.key}`);
      if (el) el.textContent = `${Math.round(nw[m.key] * 100)}%`;
    });

    // Formula readout
    const eq = WEIGHT_META.map((m) => `${nw[m.key].toFixed(2)}·${m.short}`).join(" + ");
    document.getElementById("formulaReadout").textContent = `Score = ${eq}`;

    // Context pill
    const count = ui.selectedMaterials.length + ui.customTerms.length;
    document.getElementById("previewContextPill").textContent =
      count > 0 ? `${count} item${count > 1 ? "s" : ""} selected` : "Full catalog mode";

    // Top-5 live sensitivity preview
    const top5 = recommend(getAllProjects(), getCurrentInput(), persisted.weights).slice(0, 5);
    document.getElementById("labPreviewList").innerHTML = top5
      .map(
        ({ project: p, match }, i) => `
      <div class="preview-row" data-open-detail="${p.id}">
        <span class="rank-num">#${i + 1}</span>
        <div class="preview-info">
          <strong>${escapeHtml(p.title)}</strong>
          <div class="mini-bar-track">
            <div class="mini-bar-fill" style="width:${match.score}%"></div>
          </div>
        </div>
        <span class="preview-score">${match.score}%</span>
      </div>`
      )
      .join("");
  }

  // ---------- Render Saved & Impact ----------
  function renderImpact() {
    const all = getAllProjects();
    const saved = persisted.savedIds.map((id) => all.find((p) => p.id === id)).filter(Boolean);
    const completed = persisted.completedIds.map((id) => all.find((p) => p.id === id)).filter(Boolean);

    const waste = completed.reduce((acc, p) => acc + (p.wasteKg || 0), 0);
    const co2 = completed.reduce((acc, p) => acc + (p.co2Kg || 0), 0);
    const money = completed.reduce((acc, p) => acc + (p.savedUsd || 0), 0);

    document.getElementById("kpiWaste").textContent = `${waste.toFixed(1)} kg`;
    document.getElementById("kpiCo2").textContent = `${co2.toFixed(1)} kg`;
    document.getElementById("kpiCo2Equiv").textContent = `≈ ${Math.round(co2 * 4.1)} km driving offset`;
    document.getElementById("kpiSaved").textContent = `$${Math.round(money)}`;
    document.getElementById("kpiCount").textContent = String(completed.length);
    document.getElementById("kpiSavedCount").textContent = `${saved.length} bookmarked for later`;
    document.getElementById("bookmarkCountPill").textContent = String(saved.length);
    document.getElementById("heroUserCo2").textContent = `${co2.toFixed(1)} kg`;

    const badge = document.getElementById("savedBadge");
    const badgeCount = saved.length + completed.length;
    badge.hidden = badgeCount === 0;
    badge.textContent = String(badgeCount);

    const bookmarkedList = document.getElementById("bookmarkedList");
    bookmarkedList.innerHTML =
      saved.length === 0
        ? `<p class="empty-mini">Bookmark any project card to save it here for your next weekend build.</p>`
        : saved
            .map(
              (p) => `
          <div class="mini-item">
            <div>
              <strong>${escapeHtml(p.title)}</strong>
              <span>${formatTime(p.timeMin)} · ${p.co2Kg}kg CO₂ · $${p.savedUsd}</span>
            </div>
            <div style="display:flex;gap:6px">
              <button class="btn btn-primary btn-sm" data-open-detail="${p.id}">Open</button>
              <button class="btn btn-secondary btn-sm" data-toggle-save="${p.id}">×</button>
            </div>
          </div>`
            )
            .join("");

    const completedList = document.getElementById("completedList");
    completedList.innerHTML =
      completed.length === 0
        ? `<p class="empty-mini">Open a blueprint and click "Mark as Built" to log your eco-impact.</p>`
        : completed
            .map(
              (p) => `
          <div class="mini-item">
            <div>
              <strong>✓ ${escapeHtml(p.title)}</strong>
              <span>+${p.wasteKg}kg waste diverted · +${p.co2Kg}kg CO₂ · +$${p.savedUsd}</span>
            </div>
            <button class="btn btn-secondary btn-sm" data-open-detail="${p.id}">Review</button>
          </div>`
            )
            .join("");
  }

  function renderAll() {
    renderSelectedTray();
    renderMaterialPicker();
    renderResults();
    renderModelLab();
    renderImpact();
  }

  // ---------- Modals ----------
  function openModal(id) {
    const el = document.getElementById(id);
    el.hidden = false;
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    el.hidden = true;
    el.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openProjectDetail(projectId) {
    const p = findProject(projectId);
    if (!p) return;
    ui.activeProjectId = p.id;

    const match = scoreProject(p, getCurrentInput(), persisted.weights);
    const isSaved = persisted.savedIds.includes(p.id);
    const isDone = persisted.completedIds.includes(p.id);
    const checkedIndices = persisted.stepChecks[p.id] || [];
    const pct = p.steps.length ? Math.round((checkedIndices.length / p.steps.length) * 100) : 0;

    const primaryLabels = p.customMaterialLabels
      ? p.customMaterialLabels
      : (p.materials || []).map(getMaterialLabel);

    const breakdownHtml = WEIGHT_META.map(
      (m) => `
      <div class="breakdown-item">
        <div class="breakdown-head">
          <span>${m.label}</span>
          <span>${match.breakdown[m.key]}%</span>
        </div>
        <div class="mini-bar-track">
          <div class="mini-bar-fill" style="width:${match.breakdown[m.key]}%;background:${m.color}"></div>
        </div>
      </div>`
    ).join("");

    document.getElementById("detailContent").innerHTML = `
      <div class="detail-hero">
        <div class="detail-art">${cardSvg(p.illustration, p.palette)}</div>
        <div class="detail-intro">
          <span class="eyebrow">${getCategoryLabel(p.category)} · ${match.score}% Match</span>
          <h2 id="detailTitle">${escapeHtml(p.title)}</h2>
          <p class="muted-text">${escapeHtml(p.summary)}</p>
          ${p.beforeAfter ? `<div class="before-after"><strong>Transformation:</strong> ${escapeHtml(p.beforeAfter)}</div>` : ""}
          <div class="detail-metrics">
            <span class="metric-chip">⏱ ${formatTime(p.timeMin)}</span>
            <span class="metric-chip">🎯 ${p.skill}</span>
            <span class="metric-chip">♻️ ${p.wasteKg}kg waste</span>
            <span class="metric-chip">🌿 ${p.co2Kg}kg CO₂</span>
            <span class="metric-chip">💵 $${p.savedUsd} saved</span>
          </div>
          <div class="detail-actions">
            ${
              !p.isSynthesized
                ? `<button class="btn ${isDone ? "btn-secondary" : "btn-primary"} btn-sm" id="detailCompleteBtn">
                    ${isDone ? "✓ Completed (Undo)" : "Mark as Built"}
                  </button>
                  <button class="btn ${isSaved ? "btn-accent" : "btn-secondary"} btn-sm" id="detailSaveBtn">
                    ${isSaved ? "Bookmarked" : "Bookmark"}
                  </button>`
                : ""
            }
            <button class="btn btn-ghost btn-sm" id="printBlueprintBtn">Print Blueprint</button>
          </div>
        </div>
      </div>

      <div class="detail-body">
        <div class="detail-section">
          <h4>Model Score Breakdown</h4>
          <div class="breakdown-list">${breakdownHtml}</div>

          <h4>Supplies Needed</h4>
          <ul class="supply-list">
            ${primaryLabels.map((lbl) => `<li><strong>${escapeHtml(lbl)}</strong> (primary)</li>`).join("")}
            ${(p.extras || []).map((ex) => `<li>${escapeHtml(ex)}</li>`).join("")}
          </ul>

          ${p.safetyTip ? `<div class="safety-box"><strong>Safety Note:</strong> ${escapeHtml(p.safetyTip)}</div>` : ""}
        </div>

        <div class="detail-section">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <h4 style="margin:0">Step-by-Step Build</h4>
            <span class="mono-pill" id="stepProgressLabel">${checkedIndices.length}/${p.steps.length} done</span>
          </div>
          <div class="steps-progress">
            <div class="steps-progress-fill" id="stepProgressFill" style="width:${pct}%"></div>
          </div>
          <div class="step-checklist">
            ${p.steps
              .map((step, idx) => {
                const checked = checkedIndices.includes(idx);
                return `
                <label class="step-item ${checked ? "checked" : ""}">
                  <input type="checkbox" data-step-idx="${idx}" ${checked ? "checked" : ""} />
                  <span><strong>${idx + 1}.</strong> ${escapeHtml(step)}</span>
                </label>`;
              })
              .join("")}
          </div>
        </div>
      </div>
    `;

    openModal("detailModal");
  }

  // ---------- Actions ----------
  function switchTab(tabId) {
    ui.activeTab = tabId;
    document.querySelectorAll(".nav-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabId);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabId}`);
    });
    if (tabId === "model-lab") renderModelLab();
    if (tabId === "impact") renderImpact();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleParseQuery() {
    const input = document.getElementById("materialInput");
    const raw = input.value.trim();
    if (!raw) return;

    const { matchedIds, customTerms } = parseMaterialQuery(raw);
    let added = 0;

    matchedIds.forEach((id) => {
      if (!ui.selectedMaterials.includes(id)) {
        ui.selectedMaterials.push(id);
        added++;
      }
    });
    customTerms.forEach((t) => {
      if (!ui.customTerms.includes(t)) {
        ui.customTerms.push(t);
        added++;
      }
    });

    input.value = "";
    renderAll();

    if (added > 0) {
      showToast(`Added ${added} item${added > 1 ? "s" : ""} — rankings updated!`);
    } else {
      showToast("Those items are already selected.");
    }
  }

  function handleSynthesize() {
    // Also grab any un-submitted text in input box
    const input = document.getElementById("materialInput");
    if (input.value.trim()) {
      handleParseQuery();
    }
    const labels = [
      ...ui.selectedMaterials.map(getMaterialLabel),
      ...ui.customTerms,
    ];
    ui.synthSeed += 1;
    ui.synthesized = synthesizeIdea(labels, ui.synthSeed);
    renderResults();
    showToast("Custom upcycling blueprint synthesized!");
  }

  function toggleSave(id) {
    const idx = persisted.savedIds.indexOf(id);
    if (idx === -1) {
      persisted.savedIds.push(id);
      showToast("Blueprint bookmarked!");
    } else {
      persisted.savedIds.splice(idx, 1);
      showToast("Bookmark removed.");
    }
    saveState();
    renderAll();
  }

  function toggleComplete(id) {
    const idx = persisted.completedIds.indexOf(id);
    if (idx === -1) {
      persisted.completedIds.push(id);
      const p = findProject(id);
      showToast(`Logged! +${p?.co2Kg || 1}kg CO₂ avoided.`);
    } else {
      persisted.completedIds.splice(idx, 1);
      showToast("Removed from completed builds.");
    }
    saveState();
    renderAll();
  }

  // ---------- Event Binding ----------
  function bindEvents() {
    // Navigation tabs
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    document.querySelector("[data-nav='suggester']").addEventListener("click", (e) => {
      e.preventDefault();
      switchTab("suggester");
    });
    document.getElementById("jumpToModelBtn").addEventListener("click", () => switchTab("model-lab"));

    // Surprise me
    document.getElementById("surpriseBtn").addEventListener("click", () => {
      const all = getAllProjects();
      const pick = all[Math.floor(Math.random() * all.length)];
      openProjectDetail(pick.id);
    });

    // Presets
    document.querySelectorAll("[data-preset]").forEach((chip) => {
      chip.addEventListener("click", () => {
        ui.selectedMaterials = chip.dataset.preset.split(",");
        ui.customTerms = [];
        ui.synthesized = null;
        renderAll();
        showToast("Preset loaded — check your top matches below!");
        document.querySelector(".workbench-section").scrollIntoView({ behavior: "smooth" });
      });
    });

    // Query parser
    document.getElementById("parseQueryBtn").addEventListener("click", handleParseQuery);
    document.getElementById("materialInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleParseQuery();
      }
    });
    document.getElementById("synthesizeBtn").addEventListener("click", handleSynthesize);

    // Clear filters
    document.getElementById("clearFiltersBtn").addEventListener("click", () => {
      ui.selectedMaterials = [];
      ui.customTerms = [];
      ui.category = "all";
      ui.skill = "any";
      ui.time = "any";
      ui.tools = "any";
      ui.sortBy = "match";
      ui.synthesized = null;
      document.getElementById("categorySelect").value = "all";
      document.getElementById("skillSelect").value = "any";
      document.getElementById("timeSelect").value = "any";
      document.getElementById("toolSelect").value = "any";
      document.getElementById("sortSelect").value = "match";
      renderAll();
      showToast("Filters reset.");
    });

    // Constraint selects
    document.getElementById("categorySelect").addEventListener("change", (e) => {
      ui.category = e.target.value;
      renderAll();
    });
    document.getElementById("skillSelect").addEventListener("change", (e) => {
      ui.skill = e.target.value;
      renderAll();
    });
    document.getElementById("timeSelect").addEventListener("change", (e) => {
      ui.time = e.target.value;
      renderAll();
    });
    document.getElementById("toolSelect").addEventListener("change", (e) => {
      ui.tools = e.target.value;
      renderAll();
    });
    document.getElementById("sortSelect").addEventListener("change", (e) => {
      ui.sortBy = e.target.value;
      renderResults();
    });

    // Delegated clicks for material pills, cards, chips, modals
    document.addEventListener("click", (e) => {
      const matBtn = e.target.closest("[data-mat]");
      if (matBtn) {
        const id = matBtn.dataset.mat;
        const idx = ui.selectedMaterials.indexOf(id);
        if (idx === -1) ui.selectedMaterials.push(id);
        else ui.selectedMaterials.splice(idx, 1);
        renderAll();
        return;
      }

      const remMat = e.target.closest("[data-remove-mat]");
      if (remMat) {
        ui.selectedMaterials = ui.selectedMaterials.filter((id) => id !== remMat.dataset.removeMat);
        renderAll();
        return;
      }

      const remCustom = e.target.closest("[data-remove-custom]");
      if (remCustom) {
        ui.customTerms = ui.customTerms.filter((t) => t !== remCustom.dataset.removeCustom);
        renderAll();
        return;
      }

      const saveBtn = e.target.closest("[data-toggle-save]");
      if (saveBtn) {
        toggleSave(saveBtn.dataset.toggleSave);
        return;
      }

      const openDetail = e.target.closest("[data-open-detail]");
      if (openDetail) {
        openProjectDetail(openDetail.dataset.openDetail);
        return;
      }

      if (e.target.id === "regenSynthBtn" || e.target.id === "emptySynthBtn") {
        handleSynthesize();
        return;
      }

      if (e.target.id === "detailSaveBtn" && ui.activeProjectId) {
        toggleSave(ui.activeProjectId);
        openProjectDetail(ui.activeProjectId);
        return;
      }

      if (e.target.id === "detailCompleteBtn" && ui.activeProjectId) {
        toggleComplete(ui.activeProjectId);
        openProjectDetail(ui.activeProjectId);
        return;
      }

      if (e.target.id === "printBlueprintBtn") {
        window.print();
        return;
      }

      const formMat = e.target.closest("[data-form-mat]");
      if (formMat) {
        const id = formMat.dataset.formMat;
        const idx = ui.newIdeaMaterials.indexOf(id);
        if (idx === -1 && ui.newIdeaMaterials.length < 3) ui.newIdeaMaterials.push(id);
        else if (idx !== -1) ui.newIdeaMaterials.splice(idx, 1);
        renderFormMaterialPicker();
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.dataset.closeModal);
        return;
      }

      if (e.target.classList.contains("modal-backdrop")) {
        closeModal(e.target.id);
      }
    });

    // Step checklist change inside modal
    document.getElementById("detailContent").addEventListener("change", (e) => {
      if (e.target.matches("[data-step-idx]") && ui.activeProjectId) {
        const idx = Number(e.target.dataset.stepIdx);
        const list = persisted.stepChecks[ui.activeProjectId] || [];
        if (e.target.checked && !list.includes(idx)) list.push(idx);
        else if (!e.target.checked) {
          const pos = list.indexOf(idx);
          if (pos !== -1) list.splice(pos, 1);
        }
        persisted.stepChecks[ui.activeProjectId] = list;
        saveState();

        const p = findProject(ui.activeProjectId);
        e.target.closest(".step-item").classList.toggle("checked", e.target.checked);
        const pct = Math.round((list.length / p.steps.length) * 100);
        document.getElementById("stepProgressFill").style.width = `${pct}%`;
        document.getElementById("stepProgressLabel").textContent = `${list.length}/${p.steps.length} done`;
      }
    });

    // Model Lab sliders
    document.getElementById("weightSliders").addEventListener("input", (e) => {
      const key = e.target.dataset.weightKey;
      if (!key) return;
      persisted.weights[key] = Number(e.target.value);
      saveState();
      renderModelLab();
      renderResults();
    });

    document.getElementById("resetWeightsBtn").addEventListener("click", () => {
      persisted.weights = { ...DEFAULT_WEIGHTS };
      saveState();
      renderWeightSliders();
      renderModelLab();
      renderResults();
      showToast("Model weights restored to defaults.");
    });

    // Reset ledger
    document.getElementById("resetLedgerBtn").addEventListener("click", () => {
      if (!confirm("Clear all completed builds from your eco-impact ledger?")) return;
      persisted.completedIds = [];
      saveState();
      renderAll();
      showToast("Impact ledger cleared.");
    });

    // Add Idea Modal
    document.getElementById("openAddModalBtn").addEventListener("click", () => {
      ui.newIdeaMaterials = [];
      renderFormMaterialPicker();
      openModal("addIdeaModal");
    });

    document.getElementById("addIdeaForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (ui.newIdeaMaterials.length === 0) {
        showToast("Please pick at least one primary material.");
        return;
      }

      const title = document.getElementById("newTitle").value.trim();
      const category = document.getElementById("newCategory").value;
      const skill = document.getElementById("newSkill").value;
      const timeMin = Math.max(5, Number(document.getElementById("newTime").value) || 35);
      const tools = document.getElementById("newTools").value;
      const summary = document.getElementById("newSummary").value.trim();
      const steps = document
        .getElementById("newSteps")
        .value.split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const illusMap = {
        decor: "mosaic",
        storage: "arch_shelf",
        garden: "herb_wall",
        fashion: "tote",
        lighting: "lantern",
        gifts: "coasters",
        furniture: "belt_shelf",
      };

      const newProject = {
        id: `custom-${Date.now()}`,
        isCustom: true,
        title,
        category,
        materials: [...ui.newIdeaMaterials],
        extras: ["basic household craft supplies"],
        skill,
        timeMin,
        tools,
        wasteKg: Number((0.4 + ui.newIdeaMaterials.length * 0.25).toFixed(2)),
        co2Kg: Number((0.9 + ui.newIdeaMaterials.length * 0.6).toFixed(2)),
        savedUsd: Math.round(18 + timeMin * 0.25),
        illustration: illusMap[category] || "arch_shelf",
        palette: ["#244234", "#C65F3E", "#F3EDE0"],
        summary,
        beforeAfter: "Household discards → community-contributed upcycling project.",
        safetyTip: "Follow standard hand-tool safety and wear protective gloves when cutting or sanding.",
        steps: steps.length ? steps : ["Clean and prepare your materials.", "Assemble and finish thoughtfully."],
      };

      persisted.customProjects.unshift(newProject);
      saveState();
      e.target.reset();
      closeModal("addIdeaModal");
      switchTab("suggester");
      renderAll();
      showToast(`"${title}" added to the suggester!`);
    });

    // Escape closes active modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!document.getElementById("detailModal").hidden) closeModal("detailModal");
        if (!document.getElementById("addIdeaModal").hidden) closeModal("addIdeaModal");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initStatic);
})();
