(() => {
  let deferred = false;
  let retryTimer = 0;

  function canReplaceCurrentState() {
    const activeView = document.querySelector('.view.active')?.id;
    const focus = document.activeElement;
    const editingForm = focus?.matches?.('input:not([type="file"]):not([type="hidden"]),textarea,select,[contenteditable="true"]') && !focus.closest('#settingsAccountSignInForm');
    const openDialog = document.querySelector('#entryOverlay.open,#completionOverlay.open,.modal.open,.overlay.open,[role="dialog"].open');
    // An active workout is persisted separately and restored after applying cloud state.
    // It should not block profile and dashboard data from syncing on the home screen.
    return activeView !== 'session' && !editingForm && !openDialog;
  }
  function scheduleDeferredSync() {
    clearTimeout(retryTimer);
    if (!deferred) return;
    retryTimer = setTimeout(() => {
      if (!deferred) return;
      if (!canReplaceCurrentState()) { scheduleDeferredSync(); return; }
      deferred = false;
      if (window.ELORASync?.status?.signedIn) window.ELORASync.syncNow().catch(() => {});
    }, 1200);
  }
  async function applyCloudState(data, suspend) {
    if (!canReplaceCurrentState()) {
      deferred = true;
      scheduleDeferredSync();
      return false;
    }
    const activeView = document.querySelector('.view.active')?.id || 'home';
    const localState = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })();
    const localProfile = localState.profile || {};
    const cloudProfile = data.state?.profile && typeof data.state.profile === 'object' ? data.state.profile : {};
    const profilePending = (() => { try { return Boolean(JSON.parse(localStorage.getItem('elora_sync_meta_v1') || '{}').records?.['state:profile:value']?.pendingSync); } catch { return false; } })();
    const profile = profilePending ? { ...cloudProfile, ...localProfile } : { ...localProfile, ...cloudProfile, name: String(cloudProfile.name || localProfile.name || ''), avatarData: String(cloudProfile.avatarData || localProfile.avatarData || '') };
    const localFire = localState.fireMeta, cloudFire = data.state?.fireMeta;
    const fireMeta = localFire && cloudFire ? { ...cloudFire, ...localFire, startDate: [localFire.startDate, cloudFire.startDate].filter(Boolean).sort()[0] || null, days: { ...(cloudFire.days || {}), ...(localFire.days || {}) }, unlocked: [...new Set([...(cloudFire.unlocked || []), ...(localFire.unlocked || [])])] } : localFire || cloudFire || null;
    data.state = { ...data.state, profile, fireMeta };
    state = { ...emptyState(), ...data.state, settings: { ...emptyState().settings, ...(data.state.settings || {}) } };
    await suspend(() => {
      localStorage.setItem(KEY, JSON.stringify(state));
      (data.storageOps || []).forEach(operation => operation.deleted ? localStorage.removeItem(operation.key) : localStorage.setItem(operation.key, operation.value));
    });
    const savedSession = (() => { try { return JSON.parse(localStorage.getItem('forge_active_session') || 'null'); } catch { return null; } })();
    activeSession = savedSession?.activeSession || null;
    sessionIndex = savedSession?.sessionIndex || 0;
    setIndex = savedSession?.setIndex || 0;
    if (typeof applyTheme === 'function') applyTheme(localStorage.getItem('elora_theme') || 'dark', false);
    window.applyEloraLanguage?.();
    document.documentElement.style.setProperty('--elora-font-scale', String(([15, 16, 18].includes(Number(state.settings.fontSize)) ? Number(state.settings.fontSize) : 15) / 15));
    document.querySelectorAll('[data-font-size]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.fontSize) === Number(state.settings.fontSize))));
    document.querySelectorAll('[data-weight-unit]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.weightUnit === state.settings.weightUnit)));
    const renderers = {
      home: () => renderHome(),
      plans: () => { renderPlans(); renderWorkoutHistory(); if (typeof renderRoutines === 'function') renderRoutines(); },
      exercises: () => renderExercises(),
      progress: () => renderProgress(),
      habits: () => renderWater()
    };
    try { (renderers[activeView] || renderers.home)(); } catch (error) { console.warn('ELORA cloud state refresh skipped:', error); }
    window.dispatchEvent(new CustomEvent('elora-cloud-state-applied'));
    return true;
  }
  window.applyEloraCloudState = applyCloudState;
})();
