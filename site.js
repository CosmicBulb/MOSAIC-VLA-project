"use strict";

(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const C = {
    ink: "#1b2026",
    muted: "#6c7480",
    axis: "#c5c2b7",
    line: "#dfddd4",
    grid: "#e8e6de",
    native: "#2b3440",
    unif: "#6f7c8c",
    bias: "#23649a",
    biasSoft: "#eef4fa",
    tree: "#ad5029",
    treeSoft: "#fbf2ed",
    ok: "#1f553e",
    fail: "#883f38",
  };

  function setActiveButtons(btns, activeBtn, attr) {
    for (const b of btns) b.setAttribute(attr, String(b === activeBtn));
  }

  /* ======================== 1. HERO SHOWCASE TABS, FILM & WIPE ======================== */
  function initHeroShowcase() {
    const wCanvas = document.getElementById("wrist-regions");
    if (wCanvas && typeof wristRegions !== "undefined") {
      const wCtx = wCanvas.getContext("2d");
      for (const [x, y, w, h, rgb] of wristRegions) {
        wCtx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
        wCtx.fillRect(x, y, w, h);
        wCtx.strokeStyle = "rgba(255,255,255,0.62)";
        wCtx.lineWidth = 1.1;
        wCtx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      }
    }

    const compareFrame = document.getElementById("wrist-compare");
    const slider = document.getElementById("reveal");
    const animBtn = document.getElementById("animate-reveal");
    let animId = 0;
    let sweeping = false;

    function setReveal(v) {
      slider.value = Math.round(v);
      compareFrame.style.setProperty("--reveal", `${slider.value}%`);
    }
    function stopSweep() {
      cancelAnimationFrame(animId);
      sweeping = false;
      if (animBtn) {
        animBtn.setAttribute("aria-pressed", "false");
        animBtn.textContent = "Animate Sweep";
      }
    }
    function startSweep() {
      stopSweep();
      sweeping = true;
      animBtn.setAttribute("aria-pressed", "true");
      animBtn.textContent = "Pause Sweep";
      const t0 = performance.now();
      function step(now) {
        const phase = ((now - t0) / 5200) * 2 * Math.PI;
        setReveal(50 + 36 * Math.sin(phase));
        animId = requestAnimationFrame(step);
      }
      animId = requestAnimationFrame(step);
    }
    if (slider && compareFrame) {
      setReveal(slider.value);
      slider.addEventListener("input", () => { stopSweep(); setReveal(slider.value); });
      slider.addEventListener("pointerdown", stopSweep);
      animBtn.addEventListener("click", () => (sweeping ? stopSweep() : startSweep()));
    }

    function renderTeaserCanvases() {
      const rawImg = document.getElementById("wrist-raw-img");
      const cNat = document.getElementById("tcan-native");
      const cUni = document.getElementById("tcan-uniform");
      const cBias = document.getElementById("tcan-bias");
      const cTree = document.getElementById("tcan-tree");
      if (!cNat || !cTree) return;

      const drawNative = () => {
        const ctx = cNat.getContext("2d");
        ctx.clearRect(0, 0, 320, 240);
        if (rawImg && rawImg.complete && rawImg.naturalWidth > 0) {
          ctx.drawImage(rawImg, 0, 0, 320, 240);
        }
        ctx.strokeStyle = "rgba(255,255,255,0.24)";
        ctx.lineWidth = 0.65;
        for (let x = 20; x < 320; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 240); ctx.stroke(); }
        for (let y = 20; y < 240; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(320, y); ctx.stroke(); }
      };
      if (rawImg && rawImg.complete) drawNative();
      else if (rawImg) rawImg.addEventListener("load", drawNative, { once: true });

      const uniTiles = (typeof mosaicData !== "undefined" && mosaicData.uniformWristRgb) || [];
      for (const [canvas, bright] of [[cUni, 0.56], [cBias, 0.94]]) {
        const ctx = canvas.getContext("2d");
        for (const [x, y, w, h, rgb] of uniTiles) {
          const r = Math.round(rgb[0] * bright), g = Math.round(rgb[1] * bright), b = Math.round(rgb[2] * bright);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(x * 0.5, y * 0.5, w * 0.5, h * 0.5);
          ctx.strokeStyle = "rgba(255,255,255,0.52)";
          ctx.lineWidth = 0.85;
          ctx.strokeRect(x * 0.5 + 0.5, y * 0.5 + 0.5, w * 0.5 - 1, h * 0.5 - 1);
        }
      }

      if (typeof wristRegions !== "undefined") {
        const ctx = cTree.getContext("2d");
        for (const [x, y, w, h, rgb] of wristRegions) {
          const r = Math.round(rgb[0] * 0.97), g = Math.round(rgb[1] * 0.97), b = Math.round(rgb[2] * 0.97);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(x * 0.5, y * 0.5, w * 0.5, h * 0.5);
          ctx.strokeStyle = "rgba(255,255,255,0.62)";
          ctx.lineWidth = 0.85;
          ctx.strokeRect(x * 0.5 + 0.5, y * 0.5 + 0.5, w * 0.5 - 1, h * 0.5 - 1);
        }
      }
    }
    renderTeaserCanvases();

    const video = document.getElementById("overview-player");
    const filmFrame = document.getElementById("hero-film-frame");
    const posterBtn = document.getElementById("poster-play-btn");
    if (video && location.protocol === "file:" && typeof observations !== "undefined" && observations.filmCaptions) {
      const track = video.querySelector("track");
      if (track) track.src = "data:text/vtt;charset=utf-8," + encodeURIComponent(observations.filmCaptions);
    }
    function setCoverState(isCover) {
      filmFrame.classList.toggle("is-cover", isCover);
      posterBtn.hidden = !isCover;
    }
    function playFilm() {
      selectHeroTab(document.getElementById("tab-film"));
      setCoverState(false);
      video.play().catch(() => {});
    }
    if (posterBtn) posterBtn.addEventListener("click", playFilm);
    const watchBtn = document.getElementById("hero-watch-btn");
    if (watchBtn) {
      watchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        playFilm();
        document.getElementById("hero-stage").scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
      });
    }
    if (video) {
      video.addEventListener("play", () => setCoverState(false));
      video.addEventListener("ended", () => setCoverState(true));
    }

    const heroTabs = [...document.querySelectorAll('#hero-stage [role="tab"]')];
    function selectHeroTab(selected) {
      for (const tab of heroTabs) {
        const active = tab === selected;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
      }
      if (selected.id !== "tab-film" && video) video.pause();
      if (selected.id !== "tab-wrist") stopSweep();
    }
    for (const tab of heroTabs) {
      tab.addEventListener("click", () => selectHeroTab(tab));
    }
  }

  /* ======================== 2. SECTION 1: SOFTMAX SIMULATOR & DOSE-RESPONSE ======================== */
  function initSectionDilution() {
    let sg = 4;
    let mstate = "merged";
    let dmodel = "pi05";

    const sgBtns = [...document.querySelectorAll(".sg-btn")];
    const stateBtns = [...document.querySelectorAll(".mass-state-btn")];
    const modelBtns = [...document.querySelectorAll(".dose-model-btn")];
    const tokRow = document.getElementById("key-tokens-visual");
    const toyReadout = document.getElementById("toy-share-readout");
    const stackedBar = document.getElementById("pi05-stacked-bar");
    const measuredTag = document.getElementById("measured-share-tag");

    function renderSoftmaxSim() {
      const visMass = mstate === "merged" ? 1 : sg;
      const sharePct = (100 * visMass) / (visMass + 1);
      toyReadout.textContent = `Equal-logit share: ${sharePct.toFixed(1)}%`;
      toyReadout.style.color = mstate === "merged" ? C.fail : C.bias;

      const pills = [];
      if (mstate === "native") {
        const shown = Math.min(sg, 8);
        for (let i = 0; i < shown; i++) pills.push(`<span class="tok-pill vis">vis k_${i + 1} (ℓ=0)</span>`);
        if (sg > 8) pills.push(`<span class="tok-pill vis">+${sg - 8} more</span>`);
      } else if (mstate === "merged") {
        pills.push(`<span class="tok-pill vis uncorr">1 merged key k_G (ℓ = 0 · lost ${sg - 1} votes)</span>`);
      } else {
        pills.push(`<span class="tok-pill vis">1 merged key k_G (ℓ = 0 + log ${sg} = +${Math.log(sg).toFixed(2)})</span>`);
      }
      pills.push(`<span class="tok-pill nonvis">nonvisual key (ℓ = 0)</span>`);
      tokRow.innerHTML = pills.join("");

      const ks = mosaicData.readoutLaw.keySharesPi05B64;
      const vals = mstate === "native" ? ks.native : (mstate === "merged" ? ks.uniform : ks.uniformBias);
      measuredTag.textContent = mstate === "native"
        ? "Visual: 31.7% (Native)"
        : (mstate === "merged" ? "Visual: 17.2% (−14.5 pp)" : "Visual: 28.2% (Restored)");
      measuredTag.style.color = mstate === "merged" ? C.fail : C.bias;

      const spans = stackedBar.querySelectorAll("span");
      vals.forEach((v, idx) => {
        spans[idx].style.width = `${v}%`;
        spans[idx].textContent = v >= 9 ? `${v.toFixed(1)}%` : "";
      });
      spans[0].classList.toggle("is-dim", mstate === "merged");
    }

    function renderDoseSvg() {
      const svg = document.getElementById("svg-dose-response");
      if (!svg) return;
      const dc = mosaicData.readoutLaw.doseCurves;
      const W = 430, H = 250, padL = 44, padR = 16, padT = 18, padB = 36;
      const pw = W - padL - padR, ph = H - padT - padB;
      const xMap = (g) => padL + ((g - 0.2) / 0.85) * pw;
      const yMap = (s) => padT + (1 - s / 104) * ph;
      const poly = (pts) => pts.map(([gx, sy]) => `${xMap(gx).toFixed(1)},${yMap(sy).toFixed(1)}`).join(" ");

      const series = dmodel === "pi05"
        ? [
            { name: "All 256 tokens (diluted γ)", pts: dc.pi05All256, col: C.native, dash: "" },
            { name: "Uniform B=64 (controlled γ)", pts: dc.pi05Merged64, col: C.bias, dash: "" },
            { name: "Uniform B=32 (controlled γ)", pts: dc.pi05Merged32, col: "#6492be", dash: "4,3" },
          ]
        : [
            { name: "All 256 tokens (diluted γ)", pts: dc.oftAll256, col: C.native, dash: "" },
            { name: "Uniform B=48 (controlled γ)", pts: dc.oftMerged48, col: C.bias, dash: "" },
            { name: "Uniform B=16 (5% → 67%)", pts: dc.oftMerged16, col: C.tree, dash: "4,3" },
          ];

      let out = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
      for (const yv of [0, 25, 50, 75, 100]) {
        const yy = yMap(yv);
        out += `<line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" stroke="${C.grid}" stroke-dasharray="${yv === 0 ? "" : "2,3"}"/>`;
        out += `<text x="${padL - 7}" y="${yy + 3.5}" text-anchor="end" font-size="9.5" fill="${C.muted}">${yv}%</text>`;
      }
      for (const xv of [0.25, 0.5, 0.75, 1.0]) {
        const xx = xMap(xv);
        out += `<text x="${xx}" y="${H - padB + 15}" text-anchor="middle" font-size="9.5" fill="${C.muted}">${xv}×</text>`;
      }
      out += `<line x1="${padL}" y1="${yMap(0)}" x2="${W - padR}" y2="${yMap(0)}" stroke="${C.axis}"/>`;
      out += `<text x="${(padL + W - padR) / 2}" y="${H - 4}" text-anchor="middle" font-size="10" font-weight="520" fill="${C.muted}">Controlled visual attention share γ (× Native)</text>`;
      out += `<text x="12" y="${(padT + H - padB) / 2}" text-anchor="middle" font-size="10" font-weight="520" fill="${C.muted}" transform="rotate(-90 12 ${(padT + H - padB) / 2})">Closed-loop SR (%)</text>`;

      const pLow = series[0].pts[0], pHigh = series[0].pts[series[0].pts.length - 1];
      out += `<line x1="${xMap(pLow[0])}" y1="${yMap(pHigh[1])}" x2="${xMap(pLow[0])}" y2="${yMap(pLow[1]) - 5}" stroke="${C.fail}" stroke-width="1.2" stroke-dasharray="3,2"/>`;
      const dropTxt = dmodel === "pi05" ? "−46.0 pp (all 256 kept)" : "−51.5 pp (all 256 kept)";
      out += `<text x="${xMap(pLow[0]) + 6}" y="${(yMap(pHigh[1]) + yMap(pLow[1])) / 2}" font-size="9.2" font-weight="560" fill="${C.fail}">${dropTxt}</text>`;

      for (const s of series) {
        out += `<polyline fill="none" stroke="${s.col}" stroke-width="2" stroke-dasharray="${s.dash}" points="${poly(s.pts)}"/>`;
        for (const [gx, sy] of s.pts) {
          out += `<circle cx="${xMap(gx)}" cy="${yMap(sy)}" r="3.4" fill="${s.col}" stroke="#fff" stroke-width="1.4"/>`;
        }
      }

      let ly = H - padB - 46;
      out += `<rect x="${W - padR - 178}" y="${ly - 11}" width="174" height="48" rx="4" fill="rgba(250,249,246,0.94)" stroke="${C.line}"/>`;
      for (const s of series) {
        out += `<line x1="${W - padR - 170}" y1="${ly}" x2="${W - padR - 152}" y2="${ly}" stroke="${s.col}" stroke-width="2" stroke-dasharray="${s.dash}"/>`;
        out += `<text x="${W - padR - 147}" y="${ly + 3.2}" font-size="9" fill="${C.ink}">${s.name}</text>`;
        ly += 15;
      }
      svg.innerHTML = out;
    }

    for (const b of sgBtns) {
      b.addEventListener("click", () => {
        sg = Number(b.dataset.sg);
        setActiveButtons(sgBtns, b, "aria-pressed");
        renderSoftmaxSim();
      });
    }
    for (const b of stateBtns) {
      b.addEventListener("click", () => {
        mstate = b.dataset.mstate;
        setActiveButtons(stateBtns, b, "aria-pressed");
        renderSoftmaxSim();
      });
    }
    for (const b of modelBtns) {
      b.addEventListener("click", () => {
        dmodel = b.dataset.dmodel;
        setActiveButtons(modelBtns, b, "aria-pressed");
        renderDoseSvg();
      });
    }
    renderSoftmaxSim();
    renderDoseSvg();
  }

  /* ======================== 3. SECTION 2: EXACT MASS LAW SVG ======================== */
  function initSectionLaw() {
    let lmodel = "both";
    const btns = [...document.querySelectorAll(".law-model-btn")];

    function renderLawSvg() {
      const svg = document.getElementById("svg-mass-law");
      if (!svg) return;
      const rl = mosaicData.readoutLaw;
      const W = 680, H = 245;

      const L0 = 46, L1 = 385, T0 = 26, B0 = 204;
      const pw = L1 - L0, ph = B0 - T0;
      const xMap = (x) => L0 + ((x - (-3.1)) / 2.65) * pw;
      const yMap = (y) => T0 + ((0.25 - y) / 3.45) * ph;

      let out = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
      out += `<text x="${L0}" y="14" font-size="10.5" font-weight="560" fill="${C.ink}">(a) Visual log-odds shift vs. count prediction −log s_G</text>`;

      for (const yv of [0, -1, -2, -3]) {
        const yy = yMap(yv);
        out += `<line x1="${L0}" y1="${yy}" x2="${L1}" y2="${yy}" stroke="${C.grid}" stroke-dasharray="${yv === 0 ? "3,2" : "2,3"}"/>`;
        out += `<text x="${L0 - 7}" y="${yy + 3.5}" text-anchor="end" font-size="9.5" fill="${C.muted}">${yv}</text>`;
      }
      rl.theoryNegLogS.forEach((xv, idx) => {
        const xx = xMap(xv);
        out += `<text x="${xx}" y="${B0 + 15}" text-anchor="middle" font-size="9.2" fill="${C.muted}">B=${rl.budgets[idx]}</text>`;
      });

      out += `<line x1="${xMap(-3.0)}" y1="${yMap(-3.0)}" x2="${xMap(-0.5)}" y2="${yMap(-0.5)}" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="5,3" opacity="0.7"/>`;
      out += `<text x="${xMap(-1.95)}" y="${yMap(-2.25)}" font-size="9" fill="${C.muted}">Slope 1.00 (−log s_G)</text>`;

      const drawCurve = (ys, col, marker, dash) => {
        const pts = rl.theoryNegLogS.map((x, i) => [xMap(x), yMap(ys[i])]);
        out += `<polyline fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="${dash}" points="${pts.map(p => p.join(",")).join(" ")}"/>`;
        for (const [px, py] of pts) {
          if (marker === "circle") {
            out += `<circle cx="${px}" cy="${py}" r="3.5" fill="${col}" stroke="#fff" stroke-width="1.4"/>`;
          } else {
            out += `<rect x="${px - 3.3}" y="${py - 3.3}" width="6.6" height="6.6" rx="1" fill="${col}" stroke="#fff" stroke-width="1.2"/>`;
          }
        }
      };

      if (lmodel === "both" || lmodel === "pi05") {
        drawCurve(rl.pi05Uncorr, C.unif, "circle", "");
        drawCurve(rl.pi05Corr, C.bias, "circle", "");
      }
      if (lmodel === "both" || lmodel === "oft") {
        drawCurve(rl.oftUncorr, "#9aa3b2", "rect", "4,2");
        drawCurve(rl.oftCorr, C.tree, "rect", "4,2");
      }

      out += `<line x1="${L0}" y1="${B0}" x2="${L1}" y2="${B0}" stroke="${C.axis}"/>`;
      out += `<text x="${(L0 + L1) / 2}" y="${H - 6}" text-anchor="middle" font-size="9.8" font-weight="520" fill="${C.muted}">Theoretical count term −log s_G (budget B)</text>`;
      out += `<text x="13" y="${(T0 + B0) / 2}" text-anchor="middle" font-size="9.8" font-weight="520" fill="${C.muted}" transform="rotate(-90 13 ${(T0 + B0) / 2})">Measured log-odds shift</text>`;

      out += `<rect x="${L0 + 8}" y="${T0 + 6}" width="176" height="44" rx="4" fill="rgba(250,249,246,0.94)" stroke="${C.line}"/>`;
      out += `<circle cx="${L0 + 18}" cy="${T0 + 18}" r="3.3" fill="${C.bias}"/><text x="${L0 + 26}" y="${T0 + 21}" font-size="9" fill="${C.ink}">+log s_G corrected (removes 80–89%)</text>`;
      out += `<circle cx="${L0 + 18}" cy="${T0 + 36}" r="3.3" fill="${C.unif}"/><text x="${L0 + 26}" y="${T0 + 39}" font-size="9" fill="${C.muted}">Uncorrected Uniform (π₀.₅ slope 1.04)</text>`;

      // Subtle vertical divider between (a) and (b)
      out += `<line x1="414" y1="12" x2="414" y2="${B0}" stroke="${C.grid}"/>`;

      const R0 = 445, R1 = 662;
      out += `<text x="${R0 - 14}" y="14" font-size="10.5" font-weight="560" fill="${C.ink}">(b) Remaining residual |Δ| (B=64, π₀.₅)</text>`;
      const resBars = [
        { lbl: "Unif. (no bias)", val: 1.44, col: C.unif, tag: "1.44 nats" },
        { lbl: "Unif. + log|G|", val: 0.29, col: C.bias, tag: "0.29 (−80%)" },
        { lbl: "Tree + log|G|", val: 0.19, col: C.tree, tag: "0.19 (−36% vs Unif+L)" },
        { lbl: "Exact DP + log|G|", val: 0.17, col: C.native, tag: "0.17 (−41% vs Unif+L)" },
      ];
      resBars.forEach((b, idx) => {
        const by = 42 + idx * 41;
        const bw = (b.val / 1.6) * (R1 - R0 - 45);
        out += `<text x="${R0 - 12}" y="${by + 4}" font-size="9.3" font-weight="520" fill="${C.ink}">${b.lbl}</text>`;
        out += `<rect x="${R0 - 12}" y="${by + 9}" width="${bw.toFixed(1)}" height="12" rx="2.5" fill="${b.col}"/>`;
        out += `<text x="${R0 - 6 + bw}" y="${by + 19}" font-size="9" font-weight="550" fill="${b.col}">${b.tag}</text>`;
      });

      svg.innerHTML = out;
    }

    for (const b of btns) {
      b.addEventListener("click", () => {
        lmodel = b.dataset.lmodel;
        setActiveButtons(btns, b, "aria-pressed");
        renderLawSvg();
      });
    }
    renderLawSvg();
  }

  /* ======================== 4. SECTION 3: READOUT PATHS & PARTITION EXPLORER ======================== */
  function initSectionMethod() {
    const routeStates = {
      none:         { enc: false, pre: false, exp: false, sr: 12.0, title: "Post-enc. Uniform · No bias baseline" },
      prefix_only:  { enc: false, pre: true,  exp: false, sr: 32.5, title: "Post-enc. Uniform · Prefix LLM bias only" },
      expert_only:  { enc: false, pre: false, exp: true,  sr: 38.0, title: "Post-enc. Uniform · Action Expert bias only" },
      both_unif:    { enc: false, pre: true,  exp: true,  sr: 67.5, title: "Post-enc. Uniform + log|G| on Both Readout Paths" },
      enc_none:     { enc: false, pre: false, exp: false, sr: 30.5, title: "In-enc. Tree (SigLIP L26) · No bias baseline" },
      enc_only:     { enc: true,  pre: false, exp: false, sr: 31.5, title: "In-enc. Tree · SigLIP L26–27 bias only (ToMe style)" },
      tree_readout: { enc: false, pre: true,  exp: true,  sr: 74.5, title: "In-enc. Tree + Readout Bias (MOSAIC-VLA)", tree: true },
    };
    const rBtns = [...document.querySelectorAll(".route-btn")];

    function renderReadoutArch(key) {
      const svg = document.getElementById("svg-readout-arch");
      if (!svg) return;
      const st = routeStates[key];
      const box = (x, y, w, h, active, isTree, title, sub1, sub2) => {
        const stroke = active ? (isTree ? C.tree : C.bias) : "#cfccc2";
        const fill = active ? (isTree ? C.treeSoft : C.biasSoft) : "#faf9f5";
        const badgeCol = isTree ? C.tree : C.bias;
        return `
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 1.7 : 1}"/>
          <text x="${x + w / 2}" y="${y + 23}" text-anchor="middle" font-size="10.5" font-weight="560" fill="${C.ink}">${title}</text>
          <text x="${x + w / 2}" y="${y + 40}" text-anchor="middle" font-size="9.1" fill="${C.muted}">${sub1}</text>
          <text x="${x + w / 2}" y="${y + 55}" text-anchor="middle" font-size="9.1" font-weight="540" fill="${active ? badgeCol : C.muted}">${sub2}</text>
          ${active ? `<rect x="${x + w - 58}" y="${y - 9}" width="52" height="16" rx="8" fill="${badgeCol}"/><text x="${x + w - 32}" y="${y + 2.5}" text-anchor="middle" font-size="8.4" font-weight="560" fill="#fff">+log s_G</text>` : ""}
        `;
      };

      const barW = (st.sr / 100) * 320;
      const barCol = st.tree ? C.tree : (st.pre && st.exp ? C.bias : C.unif);
      svg.innerHTML = `
        <rect x="0" y="0" width="470" height="245" fill="#fff"/>
        <text x="12" y="16" font-size="10" font-weight="560" fill="${C.muted}">π₀.₅ Forward Pass · Unimodal Vision vs. Cross-Modal Readout</text>
        ${box(12, 34, 132, 72, st.enc, false, "SigLIP Encoder", "27 ViT layers", "Vis × Vis keys only")}
        <line x1="144" y1="70" x2="166" y2="70" stroke="${C.muted}" stroke-width="1.3"/>
        <polygon points="166,70 160,66.5 160,73.5" fill="${C.muted}"/>
        ${box(168, 34, 136, 72, st.pre, st.tree, "Readout 1: Prefix", "18 LLM layers", "Vis vs. Lang + State")}
        <line x1="304" y1="70" x2="326" y2="70" stroke="${C.muted}" stroke-width="1.3"/>
        <polygon points="326,70 320,66.5 320,73.5" fill="${C.muted}"/>
        ${box(328, 34, 132, 72, st.exp, st.tree, "Readout 2: Expert", "18L × 10 flow steps", "Act → Vis + Lang + Act")}

        <line x1="12" y1="126" x2="458" y2="126" stroke="${C.grid}"/>
        <text x="12" y="148" font-size="10" font-weight="560" fill="${C.ink}">${st.title}</text>
        <text x="12" y="165" font-size="9.2" fill="${C.muted}">Closed-loop LIBERO success at B = 16 (200 paired conditions):</text>
        <rect x="12" y="176" width="320" height="14" rx="3" fill="#eae8e0"/>
        <rect x="12" y="176" width="${barW.toFixed(1)}" height="14" rx="3" fill="${barCol}"/>
        <text x="${20 + barW}" y="187" font-size="11.5" font-weight="580" fill="${barCol}">${st.sr.toFixed(1)}% SR</text>
        <text x="12" y="212" font-size="8.8" fill="${C.muted}">Native (256 tokens/view): 99.0% · Both readout paths are required under tight compression.</text>
      `;
    }
    for (const b of rBtns) {
      b.addEventListener("click", () => {
        setActiveButtons(rBtns, b, "aria-pressed");
        renderReadoutArch(b.dataset.route);
      });
    }
    renderReadoutArch("tree_readout");

    const pCanvas = document.getElementById("grid");
    const pCtx = pCanvas ? pCanvas.getContext("2d") : null;
    let cam = "front";
    let pmode = "tree";

    function nativeRects() {
      return Array.from({ length: 256 }, (_, i) => [i % 16, Math.floor(i / 16), 1, 1]);
    }
    function refreshPartition() {
      if (!pCtx || typeof observations === "undefined") return;
      const obsImg = document.getElementById("obs-image");
      obsImg.src = `media/libero-${cam}.png`;
      const rects = pmode === "native" ? nativeRects() : observations.partitions[cam][pmode];
      const sizes = rects.map((r) => r[2] * r[3]);
      document.getElementById("region-count").textContent = String(rects.length);
      document.getElementById("fine-count").textContent = String(sizes.filter((s) => s <= 2).length);
      document.getElementById("max-size").textContent = String(Math.max(...sizes));

      pCtx.clearRect(0, 0, 512, 512);
      const step = 512 / 16;
      for (const [x, y, w, h] of rects) {
        const area = w * h;
        if (pmode === "native") {
          pCtx.strokeStyle = "rgba(255,255,255,0.26)";
          pCtx.lineWidth = 0.85;
        } else if (area <= 2) {
          pCtx.fillStyle = "rgba(173, 80, 41, 0.16)";
          pCtx.fillRect(x * step, y * step, w * step, h * step);
          pCtx.strokeStyle = "#f0a884";
          pCtx.lineWidth = 1.8;
        } else if (area === 4) {
          pCtx.strokeStyle = "rgba(232, 240, 248, 0.76)";
          pCtx.lineWidth = 1.3;
        } else {
          pCtx.fillStyle = "rgba(24, 30, 38, 0.16)";
          pCtx.fillRect(x * step, y * step, w * step, h * step);
          pCtx.strokeStyle = "rgba(186, 206, 228, 0.82)";
          pCtx.lineWidth = 1.5;
        }
        pCtx.strokeRect(x * step + 0.5, y * step + 0.5, w * step - 1, h * step - 1);
      }
    }

    const modeBtns = [...document.querySelectorAll("[data-mode]")];
    const camBtns = [...document.querySelectorAll(".cam-btn")];
    for (const b of modeBtns) {
      b.addEventListener("click", () => {
        pmode = b.dataset.mode;
        setActiveButtons(modeBtns, b, "aria-pressed");
        refreshPartition();
      });
    }
    for (const b of camBtns) {
      b.addEventListener("click", () => {
        cam = b.dataset.cam;
        setActiveButtons(camBtns, b, "aria-pressed");
        refreshPartition();
      });
    }
    refreshPartition();

    const actSvg = document.getElementById("svg-action-chunk");
    if (actSvg && typeof mosaicData !== "undefined") {
      const ac = mosaicData.actionChunks;
      const dims = ["Δx", "Δy", "Δz"];
      let html = `<rect x="0" y="0" width="380" height="230" fill="#fff"/>`;
      html += `<text x="8" y="14" font-size="10.2" font-weight="560" fill="${C.ink}">Predicted 8-Step Action Chunk (Same OpenVLA-OFT Input)</text>`;

      dims.forEach((dname, di) => {
        const yTop = 28 + di * 59, yBot = yTop + 43, xL = 36, xR = 368;
        const allVals = [...ac.native, ...ac.treeNoBias, ...ac.mosaic].map((v) => v[di]);
        const vmin = Math.min(0, ...allVals), vmax = Math.max(...allVals) * 1.08;
        const xm = (stepIdx) => xL + (stepIdx / 7) * (xR - xL);
        const ym = (val) => yBot - ((val - vmin) / (vmax - vmin || 1)) * (yBot - yTop);

        html += `<line x1="${xL}" y1="${yTop}" x2="${xR}" y2="${yTop}" stroke="${C.grid}" stroke-dasharray="2,3"/>`;
        html += `<line x1="${xL}" y1="${yBot}" x2="${xR}" y2="${yBot}" stroke="${C.line}"/>`;
        html += `<text x="${xL - 8}" y="${(yTop + yBot) / 2 + 3}" text-anchor="end" font-size="9.5" font-weight="520" fill="${C.muted}">${dname}</text>`;

        const drawAct = (arr, col, dash, w) => {
          const pts = arr.map((v, si) => `${xm(si).toFixed(1)},${ym(v[di]).toFixed(1)}`).join(" ");
          html += `<polyline fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}" points="${pts}"/>`;
        };
        drawAct(ac.treeNoBias, C.unif, "4,2", 1.6);
        drawAct(ac.native, C.native, "", 1.9);
        drawAct(ac.mosaic, C.tree, "", 2.0);
      });

      html += `
        <line x1="36" y1="218" x2="54" y2="218" stroke="${C.native}" stroke-width="2"/>
        <text x="59" y="221" font-size="9" fill="${C.ink}">Native (512 tok)</text>
        <line x1="150" y1="218" x2="168" y2="218" stroke="${C.unif}" stroke-width="1.6" stroke-dasharray="4,2"/>
        <text x="173" y="221" font-size="9" fill="${C.muted}">Tree (no bias)</text>
        <line x1="258" y1="218" x2="276" y2="218" stroke="${C.tree}" stroke-width="2.1"/>
        <text x="281" y="221" font-size="9" font-weight="560" fill="${C.tree}">MOSAIC-VLA</text>
      `;
      actSvg.innerHTML = html;
    }
  }

  /* ======================== 5. SECTION 4: 4-UP PHYSICAL ROBOT ARENA ======================== */
  function initRobotArena() {
    let rtask = "cube_into_basket";
    let playbackRate = 1.0;

    const taskMeta = {
      cube_into_basket: {
        label: "Cube into Basket",
        pills: {
          u64: ["1 / 50 (2%)", false],
          u64log: ["30 / 50 (60%)", true],
          tree: ["45 / 50 (90%)", true],
          nat: ["45 / 50 (90%)", true],
        },
        metrics: {
          u64: "Share: 6.0% · Joint RMSE: 0.057 rad · 59.5 ms",
          u64log: "Share: 13.6% · Joint RMSE: 0.038 rad (−33%) · 58.5 ms",
          tree: "Share: 14.1% · Joint RMSE: 0.034 rad (−40%) · 58.5 ms (1.37×)",
          nat: "Share: 15.5% · 256 tok/view (512 total) · 80.3 ms",
        },
        descs: {
          u64: "Readout share drops to 0.38× Native; arm drifts or fails to release over basket.",
          u64log: "Count bias alone restores visual share and wins 29:0 discordant pairs over Uniform.",
          tree: "Adaptive partition + count bias matches Native 45/50 at 1.37× faster request speed.",
          nat: "Uncompressed 256-token/camera reference rollout on the same paired block (Pos A).",
        },
      },
      block_onto_box: {
        label: "Block onto Box",
        pills: {
          u64: ["0 / 50 (0%)", false],
          u64log: ["0 / 50 (0%)", false],
          tree: ["40 / 50 (80%)", true],
          nat: ["36 / 50 (72%)", true],
        },
        metrics: {
          u64: "Share: 6.1% · Joint RMSE: 0.054 rad · 59.2 ms",
          u64log: "Share: 13.9% · Joint RMSE: 0.035 rad (−35%) · 58.8 ms",
          tree: "Share: 14.7% · Joint RMSE: 0.023 rad (−57%) · 59.1 ms (1.37×)",
          nat: "Share: 16.1% · 256 tok/view (512 total) · 80.9 ms",
        },
        descs: {
          u64: "Uncorrected Uniform completes 0 of 50 block placements.",
          u64log: "The gripper closes short of the block in the illustrated trial.",
          tree: "Tree refines block/jaw boundaries, winning 40:0 discordant pairs over Uniform+log|G|.",
          nat: "Uncompressed reference achieves 36/50 stable placements across the 50 paired blocks.",
        },
      },
    };

    const vids = {
      u64: document.getElementById("vid-u64"),
      u64log: document.getElementById("vid-u64log"),
      tree: document.getElementById("vid-tree"),
      nat: document.getElementById("vid-native"),
    };
    const armFileKey = { u64: "uniform_64", u64log: "uniform_64_log", tree: "tree_64_log", nat: "native" };

    function renderBarcode() {
      const container = document.getElementById("barcode-rows");
      const hoverInfo = document.getElementById("bc-hover-info");
      if (!container || typeof mosaicData === "undefined") return;
      document.getElementById("bc-task-name").textContent = taskMeta[rtask].label;
      const blocks = mosaicData.robotBlocks[rtask];
      const rowsSpec = [
        { name: "Native (256)", idx: 2, cls: "hit-native" },
        { name: "Uniform (64)", idx: 3, cls: "hit-unif" },
        { name: "Uniform + log|G|", idx: 4, cls: "hit-bias" },
        { name: "Tree + log|G|", idx: 5, cls: "hit-tree" },
      ];
      container.innerHTML = rowsSpec.map((r) => {
        const total = blocks.reduce((acc, b) => acc + b[r.idx], 0);
        const cells = blocks.map((b) => {
          const hit = b[r.idx] === 1;
          return `<i class="${hit ? r.cls : ""}" data-b="${b[0]}" data-pos="${b[1]}" data-tuple="${b[2]},${b[3]},${b[4]},${b[5]}"></i>`;
        }).join("");
        return `<div class="bc-row"><strong>${r.name}</strong><div class="bc-cells">${cells}</div><span style="text-align:right;font-weight:560">${total}/50</span></div>`;
      }).join("");

      container.querySelectorAll("i[data-b]").forEach((el) => {
        el.addEventListener("mouseenter", () => {
          const [sn, su, sb, st] = el.dataset.tuple.split(",").map((v) => (v === "1" ? "✓" : "✗"));
          hoverInfo.textContent = `Block #${el.dataset.b} (Start ${el.dataset.pos}): Native ${sn} · Uniform ${su} · Unif+log|G| ${sb} · Tree+log|G| ${st}`;
        });
      });
    }

    function updateTaskUI() {
      const m = taskMeta[rtask];
      for (const k of ["u64", "u64log", "tree", "nat"]) {
        const vid = vids[k];
        const stem = `${rtask}-${armFileKey[k]}`;
        vid.pause();
        vid.src = `media/${stem}.mp4`;
        vid.poster = `media/${stem}.webp`;
        vid.playbackRate = playbackRate;
        vid.load();

        const pill = document.getElementById(k === "nat" ? "pill-native" : `pill-${k}`);
        pill.textContent = m.pills[k][0];
        pill.className = `status-pill ${m.pills[k][1] ? "ok" : "fail"}`;
        document.getElementById(k === "nat" ? "met-native" : `met-${k}`).textContent = m.metrics[k];
        document.getElementById(k === "nat" ? "desc-native" : `desc-${k}`).textContent = m.descs[k];
      }
      renderBarcode();
    }

    document.querySelectorAll(".rtask-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        rtask = btn.dataset.rtask;
        setActiveButtons([...document.querySelectorAll(".rtask-btn")], btn, "aria-pressed");
        updateTaskUI();
      });
    });

    document.getElementById("sync-play-all").addEventListener("click", () => {
      Object.values(vids).forEach((v) => {
        if (v.ended || v.currentTime > v.duration - 0.15) v.currentTime = 0;
        v.playbackRate = playbackRate;
        v.play().catch(() => {});
      });
    });
    document.getElementById("sync-restart").addEventListener("click", () => {
      Object.values(vids).forEach((v) => {
        v.currentTime = 0;
        v.playbackRate = playbackRate;
        v.play().catch(() => {});
      });
    });
    const speedBtn = document.getElementById("sync-speed");
    speedBtn.addEventListener("click", () => {
      playbackRate = playbackRate === 1.0 ? 0.5 : 1.0;
      speedBtn.textContent = `Speed: ${playbackRate}×`;
      Object.values(vids).forEach((v) => { v.playbackRate = playbackRate; });
    });

    const rmseSvg = document.getElementById("svg-robot-rmse");
    if (rmseSvg) {
      const bars = [
        ["Cube (200 inp.)", [0.057, 0.038, 0.034], ["", "−33%", "−40%"]],
        ["Block (200 inp.)", [0.054, 0.035, 0.023], ["", "−35%", "−57%"]],
      ];
      let s = `<rect x="0" y="0" width="265" height="170" rx="5" fill="#faf9f5" stroke="${C.line}"/>`;
      s += `<text x="12" y="18" font-size="9.5" font-weight="560" fill="${C.ink}">6-Joint Command RMSE (rad, ↓ better)</text>`;
      bars.forEach(([lbl, vals, pcts], gi) => {
        const y0 = 34 + gi * 64;
        s += `<text x="12" y="${y0 + 8}" font-size="8.8" font-weight="540" fill="${C.muted}">${lbl}</text>`;
        const cols = [C.unif, C.bias, C.tree];
        const names = ["Unif.", "+log|G|", "Tree+L"];
        vals.forEach((v, bi) => {
          const by = y0 + 13 + bi * 14;
          const bw = (v / 0.062) * 124;
          s += `<text x="58" y="${by + 9}" text-anchor="end" font-size="8.3" fill="${C.ink}">${names[bi]}</text>`;
          s += `<rect x="63" y="${by + 1.5}" width="${bw.toFixed(1)}" height="8.5" rx="2" fill="${cols[bi]}"/>`;
          s += `<text x="${68 + bw}" y="${by + 9}" font-size="8.2" font-weight="550" fill="${cols[bi]}">${v.toFixed(3)} ${pcts[bi]}</text>`;
        });
      });
      rmseSvg.innerHTML = s;
    }

    renderBarcode();
  }

  /* ======================== 6. SECTION 5: PARETO, BUDGETS & TABLES ======================== */
  function initBenchmarks() {
    const pSvg = document.getElementById("svg-pareto");
    if (pSvg && typeof mosaicData !== "undefined") {
      const pts = mosaicData.paretoOft;
      const W = 410, H = 245, L = 44, R = 394, T = 26, B = 206;
      const xm = (ms) => L + ((ms - 43) / 46) * (R - L);
      const ym = (sr) => (sr >= 84
        ? T + ((100 - sr) / 16) * (B - T) * 0.70
        : T + (B - T) * 0.76 + ((70 - sr) / 28) * (B - T) * 0.24);

      let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
      s += `<text x="10" y="14" font-size="10.2" font-weight="560" fill="${C.ink}">(a) OpenVLA-OFT Success vs. Latency (64 &amp; 128 total tok)</text>`;
      for (const yv of [100, 96, 92, 88, 64, 48]) {
        const yy = ym(yv);
        s += `<line x1="${L}" y1="${yy}" x2="${R}" y2="${yy}" stroke="${C.grid}" stroke-dasharray="2,3"/>`;
        s += `<text x="${L - 6}" y="${yy + 3.2}" text-anchor="end" font-size="9" fill="${C.muted}">${yv}%</text>`;
      }
      for (const xv of [45, 55, 65, 75, 86]) {
        const xx = xm(xv);
        s += `<text x="${xx}" y="${B + 15}" text-anchor="middle" font-size="9" fill="${C.muted}">${xv}</text>`;
      }
      const yBrk = T + (B - T) * 0.73;
      s += `<line x1="${L - 4}" y1="${yBrk - 2}" x2="${L + 4}" y2="${yBrk - 5}" stroke="${C.muted}"/>`;
      s += `<line x1="${L - 4}" y1="${yBrk + 3}" x2="${L + 4}" y2="${yBrk}" stroke="${C.muted}"/>`;
      s += `<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.axis}"/>`;
      s += `<text x="${(L + R) / 2}" y="${H - 5}" text-anchor="middle" font-size="9.8" font-weight="520" fill="${C.muted}">Mean replay request latency (ms, ↓ faster)</text>`;

      const drawPair = (k64, k128, col, label, lx, ly) => {
        const p1 = pts[k64], p2 = pts[k128];
        s += `<line x1="${xm(p1.ms)}" y1="${ym(p1.success)}" x2="${xm(p2.ms)}" y2="${ym(p2.success)}" stroke="${col}" stroke-width="1.8"/>`;
        s += `<circle cx="${xm(p1.ms)}" cy="${ym(p1.success)}" r="4" fill="#fff" stroke="${col}" stroke-width="1.8"/>`;
        s += `<circle cx="${xm(p2.ms)}" cy="${ym(p2.success)}" r="4.2" fill="${col}" stroke="#fff" stroke-width="1.2"/>`;
        s += `<text x="${lx}" y="${ly}" font-size="9.2" font-weight="550" fill="${col}">${label}</text>`;
      };
      drawPair("tree32_area", "tree64_area", C.tree, "Tree + log|G| (95.0 / 97.5%)", xm(48.8), ym(98.4));
      drawPair("uniform32_area", "uniform64_area", C.bias, "Unif. + log|G|", xm(48.0), ym(88.2));
      drawPair("safe_total64", "safe_total128", "#4d5968", "SAFE-Pruner", xm(60.2), ym(96.4));
      drawPair("vla_pruner_total64", "vla_pruner_total128", "#788392", "VLA-Pruner", xm(57.2), ym(92.4));
      drawPair("adp_total64", "adp_total128", "#6d5b8c", "ADP (46.5 / 64.5%)", xm(49.2), ym(57.0));

      const pn = pts.native;
      s += `<circle cx="${xm(pn.ms)}" cy="${ym(pn.success)}" r="4.8" fill="${C.native}" stroke="#fff" stroke-width="1.2"/>`;
      s += `<text x="${xm(pn.ms) - 8}" y="${ym(pn.success) + 14}" text-anchor="end" font-size="9.1" font-weight="560" fill="${C.native}">Native (98.0%, 86.0 ms)</text>`;
      s += `<text x="${R - 6}" y="${B - 8}" text-anchor="end" font-size="8.6" fill="${C.muted}">○ 64 total tok (B=32)  ● 128 total tok (B=64)</text>`;
      pSvg.innerHTML = s;
    }

    const bSvg = document.getElementById("svg-budget-curve");
    if (bSvg) {
      const W = 360, H = 245, L = 42, R = 344, T = 26, B = 206;
      const xs = [16, 32, 64, 128];
      const xm = (idx) => L + 16 + (idx / 3) * (R - L - 32);
      const ym = (sr) => T + ((102 - sr) / 102) * (B - T);

      const curves = [
        { name: "Tree + log|G| (MOSAIC-VLA)", vals: [66.0, 95.0, 97.5, 97.5], col: C.tree },
        { name: "Uniform + log|G|", vals: [47.0, 87.0, 97.0, 97.5], col: C.bias },
        { name: "Uniform (uncorrected)", vals: [6.5, 67.0, 93.0, 96.5], col: C.unif },
      ];

      let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
      s += `<text x="10" y="14" font-size="10.2" font-weight="560" fill="${C.ink}">(b) Success Across Budgets B (200 shared cond.)</text>`;
      for (const yv of [0, 25, 50, 75, 100]) {
        const yy = ym(yv);
        s += `<line x1="${L}" y1="${yy}" x2="${R}" y2="${yy}" stroke="${C.grid}" stroke-dasharray="${yv === 0 ? "" : "2,3"}"/>`;
        s += `<text x="${L - 6}" y="${yy + 3.2}" text-anchor="end" font-size="9" fill="${C.muted}">${yv}%</text>`;
      }
      xs.forEach((bv, i) => {
        const xx = xm(i);
        s += `<text x="${xx}" y="${B + 15}" text-anchor="middle" font-size="9.2" fill="${C.muted}">${bv}</text>`;
      });
      s += `<line x1="${L}" y1="${ym(98.0)}" x2="${R}" y2="${ym(98.0)}" stroke="${C.native}" stroke-dasharray="4,3" opacity="0.75"/>`;
      s += `<text x="${R - 4}" y="${ym(98.0) - 4}" text-anchor="end" font-size="8.6" fill="${C.native}">Native 98.0%</text>`;

      for (const c of curves) {
        const pts = c.vals.map((v, i) => `${xm(i)},${ym(v)}`).join(" ");
        s += `<polyline fill="none" stroke="${c.col}" stroke-width="2" points="${pts}"/>`;
        c.vals.forEach((v, i) => {
          s += `<circle cx="${xm(i)}" cy="${ym(v)}" r="3.5" fill="${c.col}" stroke="#fff" stroke-width="1.3"/>`;
        });
      }
      s += `<text x="${xm(0) + 7}" y="${ym(66.0) + 3}" font-size="9" font-weight="560" fill="${C.tree}">66.0%</text>`;
      s += `<text x="${xm(0) + 7}" y="${ym(47.0) + 4}" font-size="9" font-weight="560" fill="${C.bias}">47.0%</text>`;
      s += `<text x="${xm(0) + 7}" y="${ym(6.5) - 2}" font-size="9" font-weight="520" fill="${C.unif}">6.5%</text>`;

      s += `<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.axis}"/>`;
      s += `<text x="${(L + R) / 2}" y="${H - 5}" text-anchor="middle" font-size="9.8" font-weight="520" fill="${C.muted}">Visual tokens per camera B</text>`;

      let ly = B - 44;
      s += `<rect x="${L + 68}" y="${ly - 11}" width="196" height="45" rx="4" fill="rgba(250,249,246,0.94)" stroke="${C.line}"/>`;
      for (const c of curves) {
        s += `<line x1="${L + 75}" y1="${ly}" x2="${L + 91}" y2="${ly}" stroke="${c.col}" stroke-width="2"/>`;
        s += `<text x="${L + 96}" y="${ly + 3.2}" font-size="8.9" fill="${C.ink}">${c.name}</text>`;
        ly += 14;
      }
      bSvg.innerHTML = s;
    }

    const tblBox = document.getElementById("bench-table-container");
    const tTitle = document.getElementById("bench-table-title");
    const tSub = document.getElementById("bench-table-sub");
    const tablesHtml = {
      full: {
        title: "Full LIBERO Benchmark at B = 64 (2,000 Episodes / Row)",
        sub: "500 episodes per suite (Spatial, Object, Goal, Long) · Replay request latency & dense-equivalent TFLOPs",
        html: `
          <table class="data-table">
            <thead>
              <tr><th>Policy / Method</th><th>Tok/view</th><th>Spatial</th><th>Object</th><th>Goal</th><th>Long</th><th>Average</th><th>Rel. Native</th><th>Latency</th><th>Speedup</th><th>TFLOPs</th></tr>
            </thead>
            <tbody>
              <tr class="group-row"><td colspan="11">OpenVLA-OFT (RTX 5090, BF16, 8 actions / request)</td></tr>
              <tr><th>Native (uncompressed)</th><td>256</td><td>97.6%</td><td>97.6%</td><td>98.6%</td><td>95.2%</td><td>97.25%</td><td>100.0%</td><td>85.99 ms</td><td>1.00×</td><td>8.94</td></tr>
              <tr><th>Uniform (no bias)</th><td>64</td><td>95.4%</td><td>97.8%</td><td>92.2%</td><td>82.8%</td><td>92.05%</td><td>94.7%</td><td>48.07 ms</td><td>1.79×</td><td>3.70</td></tr>
              <tr class="row-bias"><th>Uniform + log|G| (ours)</th><td>64</td><td>97.2%</td><td>99.0%</td><td>97.0%</td><td>93.4%</td><td>96.65%</td><td>99.4%</td><td>46.93 ms</td><td>1.83×</td><td>3.70</td></tr>
              <tr class="row-ours"><th>Tree + log|G| (MOSAIC-VLA)</th><td>64</td><td>97.4%</td><td>97.6%</td><td>96.8%</td><td>94.0%</td><td>96.45%</td><td>99.2%</td><td>48.15 ms</td><td>1.79×</td><td>3.70</td></tr>
              <tr class="group-row"><td colspan="11">π₀.₅ (RTX 5080, public LIBERO checkpoint, 10 flow steps)</td></tr>
              <tr><th>Native (uncompressed)</th><td>256</td><td>99.0%</td><td>98.4%</td><td>98.0%</td><td>92.0%</td><td>96.85%</td><td>100.0%</td><td>79.97 ms</td><td>1.00×</td><td>4.75</td></tr>
              <tr><th>Uniform (no bias)</th><td>64</td><td>97.4%</td><td>97.0%</td><td>95.4%</td><td>89.4%</td><td>94.80%</td><td>97.9%</td><td>47.23 ms</td><td>1.69×</td><td>1.49</td></tr>
              <tr class="row-bias"><th>Uniform + log|G| (ours)</th><td>64</td><td>98.2%</td><td>97.0%</td><td>97.8%</td><td>93.0%</td><td>96.50%</td><td>99.6%</td><td>47.41 ms</td><td>1.69×</td><td>1.49</td></tr>
              <tr class="row-ours"><th>Tree + log|G| (MOSAIC-VLA)</th><td>64</td><td>98.4%</td><td>97.4%</td><td>98.6%</td><td>92.8%</td><td>96.80%</td><td>99.9%</td><td>47.25 ms</td><td>1.69×</td><td>1.49</td></tr>
            </tbody>
          </table>`,
      },
      pruners: {
        title: "Comparison Against Public VLA Token Pruners (OpenVLA-OFT, 200 Shared Conditions)",
        sub: "Fixed per-query total visual token budgets (64 = B=32/cam; 128 = B=64/cam) · Native 512 tokens: 98.0% at 85.99 ms",
        html: `
          <table class="data-table">
            <thead>
              <tr><th>Compressor</th><th>Venue</th><th>SR @ 64 tok</th><th>Latency (64)</th><th>Speedup</th><th>SR @ 128 tok</th><th>Latency (128)</th><th>Speedup</th><th>TFLOPs (128)</th></tr>
            </thead>
            <tbody>
              <tr><th>ADP</th><td>ICLR 2026</td><td>46.5%</td><td>45.98 ms</td><td>1.87×</td><td>64.5%</td><td>46.82 ms</td><td>1.84×</td><td>3.72</td></tr>
              <tr><th>VLA-Pruner</th><td>arXiv 2025</td><td>93.5%</td><td>54.08 ms</td><td>1.59×</td><td>96.0%</td><td>56.59 ms</td><td>1.52×</td><td>4.35</td></tr>
              <tr><th>SAFE-Pruner</th><td>ECCV 2026</td><td>94.0%</td><td>57.79 ms</td><td>1.49×</td><td>97.0%</td><td>59.17 ms</td><td>1.45×</td><td>4.90</td></tr>
              <tr class="row-bias"><th>Uniform + log|G| (ours)</th><td>Training-free</td><td>87.0%</td><td>45.67 ms</td><td>1.88×</td><td>97.0%</td><td>46.93 ms</td><td>1.83×</td><td>3.70</td></tr>
              <tr class="row-ours"><th>Tree + log|G| (MOSAIC-VLA)</th><td>Training-free</td><td><b>95.0%</b></td><td>46.44 ms</td><td>1.85×</td><td><b>97.5%</b></td><td>48.15 ms</td><td>1.79×</td><td>3.70</td></tr>
            </tbody>
          </table>`,
      },
      tome: {
        title: "Transfer of Readout Count Bias Across Merging Rules (200 Shared Conditions)",
        sub: "Comparing Uniform, Bipartite Similarity Merging (ToMe), and Variance-Reducing Tree without vs. with +log s_G",
        html: `
          <table class="data-table">
            <thead>
              <tr><th>Policy Family</th><th>Budget B / cam</th><th>Uniform</th><th>Uniform + log|G|</th><th>ToMe (no bias)</th><th>ToMe + log|G|</th><th>Tree + log|G| (MOSAIC-VLA)</th></tr>
            </thead>
            <tbody>
              <tr><th>OpenVLA-OFT</th><td>16</td><td>6.5%</td><td>47.0% (+40.5)</td><td>3.5%</td><td>13.5% (+10.0)</td><td style="font-weight:580;color:var(--c-tree)">66.0%</td></tr>
              <tr><th>OpenVLA-OFT</th><td>32</td><td>67.0%</td><td>87.0% (+20.0)</td><td>43.0%</td><td>75.5% (+32.5)</td><td style="font-weight:580;color:var(--c-tree)">95.0%</td></tr>
              <tr><th>OpenVLA-OFT</th><td>64</td><td>93.0%</td><td>97.0% (+4.0)</td><td>91.5%</td><td><b>99.0% (+7.5)</b></td><td>97.5%</td></tr>
              <tr class="row-ours"><th>π₀.₅</th><td>16</td><td>12.0%</td><td>67.5% (+55.5)</td><td>3.0%</td><td>25.5% (+22.5)</td><td><b>77.0%</b></td></tr>
              <tr class="row-ours"><th>π₀.₅</th><td>32</td><td>71.5%</td><td>86.0% (+14.5)</td><td>58.0%</td><td>72.5% (+14.5)</td><td><b>89.5%</b></td></tr>
              <tr><th>π₀.₅</th><td>64</td><td>94.0%</td><td><b>96.0% (+2.0)</b></td><td>91.5%</td><td>92.0% (+0.5)</td><td>95.5%</td></tr>
            </tbody>
          </table>`,
      },
    };

    function renderBtab(key) {
      const item = tablesHtml[key];
      tTitle.textContent = item.title;
      tSub.textContent = item.sub;
      tblBox.innerHTML = item.html;
    }
    document.querySelectorAll(".btab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setActiveButtons([...document.querySelectorAll(".btab-btn")], btn, "aria-selected");
        renderBtab(btn.dataset.btab);
      });
    });
    renderBtab("full");
  }

  /* ======================== 7. SECTION 6: PERTURBATIONS & LIBERO-LONG TRACE ======================== */
  function initRobustnessAndLong() {
    let pview = "cats";
    const pSvg = document.getElementById("svg-perturbations");

    function renderPerturbSvg() {
      if (!pSvg || typeof mosaicData === "undefined") return;
      const W = 740, H = 235;
      let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;

      if (pview === "cats") {
        const cats = Object.entries(mosaicData.perturbations);
        const L = 112, R = 640, T = 18, B = 200;
        const xm = (v) => L + (v / 100) * (R - L);
        for (const xv of [0, 20, 40, 60, 80, 100]) {
          const xx = xm(xv);
          s += `<line x1="${xx}" y1="${T}" x2="${xx}" y2="${B}" stroke="${C.grid}" stroke-dasharray="2,3"/>`;
          s += `<text x="${xx}" y="${B + 14}" text-anchor="middle" font-size="9.2" fill="${C.muted}">${xv}%</text>`;
        }
        cats.forEach(([name, d], idx) => {
          const yy = T + 14 + idx * 25;
          s += `<text x="${L - 10}" y="${yy + 3.5}" text-anchor="end" font-size="9.8" font-weight="520" fill="${C.ink}">${name}</text>`;
          s += `<line x1="${xm(d.uniform)}" y1="${yy}" x2="${xm(d.tree)}" y2="${yy}" stroke="${d.gain >= 0 ? C.tree : C.muted}" stroke-width="2.1"/>`;
          s += `<circle cx="${xm(d.uniform)}" cy="${yy}" r="4" fill="${C.bias}" stroke="#fff" stroke-width="1.2"/>`;
          s += `<rect x="${xm(d.tree) - 4}" y="${yy - 4}" width="8" height="8" rx="1.5" fill="${C.tree}" stroke="#fff" stroke-width="1.2"/>`;
          s += `<circle cx="${xm(d.native)}" cy="${yy}" r="3.3" fill="${C.native}"/>`;
          const gx = xm(Math.max(d.uniform, d.tree)) + 8;
          const gStr = d.gain >= 0 ? `+${d.gain.toFixed(1)} pp` : `${d.gain.toFixed(1)} pp`;
          s += `<text x="${gx}" y="${yy + 3.5}" font-size="9" font-weight="560" fill="${d.gain >= 0 ? C.tree : C.muted}">${gStr}</text>`;
        });
        s += `<circle cx="${L}" cy="${H - 6}" r="3.8" fill="${C.bias}"/><text x="${L + 8}" y="${H - 3}" font-size="9" fill="${C.ink}">Uniform + log|G| (B=16)</text>`;
        s += `<rect x="${L + 145}" y="${H - 10}" width="7.6" height="7.6" rx="1.5" fill="${C.tree}"/><text x="${L + 158}" y="${H - 3}" font-size="9" font-weight="560" fill="${C.tree}">Tree + log|G| (Δ vs. Unif+L)</text>`;
        s += `<circle cx="${L + 340}" cy="${H - 6}" r="3.3" fill="${C.native}"/><text x="${L + 348}" y="${H - 3}" font-size="9" fill="${C.muted}">Native (256 tokens)</text>`;
      } else {
        const groups = [
          { b: "B = 16 (16× compression)", vals: [3.4, 6.9, 41.7, 47.3, 85.6] },
          { b: "B = 32 (8× compression)", vals: [44.1, 56.2, 63.2, 71.5, 85.4] },
          { b: "B = 64 (4× compression)", vals: [75.4, 78.0, 79.7, 80.5, 85.5] },
        ];
        const cols = [C.unif, "#9b8c82", C.bias, C.tree, C.native];
        const names = ["Uniform", "Tree (no bias)", "Uniform + log|G|", "Tree + log|G|", "Native (256)"];
        const L = 48, R = 716, T = 26, B = 192;
        for (const yv of [0, 25, 50, 75, 100]) {
          const yy = B - (yv / 100) * (B - T);
          s += `<line x1="${L}" y1="${yy}" x2="${R}" y2="${yy}" stroke="${C.grid}" stroke-dasharray="${yv === 0 ? "" : "2,3"}"/>`;
          s += `<text x="${L - 6}" y="${yy + 3.2}" text-anchor="end" font-size="9" fill="${C.muted}">${yv}%</text>`;
        }
        groups.forEach((g, gi) => {
          const gx = L + 34 + gi * 222;
          g.vals.forEach((v, bi) => {
            const bx = gx + bi * 31;
            const bh = (v / 100) * (B - T);
            s += `<rect x="${bx}" y="${B - bh}" width="25" height="${bh}" rx="2.5" fill="${cols[bi]}"/>`;
            s += `<text x="${bx + 12.5}" y="${B - bh - 4}" text-anchor="middle" font-size="8.4" font-weight="550" fill="${cols[bi]}">${v.toFixed(1)}</text>`;
          });
          s += `<text x="${gx + 75}" y="${B + 16}" text-anchor="middle" font-size="9.6" font-weight="550" fill="${C.ink}">${g.b}</text>`;
        });
        s += `<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.axis}"/>`;
        names.forEach((nm, ni) => {
          const lx = L + 28 + ni * 134;
          s += `<rect x="${lx}" y="${H - 13}" width="8.5" height="8.5" rx="1.5" fill="${cols[ni]}"/><text x="${lx + 13}" y="${H - 5}" font-size="8.8" fill="${C.ink}">${nm}</text>`;
        });
      }
      pSvg.innerHTML = s;
    }

    document.querySelectorAll(".pview-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        pview = btn.dataset.pview;
        setActiveButtons([...document.querySelectorAll(".pview-btn")], btn, "aria-pressed");
        renderPerturbSvg();
      });
    });
    renderPerturbSvg();

    const gSvg = document.getElementById("svg-gripper-trace");
    const lVid = document.getElementById("libero-long-vid");
    if (gSvg && typeof mosaicData !== "undefined") {
      const gt = mosaicData.liberoGripper;
      const W = 360, H = 220, L = 42, R = 346, T = 42, B = 174;
      const finalStep = gt.steps[gt.steps.length - 1];
      const xm = (step) => L + step / finalStep * (R - L);
      const ym = (width) => B - (width - 0.04) / 0.045 * (B - T);
      const points = (widths) => widths.map((width, i) =>
        `${xm(gt.steps[i]).toFixed(2)},${ym(width).toFixed(2)}`).join(" ");
      const ticks = [0.04, 0.05, 0.06, 0.07, 0.08];
      const releases = [
        { step: 167, widths: gt.succ, color: C.bias, label: "167 · corrected" },
        { step: 407, widths: gt.fail, color: C.unif, label: "407 · Uniform" },
      ];
      gSvg.innerHTML = `
        <rect width="${W}" height="${H}" fill="#fff"/>
        <text x="8" y="14" font-size="10" fill="${C.ink}">Gripper opening (m)</text>
        <text x="${R}" y="14" text-anchor="end" font-size="9" fill="${C.muted}">Soup release marked on each trace</text>
        ${ticks.map((v) => `<line x1="${L}" y1="${ym(v)}" x2="${R}" y2="${ym(v)}" stroke="${C.grid}" stroke-dasharray="2,3"/>
          <text x="${L - 5}" y="${ym(v) + 3}" text-anchor="end" font-size="9" fill="${C.muted}">${v.toFixed(2)}</text>`).join("")}
        <polyline id="trace-uncorrected" fill="none" stroke="${C.unif}" stroke-width="1.8" points="${points(gt.fail)}"/>
        <polyline id="trace-corrected" fill="none" stroke="${C.bias}" stroke-width="2" points="${points(gt.succ)}"/>
        ${releases.map((event) => {
          const x = xm(event.step), y = ym(event.widths[gt.steps.indexOf(event.step)]);
          return `<circle cx="${x}" cy="${y}" r="3.5" fill="${event.color}" stroke="#fff"/>
            <line x1="${x}" x2="${x}" y1="31" y2="${y - 4}" stroke="${event.color}" stroke-dasharray="2,3"/>
            <text x="${x}" y="27" text-anchor="middle" font-size="9" fill="${event.color}">${event.label}</text>`;
        }).join("")}
        <line id="long-playhead" x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="${C.tree}" stroke-dasharray="3,2"/>
        <line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.axis}"/>
        ${[0, 100, 200, 300, 400, finalStep].map((st) => `<text x="${xm(st)}" y="${B + 14}" text-anchor="middle" font-size="9" fill="${C.muted}">${st}</text>`).join("")}
        <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" font-size="10" fill="${C.muted}">Simulation step</text>
      `;

      const playhead = document.getElementById("long-playhead");
      if (lVid && playhead) {
        lVid.addEventListener("timeupdate", () => {
          // The paired video displays every second simulation step at 30 fps.
          const stepEst = Math.min(finalStep, 2 * Math.floor(lVid.currentTime * 30));
          const px = xm(stepEst);
          playhead.setAttribute("x1", px.toFixed(1));
          playhead.setAttribute("x2", px.toFixed(1));
        });
      }
      const replayBtn = document.getElementById("replay-long-btn");
      if (replayBtn && lVid) {
        replayBtn.addEventListener("click", () => {
          lVid.currentTime = 0;
          lVid.play().catch(() => {});
        });
      }
    }
  }

  /* ======================== 8. STICKY TOC SCROLL-SPY, COPY & LINKS ======================== */
  function initChrome() {
    const tocLinks = [...document.querySelectorAll("#toc-list a")];
    const secEls = tocLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    function updateActiveToc() {
      if (!secEls.length) return;
      const threshold = window.scrollY + 150;
      let activeIdx = 0;
      for (let i = 0; i < secEls.length; i++) {
        const top = secEls[i].getBoundingClientRect().top + window.scrollY;
        if (top <= threshold) activeIdx = i;
      }
      tocLinks.forEach((a, idx) => a.classList.toggle("is-active", idx === activeIdx));
    }
    window.addEventListener("scroll", updateActiveToc, { passive: true });
    updateActiveToc();

    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.copyTarget);
        if (!target) return;
        const orig = btn.textContent;
        navigator.clipboard.writeText(target.innerText).then(() => {
          btn.textContent = "Copied ✓";
          setTimeout(() => { btn.textContent = orig; }, 1600);
        }).catch(() => {});
      });
    });

    if (typeof publication !== "undefined") {
      document.querySelectorAll("[data-publication]").forEach((link) => {
        const url = publication[link.dataset.publication];
        if (url && /^https:/i.test(url)) link.href = url;
      });
    }
  }

  initHeroShowcase();
  initSectionDilution();
  initSectionLaw();
  initSectionMethod();
  initRobotArena();
  initBenchmarks();
  initRobustnessAndLong();
  initChrome();
})();
