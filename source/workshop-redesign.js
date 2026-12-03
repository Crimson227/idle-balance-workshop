(() => {
  /* ========================================================================
     1. HOME WORKSPACE: Left Command Column + Right Recent Projects
        (Moves static bar chart & legacy/tutorial examples out of the home)
     ======================================================================== */
  function rebuildHomeWorkspace() {
    const empty = document.getElementById('cgEmpty');
    const entry = empty?.querySelector('.cg-entry');
    const lead = entry?.querySelector('.cg-entry-lead');
    const index = entry?.querySelector('.cg-entry-index');
    const recent = document.getElementById('cgRecentProjects');
    if (!empty || !entry || !lead || !index || !recent) return;

    // Hide static decorative bar chart
    const figure = index.querySelector('.editorial-preview');
    if (figure) figure.hidden = true;

    // Move secondary/legacy examples into "文件 / 更多" dialog so nothing is lost
    const rulesHome = document.getElementById('cgRulesHome');
    const legacyDetails = Array.from(index.querySelectorAll(':scope > details'));
    const ruleExampleBtn = document.getElementById('cgRuleExample');
    if (rulesHome && !document.getElementById('cgMoreExamples')) {
      const box = document.createElement('details');
      box.id = 'cgMoreExamples';
      box.innerHTML = '<summary>更多内置示例与手算参考</summary><div class="cg-more-examples-body"></div>';
      const body = box.querySelector('.cg-more-examples-body');
      if (ruleExampleBtn) body.append(ruleExampleBtn);
      for (const d of legacyDetails) body.append(d);
      rulesHome.prepend(box);
    }

    // Build clean "快捷入口" inside left column (only 子午线 3.0 & 遗迹守卫)
    const meridianBtn = document.getElementById('cgOpenMeridian');
    const exampleBtn = document.getElementById('cgExample');
    if (!lead.querySelector('.cg-quick-links')) {
      const quick = document.createElement('div');
      quick.className = 'cg-quick-links';
      quick.innerHTML = '<h3>快捷入口</h3>';
      if (meridianBtn) {
        meridianBtn.textContent = '子午线 3.0 战报与远征';
        quick.append(meridianBtn);
      }
      if (exampleBtn) {
        exampleBtn.textContent = '《遗迹守卫》完整示例';
        quick.append(exampleBtn);
      }
      lead.append(quick);
    }

    // Order primary actions cleanly in left column
    const leadActions = lead.querySelector(':scope > .actions');
    const createBtn = document.getElementById('cgCreate');
    const continueBtn = document.getElementById('cgContinueProject');
    if (leadActions && createBtn) {
      leadActions.prepend(createBtn);
    }
    // Right column IS the live project list, so hide duplicate "继续上次项目" button
    if (continueBtn) continueBtn.style.display = 'none';

    // Replace cluttered right column with "我的项目" directly above the fold!
    index.replaceChildren(recent);
    index.classList.add('cg-home-projects-col');
  }

  /* ========================================================================
     2. DATA EDITOR SUB-TABS: 战斗与规则 / 关卡与经济 / 实测核对
     ======================================================================== */
  function setupDataSubtabs() {
    const dataView = document.getElementById('cgData');
    const form = document.getElementById('cgForm');
    if (!dataView || !form || document.getElementById('cgDataSubnav')) return;

    const h2 = dataView.querySelector(':scope > h2');
    const entryMode = document.getElementById('cgEntryMode');
    if (h2 && entryMode && !document.getElementById('cgDataHead')) {
      const head = document.createElement('div');
      head.id = 'cgDataHead';
      head.className = 'cg-page-head cg-data-head';
      h2.before(head);
      head.append(h2, entryMode);
    }

    const subnav = document.createElement('nav');
    subnav.id = 'cgDataSubnav';
    subnav.className = 'cg-subnav';
    subnav.setAttribute('aria-label', '数据分区');
    subnav.innerHTML =
      '<button type="button" data-subtab="combat" aria-pressed="true">战斗与规则</button>' +
      '<button type="button" data-subtab="economy" aria-pressed="false">关卡与经济</button>' +
      '<button type="button" data-subtab="verify" aria-pressed="false">实测核对</button>';

    const headEl = document.getElementById('cgDataHead');
    if (headEl) headEl.after(subnav);
    else if (entryMode) entryMode.after(subnav);
    else form.before(subnav);

    let activeTab = 'combat';

    function classifyPanels() {
      const single = dataView.classList.contains('cg-single-mode');
      const econBtn = subnav.querySelector('[data-subtab="economy"]');
      if (econBtn) econBtn.hidden = single;
      if (single && activeTab === 'economy') activeTab = 'combat';

      for (const btn of subnav.querySelectorAll('button')) {
        btn.setAttribute('aria-pressed', String(btn.dataset.subtab === activeTab));
      }

      const combatPanels = new Set([
        'cgActor-player', 'cgActor-enemy', 'cgMechanisms',
        'cgSingleSettings', 'cgProjectName'
      ]);
      const econPanels = new Set([
        'cgStageRules', 'cgUpgradeRules', 'cgEconomy', 'cgGoals'
      ]);

      // Toggle form children cleanly by sub-tab
      const sample = document.getElementById('cgSample');
      const evidence = document.getElementById('cgRuleEvidence');
      const calibration = document.getElementById('cgCalibration');
      const completion = document.getElementById('cgDataCompletion');
      const nameLabel = document.getElementById('cgName')?.closest('label');
      const lookup = document.getElementById('cgLookup') || form.querySelector('.cg-lookup');

      if (completion) {
        const hasMissing = /还缺\d+项/.test(completion.textContent || '');
        completion.style.display = (single || activeTab === 'verify' || !hasMissing) ? 'none' : '';
      }
      if (sample) sample.style.display = activeTab === 'combat' ? '' : 'none';
      if (evidence) evidence.style.display = activeTab === 'verify' ? '' : 'none';
      if (calibration) {
        calibration.style.display = activeTab === 'verify' ? '' : 'none';
        if (activeTab === 'verify') calibration.open = true;
      }
      if (nameLabel && nameLabel.parentElement === form) {
        nameLabel.style.display = activeTab === 'combat' ? '' : 'none';
      }
      if (lookup) lookup.style.display = activeTab === 'combat' ? '' : 'none';

      // Actors pair
      const actors = form.querySelector('.cg-actors-entry');
      if (actors) actors.style.display = activeTab === 'combat' ? '' : 'none';

      // Direct details inside #cgV2Editor and #cgFieldGroups
      const fieldGroups = document.getElementById('cgFieldGroups');
      const v2 = document.getElementById('cgV2Editor');
      const containers = [fieldGroups, v2].filter(Boolean);
      for (const box of containers) {
        for (const child of box.children) {
          if (child === v2 || child === actors || child === lookup) continue;
          const panel = child.dataset?.panel || child.id || '';
          const isLong = child.classList.contains('cg-longterm-fields') ||
            econPanels.has(panel) ||
            panel.startsWith('cgRule-growth-') ||
            panel === 'cgEconomy';
          const isCombat = combatPanels.has(panel) ||
            panel.startsWith('cgRule-') && !panel.startsWith('cgRule-growth-');
          if (activeTab === 'verify') {
            child.style.display = 'none';
          } else if (activeTab === 'economy') {
            child.style.display = isLong ? '' : 'none';
          } else {
            child.style.display = isLong ? 'none' : (isCombat || !panel ? '' : '');
          }
        }
      }

      const goals = document.getElementById('cgGoals');
      if (goals) goals.style.display = (!single && activeTab === 'economy') ? '' : 'none';

      const projectName = document.getElementById('cgProjectName');
      if (projectName) projectName.style.display = (single && activeTab === 'combat') ? '' : 'none';

      const singleSettings = document.getElementById('cgSingleSettings');
      if (singleSettings) singleSettings.style.display = activeTab === 'combat' ? '' : 'none';

      form.classList.toggle('cg-form-single-col', activeTab !== 'combat');
    }

    subnav.addEventListener('click', e => {
      const btn = e.target.closest('button[data-subtab]');
      if (!btn) return;
      activeTab = btn.dataset.subtab;
      classifyPanels();
    });

    // Auto-switch to the right sub-tab if validation/completion focuses a field in another tab
    function activateForElement(el) {
      if (!el || !dataView.contains(el)) return;
      if (el.closest('#cgCalibration, #cgRuleEvidence')) {
        if (activeTab !== 'verify') { activeTab = 'verify'; classifyPanels(); }
      } else if (el.closest('.cg-longterm-fields, [data-panel="cgStageRules"], [data-panel="cgUpgradeRules"], [data-panel="cgEconomy"], #cgGoals, [id^="cgRule-growth-"]')) {
        if (dataView.classList.contains('cg-single-mode') && typeof setEntryMode === 'function') setEntryMode('full');
        if (activeTab !== 'economy') { activeTab = 'economy'; classifyPanels(); }
      } else if (el.closest('#cgForm')) {
        if (activeTab !== 'combat') { activeTab = 'combat'; classifyPanels(); }
      }
    }
    window.__cgActivateDataTabFor = activateForElement;

    dataView.addEventListener('focusin', e => activateForElement(e.target));

    // Completion bar clicks jump directly to the corresponding sub-tab
    document.getElementById('cgDataCompletion')?.addEventListener('click', e => {
      const btn = e.target.closest('button[data-completion]');
      if (!btn) return;
      const target = btn.dataset.completion || '';
      activeTab = target.startsWith('cg-player') ? 'combat' : 'economy';
      classifyPanels();
    }, true);

    let syncing = false;
    const obs = new MutationObserver(() => {
      if (syncing) return;
      syncing = true;
      try {
        const invalid = form.querySelector('[aria-invalid="true"]');
        if (invalid) activateForElement(invalid);
        classifyPanels();
      } finally {
        syncing = false;
      }
    });
    obs.observe(dataView, { attributes: true, attributeFilter: ['class', 'hidden'] });
    const fg = document.getElementById('cgFieldGroups');
    if (fg) obs.observe(fg, { childList: true });
    classifyPanels();
  }

  /* ========================================================================
     3. SIMULATION LAUNCHPAD (#cgSimulation): Spec Strip + Inline Actions
     ======================================================================== */
  function enhanceSimulationLaunchpad() {
    const sim = document.getElementById('cgSimulation');
    const summary = document.getElementById('cgRunSummary');
    if (!sim || !summary) return;

    const runBtn = document.getElementById('cgRun');
    if (runBtn && runBtn.textContent === '帮我整体检查') {
      runBtn.textContent = '开始整体检查';
    }

    let grid = document.getElementById('cgSimSpecs');
    if (!grid) {
      grid = document.createElement('div');
      grid.id = 'cgSimSpecs';
      grid.className = 'cg-sim-specs';
      summary.after(grid);
    }

    let lastSummary = '';
    function syncSpecs() {
      const text = (summary.textContent || '').trim();
      if (text === lastSummary) return;
      lastSummary = text;
      if (!text) { grid.hidden = true; return; }
      const sentences = text.split(/[。；]/).map(s => s.trim()).filter(Boolean);
      const firstParts = (sentences[0] || '').split('·').map(s => s.trim()).filter(Boolean);
      const items = [];
      if (firstParts[0]) items.push(['关卡规模', firstParts[0]]);
      if (firstParts[1]) items.push(['观察周期', firstParts[1]]);
      if (firstParts[2]) items.push(['试算编号', firstParts[2]]);
      if (sentences[1]) items.push(['回访节奏', sentences[1]]);
      if (sentences[2]) items.push(['体验目标', sentences.slice(2).join('；')]);
      if (!items.length) { grid.hidden = true; return; }
      grid.hidden = false;
      grid.innerHTML = items.map(([k, v]) =>
        `<div class="cg-sim-spec"><span>${k}</span><strong>${v}</strong></div>`
      ).join('');
    }
    syncSpecs();
    new MutationObserver(syncSpecs).observe(summary, { childList: true, characterData: true, subtree: true });

    let head = document.getElementById('cgSimHead');
    if (!head) {
      const h2 = sim.querySelector(':scope > h2');
      const actions = sim.querySelector(':scope > .actions');
      if (h2 && actions) {
        head = document.createElement('div');
        head.id = 'cgSimHead';
        head.className = 'cg-page-head';
        h2.before(head);
        const editBtn = document.getElementById('cgEditData');
        if (editBtn && runBtn) actions.insertBefore(editBtn, runBtn);
        head.append(h2, actions);
      }
    }

    let reordering = false;
    const simObserver = new MutationObserver(() => { if (!reordering) orderSimChildren(); });
    function orderSimChildren() {
      const headEl = document.getElementById('cgSimHead') || sim.querySelector(':scope > h2');
      const progress = document.getElementById('cgProgress');
      const notice = document.getElementById('cgScheduleNotice');
      const anchor = [headEl, notice, summary, grid, progress].filter(el => el && el.parentElement === sim);
      if (anchor.every((el, idx) => sim.children[idx] === el)) return;
      reordering = true;
      simObserver.disconnect();
      try {
        for (let i = anchor.length - 1; i >= 0; i--) sim.prepend(anchor[i]);
      } finally {
        reordering = false;
        simObserver.observe(sim, { childList: true });
      }
    }
    orderSimChildren();
    simObserver.observe(sim, { childList: true });
  }

  /* ========================================================================
     4. RESULTS PAGE (#cgResults): Top KPI Metric Strip + Inline Header CTA
     ======================================================================== */
  function enhanceResultsHeader() {
    const results = document.getElementById('cgResults');
    const title = document.getElementById('cgResultTitle');
    const what = document.getElementById('cgWhat');
    if (!results || !title || !what) return;

    if (!document.getElementById('cgResultBar')) {
      const bar = document.createElement('div');
      bar.id = 'cgResultBar';
      bar.className = 'cg-page-head';
      title.before(bar);
      bar.append(title);
      const btns = document.createElement('div');
      btns.className = 'actions';
      btns.innerHTML =
        '<button type="button" id="cgResEditBtn">修改数据</button>' +
        '<button type="button" id="cgResSearchBtn" class="primary">查找解决方案</button>';
      bar.append(btns);
      btns.querySelector('#cgResEditBtn').onclick = () => document.getElementById('cgDataTab')?.click();
      btns.querySelector('#cgResSearchBtn').onclick = () => document.getElementById('cgPrimary')?.click();
    }

    let kpis = document.getElementById('cgResultKpis');
    if (!kpis) {
      kpis = document.createElement('div');
      kpis.id = 'cgResultKpis';
      kpis.className = 'cg-kpi-strip';
      what.before(kpis);
    }

    let lastWhat = '';
    function syncKpis() {
      const text = (what.textContent || '').trim();
      if (text === lastWhat) return;
      lastWhat = text;
      if (!text) { kpis.hidden = true; results.classList.remove('cg-has-kpis'); return; }

      const doneMatch = text.match(/(\d+关全部完成)/);
      const stopMatch = text.match(/(停在第[^；。]+关)/);
      const timeMatch = text.match(/最慢([^；。]+)/);
      const gapMatch = text.match(/最长未推进时间([^；。]+)/);

      const stageRows = document.querySelectorAll('#cgStageRows tr');
      let totalFail = 0;
      for (const tr of stageRows) {
        const failCell = tr.children[3]?.textContent?.trim();
        const n = Number(failCell);
        if (Number.isFinite(n)) totalFail += n;
      }
      const purchaseRows = document.querySelectorAll('#cgPurchaseRows tr').length;

      const cards = [
        ['推进进度', doneMatch ? doneMatch[1] : (stopMatch ? stopMatch[1] : '已运行'), false],
        ['通关耗时', timeMatch ? timeMatch[1] : '观察期内未通关', false],
        ['最长未推进', gapMatch ? gapMatch[1] : '—', true],
        ['失败 / 购买', `${totalFail} 场失败 · ${purchaseRows} 笔购买`, false]
      ];
      kpis.hidden = false;
      results.classList.add('cg-has-kpis');
      kpis.innerHTML = cards.map(([k, v, accent]) =>
        `<div class="cg-kpi${accent ? ' cg-kpi-accent' : ''}"><span>${k}</span><strong>${v}</strong></div>`
      ).join('');
    }
    syncKpis();
    new MutationObserver(syncKpis).observe(what, { childList: true, characterData: true, subtree: true });
  }

  /* ========================================================================
     5. SOLUTIONS PAGE (#cgSolutions): Collapsible Stability Drawer + Header CTA
     ======================================================================== */
  function enhanceSolutionsPage() {
    const sol = document.getElementById('cgSolutions');
    const stability = document.getElementById('cgStability');
    if (sol && !document.getElementById('cgSolBar')) {
      const h2 = sol.querySelector(':scope > h2');
      if (h2) {
        const bar = document.createElement('div');
        bar.id = 'cgSolBar';
        bar.className = 'cg-page-head';
        h2.before(bar);
        bar.append(h2);
        const btns = document.createElement('div');
        btns.className = 'actions';
        btns.innerHTML =
          '<button type="button" id="cgSolBackBtn">返回结果</button>' +
          '<button type="button" id="cgSolPrimaryBtn" class="primary">查找解决方案</button>';
        bar.append(btns);
        btns.querySelector('#cgSolBackBtn').onclick = () => document.getElementById('cgRunTab')?.click();
        btns.querySelector('#cgSolPrimaryBtn').onclick = () => document.getElementById('cgPrimary')?.click();
      }
    }

    // Wrap heavy optional stability verification into a clean collapsible drawer
    if (stability && !stability.closest('.cg-stability-drawer')) {
      const drawer = document.createElement('details');
      drawer.className = 'cg-stability-drawer';
      drawer.innerHTML = '<summary>扩大随机验证（30 / 100 / 300 次配对）</summary>';
      stability.before(drawer);
      drawer.append(stability);
    }
  }

  /* ========================================================================
     6. CONTEXTUAL BOTTOM DOCK: Hide when idle on results/solutions/sim/home
     ======================================================================== */
  function setupContextualActionBar() {
    const bar = document.getElementById('cgActionBar');
    const primary = document.getElementById('cgPrimary');
    const secondary = document.getElementById('cgSecondary');
    const state = document.getElementById('cgActionState');
    const solPrimary = () => document.getElementById('cgSolPrimaryBtn');
    const resSearch = () => document.getElementById('cgResSearchBtn');
    if (!bar || !primary) return;

    function syncBarVisibility() {
      const pText = (primary.textContent || '').trim();
      const sText = secondary && !secondary.hidden ? (secondary.textContent || '').trim() : '';
      const isBusy = pText.includes('停止');
      const isPreview = pText.includes('应用') || sText.includes('取消预览') || sText.includes('撤销');
      const isDirty = (state?.textContent || '').includes('未保存') || sText.includes('撤回');
      const inData = !document.getElementById('cgData')?.hidden;

      // Show bottom dock ONLY when editing data, running/busy, previewing, or holding unsaved changes
      const dockVisible = inData || isBusy || isPreview || isDirty;
      bar.classList.toggle('cg-dock-hidden', !dockVisible);

      // Sync inline header button labels with real primary state, and hide duplicates when bottom dock is active
      if (solPrimary()) {
        solPrimary().textContent = pText || '查找解决方案';
        solPrimary().disabled = primary.disabled;
        solPrimary().hidden = dockVisible;
      }
      if (resSearch() && !document.getElementById('cgResults')?.hidden) {
        resSearch().textContent = pText || '查找解决方案';
        resSearch().disabled = primary.disabled;
        resSearch().hidden = dockVisible;
      }
    }

    syncBarVisibility();
    const obs = new MutationObserver(syncBarVisibility);
    obs.observe(bar, { childList: true, subtree: true, attributes: true, characterData: true });
    for (const id of ['cgEmpty', 'cgData', 'cgSimulation', 'cgResults', 'cgSolutions']) {
      const el = document.getElementById(id);
      if (el) obs.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    }
  }

  function initArchitecture() {
    const top = document.getElementById('cgTop');
    const rail = document.getElementById('cgRail');
    const nav = rail?.querySelector('.connected-nav') || document.querySelector('#connected .connected-nav');
    const titleBox = top?.querySelector('.cg-top-title');

    if (top && nav && !top.contains(nav)) {
      if (titleBox) titleBox.before(nav);
      else top.append(nav);
    }

    rebuildHomeWorkspace();
    setupDataSubtabs();
    enhanceSimulationLaunchpad();
    enhanceResultsHeader();
    enhanceSolutionsPage();
    setupContextualActionBar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initArchitecture);
  } else {
    initArchitecture();
  }
})();
