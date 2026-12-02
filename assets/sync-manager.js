(() => {
  'use strict';

  const KEY = 'forge_mvp_v1';
  const META_KEY = 'elora_sync_meta_v1';
  const OWNER_KEY = 'elora_sync_owner_v1';
  const ACCOUNT_KEY = 'elora_sync_account_v1';
  const PUBLIC_ID_CACHE_KEY = 'elora_sync_public_id_v1';
  const GUEST_KEY = 'elora_guest_mode_v1';
  const FORCE_MIGRATION_KEY = 'elora_sync_force_migration_v1';
  const FORCE_MIGRATION_REASON_KEY = 'elora_sync_force_migration_reason_v1';
  const originalGet = Storage.prototype.getItem;
  const originalSet = Storage.prototype.setItem;
  const originalRemove = Storage.prototype.removeItem;
  const originalClear = Storage.prototype.clear;
  const initialMainData = originalGet.call(localStorage, KEY);
  let skipFirstNewStateWrite = !initialMainData;
  let suppressTracking = 0;
  let supabaseClient = null;
  let session = null;
  let syncing = false;
  let syncQueued = false;
  let configured = false;
  let lastMessage = '';
  let lastMessageError = false;
  let forcedMigration = false;
  let ownerConsentUser = null;
  let publicIdRequest = null;
  let publicIdLoadedForUser = null;
  let lastAuthUnlocked = false;
  let recoveryMode = false;
  let authModeController = () => {};
  function isGuestMode() { return originalGet.call(localStorage, GUEST_KEY) === '1'; }
  const dictionaryFields = new Set(['prs', 'exerciseGroups', 'exerciseMuscleProfiles', 'exerciseReminders']);
  const arrayTypes = { plans: 'workout_plan', routines: 'weekly_routine', sessions: 'training_history', weights: 'progress', measures: 'progress', cardio: 'habit_progress', waterHistory: 'habit_progress', water: 'habit_progress', fireMeta: 'habit_progress' };

  function json(value, fallback) { try { return JSON.parse(value); } catch { return fallback; } }
  function readMeta() {
    const meta = json(originalGet.call(localStorage, META_KEY), {}) || {};
    if (!meta.records || typeof meta.records !== 'object' || Array.isArray(meta.records)) meta.records = {};
    if (!Array.isArray(meta.migratedUsers)) meta.migratedUsers = [];
    return meta;
  }
  function writeMeta(meta) { originalSet.call(localStorage, META_KEY, JSON.stringify(meta)); window.dispatchEvent(new Event('elora-sync-status')); }
  function clearLegacyMigrationTombstones() {
    const meta = readMeta();
    let changed = false;
    for (const [key, entry] of Object.entries(meta.records)) {
      if (entry?.deletedAt) { delete meta.records[key]; changed = true; }
    }
    if (changed) writeMeta(meta);
  }
  function isTrackedKey(key) {
    if (!key || key === META_KEY || key === GUEST_KEY || key.startsWith('elora_sync_') || key.startsWith('sb-') || key.startsWith('elora_update_notice_v')) return false;
    return key === KEY || key === 'forge_active_session' || key === 'elora_theme' || key.startsWith('forge_') || key.startsWith('elora_');
  }
  const hadInitialTrackedData = Object.keys(localStorage).some(key => isTrackedKey(key));
  const now = () => new Date().toISOString();
  const encode = value => encodeURIComponent(String(value));
  function recordType(field) { return arrayTypes[field] || (dictionaryFields.has(field) ? 'app_state' : 'app_state'); }
  function stableIdentity(value, index) {
    if (!value || typeof value !== 'object') return String(value);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const key of ['id', 'recordId', 'uuid', 'createdAt', 'timestamp', 'date', 'name']) {
        if (value[key] !== undefined && value[key] !== null && String(value[key]).trim()) return String(value[key]);
      }
    }
    return `index-${index}`;
  }
  function snapshotState(state) {
    const docs = new Map();
    if (!state || typeof state !== 'object') return docs;
    for (const [field, value] of Object.entries(state)) {
      if (field === 'settings') continue;
      if (Array.isArray(value)) {
        const identities = [];
        value.forEach((item, index) => {
          const identity = stableIdentity(item, index);
          const key = `state:${field}:item:${encode(identity)}`;
          identities.push(identity);
          docs.set(key, { record_key: key, record_type: recordType(field), payload: { kind: 'item', field, identity, value: item } });
        });
        const key = `state:${field}:manifest`;
        docs.set(key, { record_key: key, record_type: recordType(field), payload: { kind: 'manifest', field, order: identities } });
      } else if (dictionaryFields.has(field) && value && typeof value === 'object') {
        const identities = Object.keys(value);
        identities.forEach(identity => {
          const key = `state:${field}:item:${encode(identity)}`;
          docs.set(key, { record_key: key, record_type: 'app_state', payload: { kind: 'map-item', field, identity, value: value[identity] } });
        });
        const key = `state:${field}:manifest`;
        docs.set(key, { record_key: key, record_type: 'app_state', payload: { kind: 'manifest', field, order: identities } });
      } else {
        const key = `state:${field}:value`;
        docs.set(key, { record_key: key, record_type: recordType(field), payload: { kind: 'value', field, value } });
      }
    }
    return docs;
  }
  function localDocuments() {
    const docs = snapshotState(json(originalGet.call(localStorage, KEY), null));
    for (const key of Object.keys(localStorage)) {
      if (!isTrackedKey(key) || key === KEY || key === 'elora_theme') continue;
      const recordKey = `storage:${encode(key)}`;
      docs.set(recordKey, { record_key: recordKey, record_type: key === 'forge_active_session' ? 'training_history' : 'app_state', payload: { kind: 'storage', key, value: originalGet.call(localStorage, key) } });
    }
    return docs;
  }
  function preferences() {
    const state = json(originalGet.call(localStorage, KEY), {});
    return {
      language: state?.settings?.language === 'en' ? 'en' : 'pt-BR',
      weight_unit: state?.settings?.weightUnit === 'lb' ? 'lb' : 'kg',
      font_size: [15, 16, 18].includes(Number(state?.settings?.fontSize)) ? Number(state.settings.fontSize) : 15,
      theme: originalGet.call(localStorage, 'elora_theme') === 'light' ? 'light' : 'dark'
    };
  }
  function safeCloudValue(value) {
    if (Array.isArray(value)) return value.map(safeCloudValue);
    if (!value || typeof value !== 'object') return value;
    const clean = {};
    for (const [key, item] of Object.entries(value)) if (key !== 'photoKey' && key !== 'photoKeys') clean[key] = safeCloudValue(item);
    return clean;
  }
  function mergeItemValues(winner, other, localValue) {
    if (Array.isArray(winner)) return winner.map((item, index) => mergeItemValues(item, other?.[index], localValue?.[index]));
    if (!winner || typeof winner !== 'object') return winner;
    const result = { ...(other && typeof other === 'object' ? other : {}), ...winner };
    for (const key of Object.keys(result)) if (result[key] && typeof result[key] === 'object' && other?.[key] && typeof other[key] === 'object') result[key] = mergeItemValues(winner[key] ?? other[key], other[key], localValue?.[key]);
    if (localValue && typeof localValue === 'object') {
      if (localValue.photoKey) result.photoKey = localValue.photoKey;
      if (Array.isArray(localValue.photoKeys)) result.photoKeys = localValue.photoKeys;
      for (const key of Object.keys(result)) if (result[key] && typeof result[key] === 'object' && localValue[key] && typeof localValue[key] === 'object') result[key] = mergeItemValues(result[key], other?.[key], localValue[key]);
    }
    return result;
  }
  function stableValue(value) {
    if (Array.isArray(value)) return value.map(stableValue);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, stableValue(value[key])]));
  }
  function valuesEqual(a, b) { return JSON.stringify(stableValue(a)) === JSON.stringify(stableValue(b)); }
  function trackChangedState(oldRaw, newRaw) {
    const oldState = json(oldRaw, null), newState = json(newRaw, null);
    if (!oldState && skipFirstNewStateWrite) { skipFirstNewStateWrite = false; return; }
    const before = snapshotState(oldState), after = snapshotState(newState);
    const meta = readMeta();
    const timestamp = now();
    for (const key of new Set([...before.keys(), ...after.keys()])) {
      if (valuesEqual(before.get(key)?.payload, after.get(key)?.payload)) continue;
      meta.records[key] = { pendingSync: true, updatedAt: timestamp, deletedAt: after.has(key) ? null : timestamp };
    }
    if (!valuesEqual(oldState?.settings, newState?.settings)) meta.records.preferences = { pendingSync: true, updatedAt: timestamp, deletedAt: null };
    writeMeta(meta);
  }
  function trackStorageChange(key, previous, next, removed = false) {
    const meta = readMeta();
    const timestamp = now();
    const recordKey = key === 'elora_theme' ? 'preferences' : `storage:${encode(key)}`;
    if (key === 'elora_theme') {
      meta.records.preferences = { pendingSync: true, updatedAt: timestamp, deletedAt: null };
    } else {
      const oldDoc = previous === null ? null : { kind: 'storage', key, value: previous };
      const newDoc = removed ? null : { kind: 'storage', key, value: next };
      if (valuesEqual(oldDoc, newDoc)) return;
      meta.records[recordKey] = { pendingSync: true, updatedAt: timestamp, deletedAt: removed ? timestamp : null };
    }
    writeMeta(meta);
  }

  Storage.prototype.setItem = function (key, value) {
    const stringKey = String(key), next = String(value);
    const previous = originalGet.call(this, stringKey);
    originalSet.call(this, stringKey, next);
    if (this === localStorage && !suppressTracking && isTrackedKey(stringKey)) {
      if (stringKey === KEY) trackChangedState(previous, next);
      else trackStorageChange(stringKey, previous, next, false);
    }
  };
  Storage.prototype.removeItem = function (key) {
    const stringKey = String(key), previous = originalGet.call(this, stringKey);
    originalRemove.call(this, stringKey);
    if (this === localStorage && previous !== null && !suppressTracking && isTrackedKey(stringKey)) trackStorageChange(stringKey, previous, null, true);
  };
  Storage.prototype.clear = function () {
    const previous = this === localStorage && !suppressTracking ? Object.keys(localStorage).filter(isTrackedKey).map(key => [key, originalGet.call(this, key)]) : [];
    originalClear.call(this);
    if (previous.length) previous.forEach(([key, value]) => trackStorageChange(key, value, null, true));
  };

  function t(pt, en) { return document.documentElement.lang === 'en' ? en : pt; }
  function accountShadow() {
    const value = json(originalGet.call(localStorage, ACCOUNT_KEY), {});
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  }
  function pendingCount() { return Object.values(readMeta().records || {}).filter(entry => entry?.pendingSync).length; }
  function setFeedback(message, isError = false) {
    lastMessage = message || '';
    lastMessageError = Boolean(isError);
    for (const id of ['settingsAccountFeedback', 'authFeedback']) {
      const node = document.getElementById(id);
      if (node) { node.textContent = lastMessage; node.dataset.error = String(isError); }
    }
    window.dispatchEvent(new CustomEvent('elora-sync-feedback', { detail: { message: lastMessage, isError: lastMessageError } }));
  }
  function setStatus(text, stateName) {
    const node = document.getElementById('settingsAccountStatus');
    if (node) { node.textContent = text; node.dataset.state = stateName || 'local'; }
  }
  function renderAccountUI() {
    const email = document.getElementById('settingsAccountEmail');
    const shadow = accountShadow();
    const rememberedDevice = !shadow.signedOut && Boolean(shadow.userId || originalGet.call(localStorage, OWNER_KEY));
    const rememberedOffline = rememberedDevice && !navigator.onLine;
    const guestMode = isGuestMode();
    // A remembered account is not an active Supabase session. Keep local data available
    // offline, but require sign-in on this device before claiming cloud access online.
    const signedIn = Boolean(!recoveryMode && (session?.user || guestMode || rememberedOffline));
    const authGate = document.getElementById('authGate');
    const appRoot = document.getElementById('appRoot');
    if (appRoot) appRoot.inert = !signedIn;
    const restoreAppFocus = Boolean(signedIn && authGate && !authGate.hidden && authGate.contains(document.activeElement));
    if (restoreAppFocus) document.activeElement.blur?.();
    if (authGate) {
      authGate.hidden = signedIn;
      authGate.style.display = signedIn ? 'none' : '';
      authGate.setAttribute('aria-hidden', String(signedIn));
    }
    if (restoreAppFocus) requestAnimationFrame(() => document.getElementById('profileMenuButton')?.focus({ preventScroll: true }));
    if (signedIn && !lastAuthUnlocked) window.dispatchEvent(new Event('elora-auth-ready'));
    lastAuthUnlocked = signedIn;
    document.body.classList.toggle('auth-required', !signedIn);
    const status = guestMode ? t('Convidado · só neste dispositivo', 'Guest · this device only')
      : recoveryMode ? t('Redefina sua senha', 'Reset your password')
      : signedIn && !navigator.onLine ? t('Modo offline', 'Offline mode')
      : signedIn && pendingCount() ? t('Pendente de envio', 'Waiting to sync')
      : session?.user ? t('Sincronizado', 'Synced')
      : rememberedDevice && navigator.onLine ? t('Entre novamente para sincronizar', 'Sign in again to sync')
      : rememberedOffline ? t('Modo offline', 'Offline mode')
      : rememberedDevice ? t('Conta salva neste dispositivo', 'Account saved on this device')
      : t('Conta desconectada', 'Account disconnected');
    const visualStatus = !session?.user ? (rememberedOffline ? 'offline' : pendingCount() ? 'pending' : 'local') : !navigator.onLine ? 'offline' : pendingCount() ? 'pending' : 'synced';
    setStatus(status, visualStatus);
    if (email) email.textContent = session?.user ? session.user.email || t('Conta conectada', 'Account connected') : rememberedDevice ? shadow.email || t('Conta salva neste dispositivo', 'Account saved on this device') : '';
    document.getElementById('settingsAccountSignedIn')?.toggleAttribute('hidden', !signedIn);
    document.getElementById('settingsAccountSignInForm')?.toggleAttribute('hidden', signedIn);
    const google = document.getElementById('settingsAccountGoogle');
    const submit = document.getElementById('settingsAccountSignIn');
    const create = document.getElementById('settingsAccountCreate');
    const sync = document.getElementById('settingsAccountSync');
    const signOut = document.getElementById('settingsAccountSignOut');
    const authSubmit = document.getElementById('authSubmit');
    [google, submit, create].forEach(button => { if (button) button.disabled = !configured || !navigator.onLine || signedIn; });
    if (authSubmit) authSubmit.disabled = !configured || !navigator.onLine || (signedIn && !recoveryMode);
    const forgotSubmit = document.getElementById('authForgotSubmit');
    if (forgotSubmit) forgotSubmit.disabled = !configured || !navigator.onLine;
    const recoverySubmit = document.getElementById('authRecoverySubmit');
    if (recoverySubmit) recoverySubmit.disabled = !configured || !navigator.onLine || !recoveryMode;
    const guestButton = document.getElementById('authGuestButton');
    if (guestButton) guestButton.disabled = signedIn;
    if (sync) { sync.hidden = guestMode; sync.disabled = !session?.user || !navigator.onLine || syncing;}
    if (signOut) signOut.disabled = !signedIn || syncing;
    const setup = document.getElementById('settingsAccountSetupHint');
    if (setup) setup.hidden = configured;
    const gateNote = document.getElementById('authGateNote');
    if (gateNote && !signedIn && !navigator.onLine) gateNote.textContent = t('Sem internet? Entre como convidado para usar o ELORA só neste dispositivo. Para sincronizar uma conta, conecte-se.', 'No internet? Continue as a guest and use ELORA on this device only. Connect to sync an account.');
    const onlineHint = document.getElementById('settingsAccountOfflineHint');
    if (onlineHint) onlineHint.hidden = navigator.onLine;
    const cloudErase = document.getElementById('eraseCloudAlsoRow');
    if (cloudErase) cloudErase.hidden = !signedIn || guestMode;
    const eraseCloud = document.getElementById('eraseCloudAlso');
    if (!signedIn && eraseCloud) eraseCloud.checked = false;
    if (eraseCloud) eraseCloud.disabled = !session?.user || !navigator.onLine;
    setFeedback(lastMessage, lastMessageError);
  }
  function notify() {
    renderAccountUI();
    window.dispatchEvent(new Event('elora-account-state-change'));
  }

  function knownAccountUserId() {
    if (isGuestMode()) return null;
    if (session?.user?.id) return session.user.id;
    const shadow = accountShadow();
    return !shadow.signedOut && shadow.userId ? shadow.userId : null;
  }

  async function getPublicId({ refresh = false } = {}) {
    const userId = knownAccountUserId();
    if (!userId) return '';
    const cacheKey = `${PUBLIC_ID_CACHE_KEY}:${userId}`;
    const cached = originalGet.call(localStorage, cacheKey) || '';
    if (cached && !refresh && (publicIdLoadedForUser === userId || !navigator.onLine || !session?.user)) return cached;
    if (!navigator.onLine || !session?.user) return cached;
    if (publicIdRequest?.userId === userId) return publicIdRequest.promise;

    const request = (async () => {
      try {
        const client = await getClient();
        const { data, error } = await client
          .from('elora_public_profiles')
          .select('public_id')
          .eq('user_id', userId)
          .maybeSingle();
        if (error) throw error;
        const publicId = String(data?.public_id || '');
        publicIdLoadedForUser = userId;
        if (publicId) {
          originalSet.call(localStorage, cacheKey, publicId);
          window.dispatchEvent(new CustomEvent('elora-public-id', { detail: { userId, publicId } }));
        }
        return publicId || cached;
      } catch (error) {
        if (cached) return cached;
        throw error;
      }
    })();
    publicIdRequest = { userId, promise: request };
    try {
      return await request;
    } finally {
      if (publicIdRequest?.promise === request) publicIdRequest = null;
    }
  }

  async function getClient() {
    if (supabaseClient) return supabaseClient;
    const api = await import('./supabase-client.js');
    configured = api.isConfigured();
    if (!configured) { renderAccountUI(); const error = new Error('Configure o Supabase primeiro.'); error.code = 'SUPABASE_NOT_CONFIGURED'; throw error; }
    supabaseClient = await api.getSupabaseClient();
    supabaseClient.auth.onAuthStateChange((event, nextSession) => {
      session = nextSession;
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') publicIdLoadedForUser = null;
      if (event === 'PASSWORD_RECOVERY') { recoveryMode = true; authModeController('recovery'); }
      else if (event === 'SIGNED_OUT') { recoveryMode = false; }
      notify();
    });
    return supabaseClient;
  }
  function markMigration(userId, force = false) {
    const meta = readMeta();
    const docs = localDocuments();
    const forceAll = force || forcedMigration;
    if (initialMainData || hadInitialTrackedData || forceAll) {
      const timestamp = now();
      for (const [key, doc] of docs) {
        const payload = doc.payload || {};
        const field = payload.field;
        const meaningful = key === 'state:profile:value' ? Boolean(payload.value?.name || payload.value?.avatarData) : forceAll || key.startsWith('storage:')
          || (payload.kind === 'manifest' && payload.order?.length > 0)
          || payload.kind === 'item' || payload.kind === 'map-item'
          || (payload.kind === 'value' && (field === 'water' ? Number(payload.value?.ml) > 0 || Number(payload.value?.goal) !== 2500 : field === 'fireMeta' ? Boolean(payload.value) : field === 'profile' ? Boolean(payload.value?.name || payload.value?.avatarData) : payload.value !== null && payload.value !== false && payload.value !== 0 && payload.value !== ''));
        if (meaningful && (!meta.records[key] || forceAll)) meta.records[key] = { pendingSync: true, updatedAt: timestamp, deletedAt: null };
        else if (forceAll && key === 'state:profile:value') meta.records[key] = { pendingSync: false, updatedAt: '1970-01-01T00:00:00.000Z', deletedAt: null };
      }
      const prefs = preferences();
      const prefsChanged = forceAll || prefs.language !== 'pt-BR' || prefs.weight_unit !== 'kg' || prefs.font_size !== 15 || originalGet.call(localStorage, 'elora_theme') !== null;
      if (prefsChanged && (!meta.records.preferences || forceAll)) meta.records.preferences = { pendingSync: true, updatedAt: timestamp, deletedAt: null };
    }
    meta.migratedUsers = [...new Set([...(meta.migratedUsers || []), userId])];
    writeMeta(meta);
    forcedMigration = false;
  }
  function cloudRow(doc, metaEntry) {
    const timestamp = metaEntry?.updatedAt || '1970-01-01T00:00:00.000Z';
    return {
      record_type: doc.record_type,
      record_key: doc.record_key,
      payload: safeCloudValue(doc.payload),
      client_updated_at: timestamp,
      deleted_at: metaEntry?.deletedAt || null
    };
  }
  function localCandidates() {
    const docs = localDocuments();
    const metadata = readMeta().records || {};
    const candidates = new Map();
    for (const [key, doc] of docs) candidates.set(key, cloudRow(doc, metadata[key]));
    for (const [key, entry] of Object.entries(metadata)) if (entry?.deletedAt && !docs.has(key)) candidates.set(key, { record_type: key === 'preferences' ? 'preferences' : key.startsWith('state:') ? recordType(key.split(':')[1]) : 'app_state', record_key: key, payload: {}, client_updated_at: entry.updatedAt || entry.deletedAt, deleted_at: entry.deletedAt });
    const preferenceMeta = metadata.preferences;
    candidates.set('preferences', { record_type: 'preferences', record_key: 'preferences', payload: preferences(), client_updated_at: preferenceMeta?.updatedAt || (initialMainData ? new Date(0).toISOString() : '1970-01-01T00:00:00.000Z'), deleted_at: null });
    return candidates;
  }
  function timeValue(row) { const value = Date.parse(row?.client_updated_at || ''); return Number.isFinite(value) ? value : 0; }
  function mergeManifest(a, b) {
    if (a?.payload?.kind !== 'manifest' || b?.payload?.kind !== 'manifest') return null;
    const newest = timeValue(a) >= timeValue(b) ? a : b;
    const older = newest === a ? b : a;
    const order = [...(newest.payload.order || [])];
    for (const item of older.payload.order || []) if (!order.includes(item)) order.push(item);
    return { ...newest, payload: { ...newest.payload, order } };
  }
  function mergeItemPayload(winner, other, localRow) {
    if (winner.deleted_at || other.deleted_at || !['item', 'map-item'].includes(winner.payload?.kind)) return winner;
    const mergedValue = mergeItemValues(winner.payload.value, other.payload?.value, localRow?.payload?.value);
    return { ...winner, payload: { ...winner.payload, value: mergedValue } };
  }
  function mergeFireMetaRows(winner, other) {
    if (winner.deleted_at || other.deleted_at || winner.payload?.kind !== 'value' || other.payload?.kind !== 'value' || winner.payload?.field !== 'fireMeta' || other.payload?.field !== 'fireMeta') return winner;
    const localMeta = winner.payload.value || {}, remoteMeta = other.payload.value || {};
    const days = { ...(remoteMeta.days || {}), ...(localMeta.days || {}) };
    const unlocked = [...new Set([...(remoteMeta.unlocked || []), ...(localMeta.unlocked || [])])];
    const dates = [localMeta.startDate, remoteMeta.startDate].filter(Boolean).sort();
    const value = { ...remoteMeta, ...localMeta, startDate: dates[0] || null, days, unlocked };
    if (valuesEqual(value, winner.payload.value)) return winner;
    return { ...winner, client_updated_at: new Date(Math.max(timeValue(winner), timeValue(other)) + 1).toISOString(), payload: { ...winner.payload, value } };
  }
  function mergeRows(local, remote) {
    const result = new Map();
    for (const key of new Set([...local.keys(), ...remote.keys()])) {
      const a = local.get(key), b = remote.get(key);
      if (!a) { result.set(key, b); continue; }
      if (!b) { result.set(key, a); continue; }
      let winner = timeValue(a) > timeValue(b) ? a : b;
      let other = winner === a ? b : a;
      if (key.endsWith(':manifest')) winner = mergeManifest(a, b) || winner;
      if (['item', 'map-item'].includes(winner.payload?.kind)) winner = mergeItemPayload(winner, other, ['item', 'map-item'].includes(a.payload?.kind) ? a : b);
      if (key === 'state:fireMeta:value') winner = mergeFireMetaRows(winner, other);
      result.set(key, winner);
    }
    return result;
  }
  async function pullCloud(client) {
    const [records, prefs] = await Promise.all([
      client.from('elora_sync_records').select('record_type,record_key,payload,client_updated_at,deleted_at'),
      client.from('elora_user_preferences').select('language,weight_unit,font_size,theme,client_updated_at,deleted_at').maybeSingle()
    ]);
    if (records.error) throw records.error;
    if (prefs.error) throw prefs.error;
    const rows = new Map((records.data || []).map(row => [row.record_key, row]));
    if (prefs.data) rows.set('preferences', { record_type: 'preferences', record_key: 'preferences', payload: { language: prefs.data.language, weight_unit: prefs.data.weight_unit, font_size: prefs.data.font_size, theme: prefs.data.theme }, client_updated_at: prefs.data.client_updated_at, deleted_at: prefs.data.deleted_at });
    return rows;
  }
  async function pushCloud(client, rows) {
    const all = [...rows.values()].map(row => ({ ...row, payload: safeCloudValue(row.payload) }));
    const prefs = all.find(row => row.record_key === 'preferences' && !row.deleted_at);
    const records = all.filter(row => row.record_key !== 'preferences');
    for (let index = 0; index < records.length; index += 400) {
      const { error } = await client.rpc('elora_merge_sync_records', { p_records: records.slice(index, index + 400) });
      if (error) throw error;
    }
    if (prefs) {
      const { error } = await client.rpc('elora_upsert_preferences', {
        p_language: prefs.payload.language,
        p_weight_unit: prefs.payload.weight_unit,
        p_font_size: prefs.payload.font_size,
        p_theme: prefs.payload.theme,
        p_client_updated_at: prefs.client_updated_at
      });
      if (error) throw error;
    }
  }
  function materialize(rows) {
    const state = json(originalGet.call(localStorage, KEY), {}) || {};
    const manifests = new Map(), items = new Map();
    let prefs = null;
    for (const row of rows.values()) {
      if (row.deleted_at) continue;
      const payload = row.payload || {};
      if (row.record_key === 'preferences') { prefs = { ...payload }; continue; }
      if (payload.kind === 'manifest') manifests.set(payload.field, payload.order || []);
      else if (payload.kind === 'item' || payload.kind === 'map-item') {
        if (!items.has(payload.field)) items.set(payload.field, new Map());
        items.get(payload.field).set(String(payload.identity), payload.value);
      } else if (payload.kind === 'value') state[payload.field] = payload.value;
    }
    for (const [field, order] of manifests) {
      const stored = items.get(field) || new Map();
      const liveOrder = order.filter(identity => stored.has(String(identity)));
      for (const identity of stored.keys()) if (!liveOrder.includes(identity)) liveOrder.push(identity);
      if (dictionaryFields.has(field)) state[field] = Object.fromEntries(liveOrder.map(identity => [identity, stored.get(identity)]));
      else state[field] = liveOrder.map(identity => stored.get(identity));
    }
    if (prefs && !rows.get('preferences')?.deleted_at) {
      state.settings = { ...(state.settings || {}), language: prefs.language === 'en' ? 'en' : 'pt-BR', weightUnit: prefs.weight_unit === 'lb' ? 'lb' : 'kg', fontSize: [15, 16, 18].includes(Number(prefs.font_size)) ? Number(prefs.font_size) : 15 };
      originalSet.call(localStorage, 'elora_theme', prefs.theme === 'light' ? 'light' : 'dark');
    }
    const storageOps = [];
    for (const row of rows.values()) {
      if (!row.record_key.startsWith('storage:')) continue;
      const key = decodeURIComponent(row.record_key.slice('storage:'.length));
      if (row.deleted_at || row.payload?.kind !== 'storage') storageOps.push({ key, deleted: true });
      else storageOps.push({ key, value: row.payload.value, deleted: false });
    }
    return { state, storageOps, prefs };
  }
  function setCleanMetadata(rows, confirmedRows = rows) {
    const meta = readMeta();
    const docs = localDocuments();
    for (const [key, row] of rows) {
      const confirmed = confirmedRows.get(key);
      const current = meta.records[key] || {};
      const doc = docs.get(key);
      const localStillPending = Boolean(current.pendingSync && confirmed && (
        key === 'preferences' ? !valuesEqual(preferences(), confirmed.payload) || (current.updatedAt && timeValue({ client_updated_at: current.updatedAt }) > timeValue(confirmed))
          : doc ? !valuesEqual(safeCloudValue(doc.payload), confirmed.payload) || (current.updatedAt && timeValue({ client_updated_at: current.updatedAt }) > timeValue(confirmed))
            : current.deletedAt && timeValue({ client_updated_at: current.deletedAt }) > timeValue(confirmed)
      ));
      const confirmedSameRow = confirmed && valuesEqual(row.payload, confirmed.payload) && Boolean(row.deleted_at) === Boolean(confirmed.deleted_at);
      if (localStillPending || !confirmedSameRow) {
        meta.records[key] = { ...current, pendingSync: true, updatedAt: current.updatedAt || now(), deletedAt: current.deletedAt || null };
      } else {
        meta.records[key] = { pendingSync: false, updatedAt: confirmed.client_updated_at || now(), deletedAt: confirmed.deleted_at || null };
      }
    }
    writeMeta(meta);
  }
  async function syncNow() {
    if (isGuestMode()) { notify(); return false; }
    if (syncing) { syncQueued = true; setFeedback(t('Uma sincronização está em andamento. Seu perfil ficou salvo e será enviado em seguida.', 'A sync is already running. Your profile is saved and will be sent next.')); return false; }
    if (!navigator.onLine) { setStatus(t('Modo offline', 'Offline mode'), 'offline'); notify(); return false; }
    if (!session?.user) { notify(); return false; }
    const currentOwner = originalGet.call(localStorage, OWNER_KEY);
    if (currentOwner && currentOwner !== session.user.id && ownerConsentUser !== session.user.id) {
      await acceptSession(session);
      return false;
    }
    syncing = true; notify(); setFeedback(t('Sincronizando seus dados…', 'Syncing your data…'));
    try {
      const client = await getClient();
      const migrationRequested = originalGet.call(localStorage, FORCE_MIGRATION_KEY) === '1';
      const migrationReason = originalGet.call(localStorage, FORCE_MIGRATION_REASON_KEY);
      if (migrationRequested && migrationReason === 'account-link') {
        forcedMigration = true;
      } else if (migrationRequested) {
        originalRemove.call(localStorage, FORCE_MIGRATION_KEY);
        originalRemove.call(localStorage, FORCE_MIGRATION_REASON_KEY);
        clearLegacyMigrationTombstones();
      }
      markMigration(session.user.id);
      if (originalGet.call(localStorage, FORCE_MIGRATION_KEY) === '1') {
        originalRemove.call(localStorage, FORCE_MIGRATION_KEY);
        originalRemove.call(localStorage, FORCE_MIGRATION_REASON_KEY);
      }      const remote = await pullCloud(client);
      const profileKey = 'state:profile:value';
      const localState = json(originalGet.call(localStorage, KEY), {}) || {};
      const localProfile = localState.profile || {};
      const remoteProfile = remote.get(profileKey)?.payload?.value || {};
      const localHasProfile = Boolean(String(localProfile.name || '').trim() || String(localProfile.avatarData || '').trim());
      const remoteHasProfile = Boolean(String(remoteProfile.name || '').trim() || String(remoteProfile.avatarData || '').trim());
      const localProfileTime = Date.parse(localState.profile?.updatedAt || '');
      const remoteProfileTime = Date.parse(remoteProfile.updatedAt || '');
      const localProfileWins = localHasProfile && (!remoteHasProfile || (Number.isFinite(localProfileTime) && (!Number.isFinite(remoteProfileTime) || localProfileTime >= remoteProfileTime)));
      if (!valuesEqual(localProfile, remoteProfile) && localProfileWins) {
        const updatedAt = new Date(Math.max(Date.now(), Number.isFinite(localProfileTime) ? localProfileTime + 1 : 0, timeValue(remote.get(profileKey)) + 1)).toISOString();
        const meta = readMeta();
        meta.records[profileKey] = { pendingSync: true, updatedAt, deletedAt: null };
        writeMeta(meta);
      } else if (remoteHasProfile && !localProfileWins) {
        const meta = readMeta();
        if (meta.records[profileKey]?.pendingSync) {
          meta.records[profileKey] = { pendingSync: false, updatedAt: remote.get(profileKey)?.client_updated_at || now(), deletedAt: remote.get(profileKey)?.deleted_at || null };
          writeMeta(meta);
        }
      }
      const localName = String(localProfile.name || '').trim();
      const cloudName = String(remoteProfile.name || '').trim();
      const authName = String(session.user.user_metadata?.display_name || '').trim().slice(0, 36);
      if (!localName && !cloudName && authName) {
        localState.profile = { ...(localState.profile || {}), name: authName };
        originalSet.call(localStorage, KEY, JSON.stringify(localState));
      }
      const merged = mergeRows(localCandidates(), remote);
      await pushCloud(client, merged);
      let finalRemote = await pullCloud(client);
      let profileCandidate = null;
      const profileMeta = readMeta().records[profileKey];
      if (profileMeta?.pendingSync) {
        profileCandidate = localCandidates().get(profileKey);
        if (profileCandidate) {
          const updatedAt = new Date(Math.max(Date.now(), timeValue(finalRemote.get(profileKey)) + 1)).toISOString();
          profileCandidate.client_updated_at = updatedAt;
          const currentMeta = readMeta();
          currentMeta.records[profileKey] = { ...profileMeta, pendingSync: true, updatedAt, deletedAt: null };
          writeMeta(currentMeta);
          await pushCloud(client, new Map([[profileKey, profileCandidate]]));
          finalRemote = await pullCloud(client);
        }
      }
      if (profileCandidate && !valuesEqual(finalRemote.get(profileKey)?.payload?.value, profileCandidate.payload?.value)) {
        const meta = readMeta();
        meta.records[profileKey] = { ...(meta.records[profileKey] || {}), pendingSync: true, updatedAt: profileCandidate.client_updated_at, deletedAt: null };
        writeMeta(meta);
        throw new Error(t('A nuvem não confirmou o nome e a foto do perfil. Seus dados continuam salvos neste dispositivo e serão tentados novamente.', 'The cloud did not confirm your profile name and photo. They are still saved on this device and will be retried.'));
      }
      const finalRows = mergeRows(localCandidates(), finalRemote);
      const materialized = materialize(finalRows);
      const bridge = window.applyEloraCloudState;
      let applied;
      if (typeof bridge === 'function') applied = await bridge(materialized, suspendLocalTracking);
      else {
        suspendLocalTracking(() => {
          originalSet.call(localStorage, KEY, JSON.stringify(materialized.state));
          materialized.storageOps.forEach(op => op.deleted ? originalRemove.call(localStorage, op.key) : originalSet.call(localStorage, op.key, op.value));
        });
        applied = true;
      }
      if (applied === false) {
        originalSet.call(localStorage, OWNER_KEY, session.user.id);
        originalRemove.call(localStorage, GUEST_KEY);
        recoveryMode = false;
        originalSet.call(localStorage, ACCOUNT_KEY, JSON.stringify({ userId: session.user.id, email: session.user.email || '', seenAt: now() }));
        ownerConsentUser = null;
        setFeedback(t('Dados enviados. A atualização local será concluída quando você terminar de editar.', 'Data sent. Local updates will finish when you are done editing.'));
        return false;
      }
      setCleanMetadata(finalRows, finalRemote);
      originalSet.call(localStorage, OWNER_KEY, session.user.id);
      originalRemove.call(localStorage, GUEST_KEY);
    recoveryMode = false;
    originalSet.call(localStorage, ACCOUNT_KEY, JSON.stringify({ userId: session.user.id, email: session.user.email || '', seenAt: now() }));
      ownerConsentUser = null;
      setFeedback(t('Dados sincronizados.', 'Your data is synced.'));
      return true;
    } catch (error) {
      setFeedback(error.message || t('Não foi possível sincronizar agora.', 'Could not sync right now.'), true);
      return false;
    } finally {
      syncing = false;
      notify();
      if (syncQueued) {
        syncQueued = false;
        if (session?.user && navigator.onLine) setTimeout(() => syncNow(), 0);
      }
    }
  }
  function suspendLocalTracking(callback) {
    suppressTracking++;
    let result;
    try { result = callback(); }
    catch (error) { suppressTracking--; throw error; }
    if (result && typeof result.then === 'function') return result.finally(() => { suppressTracking--; });
    suppressTracking--; return result;
  }
  async function acceptSession(nextSession) {
    session = nextSession;
    if (!session?.user) { notify(); return; }
    const enteringFromGuest = isGuestMode();
    const oldOwner = originalGet.call(localStorage, OWNER_KEY);
    if (oldOwner && oldOwner !== session.user.id) {
      const accepted = window.confirm(t('Este navegador já tem dados vinculados a outra conta. Quer mesclar a cópia local atual com esta conta?', 'This browser has data linked to another account. Do you want to merge the current local copy into this account?'));
      if (!accepted) {
        await supabaseClient?.auth.signOut({ scope: 'local' });
        session = null; ownerConsentUser = null; setFeedback(t('Sincronização pausada. Seus dados continuam neste dispositivo.', 'Sync paused. Your data remains on this device.'));
        notify(); return;
      }
      forcedMigration = true;
      originalSet.call(localStorage, FORCE_MIGRATION_REASON_KEY, 'account-link');
      originalSet.call(localStorage, FORCE_MIGRATION_KEY, '1');
      ownerConsentUser = session.user.id;
    }
    if (enteringFromGuest) {
      forcedMigration = true;
      originalSet.call(localStorage, FORCE_MIGRATION_REASON_KEY, 'account-link');
      originalSet.call(localStorage, FORCE_MIGRATION_KEY, '1');
    }
    originalRemove.call(localStorage, GUEST_KEY);
    recoveryMode = false;
    originalSet.call(localStorage, ACCOUNT_KEY, JSON.stringify({ userId: session.user.id, email: session.user.email || '', seenAt: now() }));
    notify();
    if (navigator.onLine) await syncNow();
  }
  async function initializeAuth() {
    if (isGuestMode()) { session = null; notify(); return; }
    if (!navigator.onLine) { notify(); return; }
    try {
      const client = await getClient();
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (data.session) await acceptSession(data.session);
      else {
        session = null;
        const shadow = accountShadow();
        if (shadow.userId && !shadow.signedOut) setFeedback(t('Sua conta está salva neste aparelho, mas a sessão expirou. Entre novamente para carregar os dados da nuvem. Seus dados locais continuam preservados.', 'Your account is remembered on this device, but its session expired. Sign in again to load cloud data. Your local data remains safe.'));
        notify();
      }
    } catch (error) {
      if (error.code !== 'SUPABASE_NOT_CONFIGURED') {
        const shadow = accountShadow();
        setFeedback(shadow.userId && !shadow.signedOut
          ? t('Não foi possível validar a sessão deste aparelho. Entre novamente para sincronizar; seus dados locais continuam preservados.', 'Could not validate this device session. Sign in again to sync; your local data remains safe.')
          : t('A conta não pôde ser consultada. O app continua disponível neste dispositivo.', 'Could not check the account. The app remains available on this device.'), true);
      }
      notify();
    }
  }
  function explainError(error) {
    const message = String(error?.message || '');
    if (/Invalid login credentials/i.test(message)) return t('E-mail ou senha incorretos.', 'Incorrect email or password.');
    if (/Email not confirmed/i.test(message)) return t('Confirme seu e-mail antes de entrar.', 'Confirm your email before signing in.');
    if (/already registered/i.test(message)) return t('Este e-mail já tem uma conta. Entre com ela.', 'This email already has an account. Sign in instead.');
    return message || t('Não foi possível concluir. Tente novamente quando estiver online.', 'Could not complete this action. Try again while online.');
  }
  async function signIn(email, password, create = false, displayName = '') {
    try {
      const client = await getClient();
      const result = create
        ? await client.auth.signUp({ email, password, options: { data: displayName.trim() ? { display_name: displayName.trim().slice(0, 36) } : {}, emailRedirectTo: new URL('./confirmacao.html', location.href).href } })
        : await client.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (create && displayName.trim()) window.setEloraProfile?.({ name: displayName.trim().slice(0, 36) });
      if (result.data.session) await acceptSession(result.data.session);
      else setFeedback(t('Cadastro iniciado. Confirme seu e-mail e depois volte ao ELORA para entrar.', 'Sign-up started. Confirm your email, then return to ELORA to sign in.'));
    } catch (error) { setFeedback(explainError(error), true); }
  }
  async function sendPasswordReset(email) {
    try {
      if (!email) throw new Error(t('Informe o e-mail da sua conta.', 'Enter your account email.'));
      const client = await getClient();
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: new URL('./app.html', location.href).href });
      if (error) throw error;
      setFeedback(t('Enviamos um link para redefinir sua senha. Confira seu e-mail.', 'We sent a password reset link. Check your email.'));
    } catch (error) { setFeedback(explainError(error), true); }
  }
  async function updatePassword(password) {
    try {
      if (!recoveryMode || !session?.user) throw new Error(t('Abra o link de recuperação enviado por e-mail primeiro.', 'Open the password recovery link from your email first.'));
      if (password.length < 8) throw new Error(t('Use uma senha com pelo menos 8 caracteres.', 'Use a password with at least 8 characters.'));
      const client = await getClient();
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      recoveryMode = false;
      await acceptSession(session);
      setFeedback(t('Senha atualizada.', 'Password updated.'));
    } catch (error) { setFeedback(explainError(error), true); }
  }
  async function enterGuest() {
    try {
      session = null; recoveryMode = false;
      originalSet.call(localStorage, GUEST_KEY, '1');
      originalSet.call(localStorage, ACCOUNT_KEY, JSON.stringify({ ...accountShadow(), userId: originalGet.call(localStorage, OWNER_KEY) || null, email: '', signedOut: true, guest: true, seenAt: now() }));
      setFeedback(''); window.dispatchEvent(new Event('elora-sync-status')); notify();
      if (supabaseClient) supabaseClient.auth.signOut({ scope: 'local' }).catch(() => {});
      Object.keys(localStorage).filter(key => key.startsWith('sb-')).forEach(key => originalRemove.call(localStorage, key));
    } catch (error) { setFeedback(explainError(error), true); }
  }
  async function signInGoogle() {
    try {
      const client = await getClient();
      const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
      if (error) throw error;
    } catch (error) { setFeedback(explainError(error), true); }
  }
  async function signOut() {
    if (isGuestMode()) {
      originalRemove.call(localStorage, GUEST_KEY);
      originalSet.call(localStorage, ACCOUNT_KEY, JSON.stringify({ userId: originalGet.call(localStorage, OWNER_KEY) || null, email: '', signedOut: true, seenAt: now() }));
      setFeedback(''); notify(); return;
    }
    try {
      if (supabaseClient) { const { error } = await supabaseClient.auth.signOut({ scope: 'local' }); if (error) throw error; }
      else Object.keys(localStorage).filter(key => key.startsWith('sb-')).forEach(key => originalRemove.call(localStorage, key));
      originalSet.call(localStorage, ACCOUNT_KEY, JSON.stringify({ userId: originalGet.call(localStorage, OWNER_KEY), email: '', signedOut: true, seenAt: now() }));
      session = null; setFeedback(t('Você saiu. Seus dados continuam neste dispositivo.', 'You are signed out. Your data remains on this device.'));
    } catch (error) { setFeedback(explainError(error), true); }
    notify();
  }
  async function prepareErase({ alsoCloud = false } = {}) {
    if (alsoCloud) {
      if (!navigator.onLine || !session?.user) throw new Error(t('Para apagar também a cópia na nuvem, entre na conta e conecte à internet.', 'To delete the cloud copy too, sign in and connect to the internet.'));
      const client = await getClient();
      const { error } = await client.rpc('elora_delete_my_cloud_data');
      if (error) throw error;
    }
    if (supabaseClient) await supabaseClient.auth.signOut({ scope: 'local' }).catch(() => {});
    Object.keys(localStorage).filter(key => key.startsWith('sb-')).forEach(key => originalRemove.call(localStorage, key));
    session = null;
  }

  function bindAccountUI() {
    let authMode = 'login';
    const authForm = document.getElementById('eloraAuthForm');
    const forgotForm = document.getElementById('authForgotForm');
    const recoveryForm = document.getElementById('authRecoveryForm');
    const signupPassword = document.getElementById('authPassword');
    const passwordConfirmGroup = document.getElementById('authPasswordConfirmGroup');
    const passwordConfirm = document.getElementById('authPasswordConfirm');
    const passwordMatchMessage = document.getElementById('authPasswordMatchMessage');
    const passwordStitches = document.getElementById('authPasswordStitches');
    if (passwordStitches && !passwordStitches.childElementCount) {
      for (let index = 0; index < 8; index++) passwordStitches.append(document.createElement('span'));
    }
    const updatePasswordMatch = () => {
      if (!signupPassword || !passwordConfirm) return false;
      const first = signupPassword.value, second = passwordConfirm.value;
      let matchingPrefix = 0;
      while (matchingPrefix < first.length && matchingPrefix < second.length && first[matchingPrefix] === second[matchingPrefix]) matchingPrefix++;
      const matches = second.length > 0 && first === second;
      const stillMatching = Boolean(second) && first.startsWith(second) && !matches;
      const status = matches ? 'match' : !second || stillMatching ? 'waiting' : 'mismatch';
      if (passwordMatchMessage) {
        passwordMatchMessage.dataset.state = status;
        passwordMatchMessage.textContent = matches
          ? t('Senhas iguais.', 'Passwords match.')
          : status === 'mismatch'
            ? t('As senhas ainda não coincidem.', 'Passwords do not match yet.')
            : stillMatching
              ? t('Até aqui, elas estão iguais.', 'They match so far.')
              : t('Digite a senha novamente para confirmar.', 'Enter your password again to confirm.');
      }
      passwordConfirm.setCustomValidity(second && !matches ? t('As senhas não coincidem.', 'The passwords do not match.') : '');
      passwordConfirm.setAttribute('aria-invalid', String(Boolean(second && !matches && status === 'mismatch')));
      if (passwordStitches) {
        const progress = Math.min(passwordStitches.children.length, Math.floor(matchingPrefix / Math.max(first.length, second.length, 1) * passwordStitches.children.length));
        [...passwordStitches.children].forEach((stitch, index) => stitch.classList.toggle('is-stitched', index < progress));
        passwordStitches.classList.toggle('is-complete', matches);
      }
      return matches;
    };
    const setAuthMode = mode => {
      authMode = ['signup', 'forgot', 'recovery'].includes(mode) ? mode : 'login';
      const signup = authMode === 'signup', forgot = authMode === 'forgot', recovery = authMode === 'recovery';
      const tabs = document.querySelector('.auth-gate-tabs');
      if (tabs) tabs.hidden = forgot || recovery;
      document.getElementById('authTabLogin')?.classList.toggle('is-active', authMode === 'login');
      document.getElementById('authTabSignup')?.classList.toggle('is-active', signup);
      document.getElementById('authTabLogin')?.setAttribute('aria-selected', String(authMode === 'login'));
      document.getElementById('authTabSignup')?.setAttribute('aria-selected', String(signup));
      if (authForm) authForm.hidden = forgot || recovery;
      if (forgotForm) forgotForm.hidden = !forgot;
      if (recoveryForm) recoveryForm.hidden = !recovery;
      const forgotButton = document.getElementById('authForgotButton');
      if (forgotButton) forgotButton.hidden = authMode !== 'login';
      const guestButton = document.getElementById('authGuestButton');
      if (guestButton) guestButton.hidden = authMode !== 'login';
      const title = recovery ? t('Escolha uma nova senha.', 'Choose a new password.') : forgot ? t('Vamos recuperar seu acesso.', 'Let’s get you back in.') : signup ? t('Crie sua conta.', 'Create your account.') : t('Bom ter você aqui.', 'Good to have you here.');
      const description = recovery ? t('Defina uma senha nova para sua conta ELORA.', 'Set a new password for your ELORA account.') : forgot ? t('Enviaremos um link para o e-mail cadastrado.', 'We’ll send a link to your account email.') : signup ? t('Seus treinos ficam ligados à sua conta e sincronizados entre dispositivos.', 'Your workouts stay linked to your account and sync across devices.') : t('Entre para continuar seus treinos e manter seus dados sincronizados.', 'Sign in to continue your workouts and keep your data in sync.');
      document.getElementById('authGateTitle')?.replaceChildren(document.createTextNode(title));
      document.getElementById('authGateDescription')?.replaceChildren(document.createTextNode(description));
      const label = document.getElementById('authNameLabel'), name = document.getElementById('authName');
      if (label) label.hidden = !signup;
      if (name) { name.hidden = !signup; name.required = signup; name.autocomplete = signup ? 'name' : 'off'; }
      const password = document.getElementById('authPassword');
      if (password) password.autocomplete = signup ? 'new-password' : 'current-password';
      if (passwordConfirmGroup) passwordConfirmGroup.hidden = !signup;
      if (passwordConfirm) {
        passwordConfirm.required = signup;
        passwordConfirm.autocomplete = signup ? 'new-password' : 'off';
        if (!signup) { passwordConfirm.value = ''; passwordConfirm.setCustomValidity(''); passwordConfirm.setAttribute('aria-invalid', 'false'); }
      }
      if (signup) updatePasswordMatch();
      const submit = document.getElementById('authSubmit');
      if (submit) submit.innerHTML = signup ? t('Criar conta <span aria-hidden="true">→</span>', 'Create account <span aria-hidden="true">→</span>') : t('Entrar no ELORA <span aria-hidden="true">→</span>', 'Sign in to ELORA <span aria-hidden="true">→</span>');
      setFeedback('');
    };
    authModeController = setAuthMode;
    document.getElementById('authTabLogin')?.addEventListener('click', () => setAuthMode('login'));
    document.getElementById('authTabSignup')?.addEventListener('click', () => setAuthMode('signup'));
    document.getElementById('authForgotButton')?.addEventListener('click', () => {
      const email = document.getElementById('authEmail')?.value.trim();
      if (email) document.getElementById('authForgotEmail').value = email;
      setAuthMode('forgot'); document.getElementById('authForgotEmail')?.focus();
    });
    document.getElementById('authBackToLogin')?.addEventListener('click', () => setAuthMode('login'));
    document.getElementById('authGuestButton')?.addEventListener('click', enterGuest);
    window.addEventListener('elora-language-change', () => setAuthMode(authMode));
    setAuthMode('login');
    authForm?.addEventListener('submit', event => {
      event.preventDefault();
      const email = document.getElementById('authEmail')?.value.trim();
      const password = document.getElementById('authPassword')?.value;
      const name = document.getElementById('authName')?.value.trim() || '';
      if (!email || !password) return setFeedback(t('Informe e-mail e senha.', 'Enter your email and password.'), true);
      if (authMode === 'signup' && !name) return setFeedback(t('Informe como podemos te chamar.', 'Tell us what to call you.'), true);
      if (authMode === 'signup' && password.length < 8) return setFeedback(t('Use uma senha com pelo menos 8 caracteres.', 'Use a password with at least 8 characters.'), true);
      if (authMode === 'signup' && !updatePasswordMatch()) { setFeedback(t('As senhas não coincidem.', 'The passwords do not match.'), true); passwordConfirm?.focus(); return; }
      signIn(email, password, authMode === 'signup', name);
    });
    signupPassword?.addEventListener('input', updatePasswordMatch);
    passwordConfirm?.addEventListener('input', updatePasswordMatch);
    forgotForm?.addEventListener('submit', event => { event.preventDefault(); sendPasswordReset(document.getElementById('authForgotEmail')?.value.trim()); });
    recoveryForm?.addEventListener('submit', event => {
      event.preventDefault();
      const password = document.getElementById('authNewPassword')?.value || '';
      const confirmPassword = document.getElementById('authConfirmPassword')?.value || '';
      if (password.length < 8) return setFeedback(t('Use uma senha com pelo menos 8 caracteres.', 'Use a password with at least 8 characters.'), true);
      if (password !== confirmPassword) return setFeedback(t('As senhas não coincidem.', 'The passwords do not match.'), true);
      updatePassword(password);
    });
    document.getElementById('settingsAccountGoogle')?.addEventListener('click', signInGoogle);
    document.getElementById('settingsAccountSignInForm')?.addEventListener('submit', event => {
      event.preventDefault();
      const email = document.getElementById('settingsAccountEmailInput')?.value.trim();
      const password = document.getElementById('settingsAccountPasswordInput')?.value;
      if (!email || !password) return setFeedback(t('Informe e-mail e senha.', 'Enter your email and password.'), true);
      signIn(email, password, false);
    });
    document.getElementById('settingsAccountCreate')?.addEventListener('click', () => {
      const email = document.getElementById('settingsAccountEmailInput')?.value.trim();
      const password = document.getElementById('settingsAccountPasswordInput')?.value;
      if (!email || !password) return setFeedback(t('Informe e-mail e senha para criar a conta.', 'Enter an email and password to create your account.'), true);
      if (password.length < 8) return setFeedback(t('Use uma senha com pelo menos 8 caracteres.', 'Use a password with at least 8 characters.'), true);
      signIn(email, password, true);
    });
    document.getElementById('settingsAccountSync')?.addEventListener('click', () => syncNow());
    document.getElementById('settingsAccountSignOut')?.addEventListener('click', signOut);
    window.addEventListener('elora-sync-status', notify);
    window.addEventListener('elora-language-change', notify);
    window.addEventListener('online', () => { initializeAuth(); });
    window.addEventListener('offline', notify);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') initializeAuth(); });
    renderAccountUI();
    import('./supabase-config.js').then(config => { configured = Boolean(config.SUPABASE_URL && config.SUPABASE_ANON_KEY); notify(); }).catch(() => {});
    if (navigator.onLine) initializeAuth();
  }

  window.ELORASync = { syncNow, signOut, signIn, getPublicId, prepareErase, suspendLocalTracking, get status() { const shadow = accountShadow(); return { configured, signedIn: Boolean(session?.user), hasAccount: Boolean(!isGuestMode() && (session?.user || (!shadow.signedOut && shadow.userId))), guest: isGuestMode(), pending: pendingCount(), online: navigator.onLine }; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindAccountUI, { once: true }); else bindAccountUI();
})();
