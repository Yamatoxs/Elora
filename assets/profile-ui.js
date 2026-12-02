(() => {
  'use strict';
  const KEY='forge_mvp_v1';
  const $=id=>document.getElementById(id);
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return{}}};
  const initials=name=>String(name||'E').trim().split(/\s+/).slice(0,2).map(part=>part[0]||'').join('').toUpperCase()||'E';
  const t=(pt,en)=>document.documentElement.lang==='en'?en:pt;
  function setProfileFeedback(message,isError=false,kind='profile'){
    const node=$('settingsProfileFeedback');if(!node)return;
    node.textContent=message||'';node.hidden=!message;node.dataset.error=String(isError);node.dataset.kind=kind;
  }
  function saveProfileAndSync(update){
    setProfile(update);
    const sync=window.ELORASync;
    if(sync?.status?.guest){setProfileFeedback(t('Perfil salvo só neste dispositivo.','Profile saved on this device only.'));return}
    if(!navigator.onLine){setProfileFeedback(t('Perfil salvo neste aparelho; aguardando internet para enviar.','Profile saved on this device; waiting for internet to sync.'));sync?.syncNow?.();return}
    if(!sync?.status?.signedIn){setProfileFeedback(t('Perfil salvo neste aparelho. Entre na conta para sincronizar.','Profile saved on this device. Sign in to sync it.'));return}
    setProfileFeedback(t('Perfil salvo neste aparelho. Sincronizando…','Profile saved on this device. Syncing…'));
    Promise.resolve(sync.syncNow?.()).then(ok=>{
      if(ok){setProfileFeedback(t('Perfil sincronizado com sua conta.','Profile synced with your account.'));return}
      const feedback=$('settingsAccountFeedback'),message=feedback?.textContent?.trim();
      setProfileFeedback(message||t('Perfil salvo neste aparelho; envio pendente.','Profile saved on this device; sync pending.'),feedback?.dataset.error==='true','sync');
    }).catch(error=>setProfileFeedback(error?.message||t('Perfil salvo neste aparelho; não foi possível sincronizar.','Profile saved on this device; sync failed.'),true,'sync'));
  }
  function renderProfile(){
    const state=read(),profile=state.profile||{},name=String(profile.name||'').trim(),avatar=String(profile.avatarData||''),savedRotation=Math.max(-12,Math.min(12,Number(profile.avatarRotation)||0)),rotationPanel=$('settingsProfileAdjust'),rotationInput=$('settingsProfileRotation'),rotation=rotationPanel&&!rotationPanel.hidden&&rotationInput?Math.max(-12,Math.min(12,Number(rotationInput.value)||0)):savedRotation;
    for(const [imageId,initialId] of [['headerProfileImage','headerProfileInitials'],['popoverProfileImage','popoverProfileInitials'],['settingsProfileImage','settingsProfileInitials']]){
      const image=$(imageId),fallback=$(initialId);if(!image||!fallback)continue;
      image.style.transform=avatar&&rotation?`rotate(${rotation}deg)`:'';
      if(avatar){image.onerror=()=>{image.hidden=true;fallback.hidden=false;fallback.textContent=initials(name);setProfileFeedback(t('A foto salva não pôde ser exibida neste aparelho.','The saved photo could not be displayed on this device.'),true,'image')};image.onload=()=>{image.hidden=false;fallback.hidden=true;const feedback=$('settingsProfileFeedback');if(feedback?.dataset.kind==='image')setProfileFeedback('')};if(image.getAttribute('src')!==avatar)image.src=avatar;image.hidden=false;fallback.hidden=true}else{image.onerror=null;image.onload=null;image.removeAttribute('src');image.hidden=true;fallback.hidden=false;fallback.textContent=initials(name);const feedback=$('settingsProfileFeedback');if(feedback?.dataset.kind==='image')setProfileFeedback('')}
    }
    const removePhoto=$('settingsProfileRemove');if(removePhoto)removePhoto.hidden=!avatar;
    const adjustPhoto=$('settingsProfileAdjustToggle');if(adjustPhoto)adjustPhoto.hidden=!avatar;
    if($('settingsProfileName')&&document.activeElement!==$('settingsProfileName'))$('settingsProfileName').value=name;
    if($('popoverProfileName'))$('popoverProfileName').textContent=name||'Seu perfil';
    const syncStatus=window.ELORASync?.status||{},guest=Boolean(syncStatus.guest),signOut=$('settingsAccountSignOut'),signIn=$('settingsAccountOpenSignIn');
    if($('popoverProfileEmail'))$('popoverProfileEmail').textContent=guest?t('Modo convidado · neste aparelho','Guest mode · this device'):readAccount()?.email||t('Perfil neste dispositivo','Profile on this device');
    if(signOut){signOut.textContent=t('Sair da conta','Sign out');signOut.hidden=guest}
    if(signIn)signIn.hidden=Boolean(syncStatus.signedIn&&!guest);
    const heading=$('homeGreetingTitle'),message=$('homeGreetingMessage'),eyebrow=$('homeGreetingEyebrow'),signature=$('homeGreetingSignature');
    const english=state.settings?.language==='en';
    if(heading)heading.textContent=name?(english?'Hi, ':'Olá, ')+name:(english?'Your training has its own rhythm.':'Seu treino tem ritmo próprio.');
    if(name){const messages=english?['One step at a time still takes you far.','Today is another chance to take care of yourself.','Consistency is built one workout at a time.','Your next step counts.','Respect your pace and keep going.']:['Um passo de cada vez também leva longe.','Hoje é uma nova chance de cuidar de você.','Consistência se constrói treino após treino.','Seu próximo passo já conta.','Respeite seu ritmo e continue.'];const day=Math.floor(Date.now()/86400000);if(message)message.textContent=messages[((day%messages.length)+messages.length)%messages.length];if(eyebrow)eyebrow.textContent=english?'WELCOME BACK':'BEM-VINDO DE VOLTA'}else{if(message)message.textContent=english?'Organize plans, log every session, and follow your progress at your own pace.':'Organize fichas, registre cada sessão e acompanhe sua evolução no seu tempo.';if(eyebrow)eyebrow.textContent=english?'YOUR TRAINING SPACE':'SEU ESPAÇO DE TREINO'}
    if(signature)signature.textContent=english?'one step at a time':'um passo de cada vez';
    if(signature)signature.textContent=name?'um passo de cada vez':'um passo de cada vez';
  }
  function readAccount(){try{return JSON.parse(localStorage.getItem('elora_sync_account_v1')||'{}')}catch{return{}}}
  function previewAvatarRotation(value){
    const angle=Math.max(-12,Math.min(12,Number(value)||0));
    for(const id of ['headerProfileImage','popoverProfileImage','settingsProfileImage']){const image=$(id);if(image)image.style.transform=angle?`rotate(${angle}deg)`:''}
    const output=$('settingsProfileRotationValue');if(output)output.textContent=`${angle>0?'+':''}${angle}°`;
  }
  async function compressImage(file){
    if(!file||!file.type.startsWith('image/'))throw new Error('Escolha uma imagem válida.');
    if(file.size>12*1024*1024)throw new Error('A imagem precisa ter menos de 12 MB.');
    const url=URL.createObjectURL(file);let bitmap;
    try{
      if(window.createImageBitmap)bitmap=await window.createImageBitmap(file,{imageOrientation:'from-image'}).catch(()=>null);
      const source=bitmap||await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Não foi possível abrir essa imagem.'));image.src=url});
      const width=source.width||source.naturalWidth,height=source.height||source.naturalHeight,size=1600,scale=Math.min(1,size/Math.max(width,height)),canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
      const context=canvas.getContext('2d',{alpha:false});if(!context)throw new Error('Não foi possível preparar essa imagem.');
      context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(source,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.95);
    }finally{bitmap?.close();URL.revokeObjectURL(url)}
  }
  function setProfile(update){const current=read().profile||{};window.setEloraProfile?.({...current,...update});renderProfile()}
  function bind(){
    const button=$('profileMenuButton'),menu=$('profilePopover');
    if(menu&&menu.parentElement!==document.body)document.body.append(menu);
    const closeMenu=()=>{if(menu)menu.hidden=true;button?.setAttribute('aria-expanded','false')};
    const settingsPanels={profile:'settingsPanelProfile',preferences:'settingsPanelPreferences',account:'settingsPanelAccount'};
    const activateSettingsTab=(key,scroll=true)=>{
      if(!settingsPanels[key])return;
      document.querySelectorAll('.settings-view-tabs [data-settings-tab]').forEach(tab=>{const selected=tab.dataset.settingsTab===key;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1});
      for(const [name,id] of Object.entries(settingsPanels)){const panel=$(id);if(panel)panel.hidden=name!==key}
      closeMenu();window.go?.('settings');
      if(scroll)requestAnimationFrame(()=>{document.getElementById('settingsViewTabs')?.scrollIntoView({behavior:'smooth',block:'start'});document.querySelector(`.settings-view-tabs [data-settings-tab="${key}"]`)?.focus({preventScroll:true})});
    };
    button?.addEventListener('click',()=>{
      if(!menu)return;
      if(!menu.hidden){closeMenu();return}
      menu.hidden=false;
      const rect=button.getBoundingClientRect(),width=menu.offsetWidth,height=menu.offsetHeight;
      menu.style.left=`${Math.max(14,Math.min(rect.right-width,innerWidth-width-14))}px`;
      menu.style.top=`${Math.max(14,Math.min(rect.bottom+8,innerHeight-height-14))}px`;
      button.setAttribute('aria-expanded','true');
    });
    document.querySelectorAll('[data-settings-tab]').forEach(tab=>tab.addEventListener('click',()=>activateSettingsTab(tab.dataset.settingsTab)));
    activateSettingsTab('profile',false);
    $('settingsAccountOpenSignIn')?.addEventListener('click',async()=>{
      const sync=window.ELORASync;
      if(!sync?.status?.signedIn||sync.status.guest)await sync?.signOut?.();
      $('authTabLogin')?.click();
      requestAnimationFrame(()=>$('authEmail')?.focus({preventScroll:true}));
    });
    document.addEventListener('click',event=>{if(menu&&!menu.hidden&&!menu.contains(event.target)&&!button?.contains(event.target))closeMenu()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu&&!menu.hidden){closeMenu();button?.focus()}});
    $('settingsProfileSave')?.addEventListener('click',()=>{const input=$('settingsProfileName'),name=String(input?.value||'').trim();if(!name){setProfileFeedback(t('Digite seu nome para salvar o perfil.','Enter your name to save your profile.'),true);return input?.focus()}saveProfileAndSync({name:name.slice(0,36)})});
    $('settingsProfileName')?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();$('settingsProfileSave')?.click()}});
    $('settingsProfileFile')?.addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{const name=String($('settingsProfileName')?.value||'').trim();saveProfileAndSync({...(name?{name:name.slice(0,36)}:{}),avatarData:await compressImage(file),avatarRotation:0})}catch(error){setProfileFeedback(error.message||t('Não foi possível carregar essa imagem.','Could not load this image.'),true)}finally{event.target.value=''}});
    $('settingsProfileRemove')?.addEventListener('click',()=>saveProfileAndSync({avatarData:'',avatarRotation:0}));
    const adjustToggle=$('settingsProfileAdjustToggle'),adjustPanel=$('settingsProfileAdjust'),rotationInput=$('settingsProfileRotation');
    adjustToggle?.addEventListener('click',()=>{
      const angle=Math.max(-12,Math.min(12,Number(read().profile?.avatarRotation)||0));
      if(rotationInput)rotationInput.value=String(angle);
      previewAvatarRotation(angle);
      if(adjustPanel)adjustPanel.hidden=false;
      rotationInput?.focus();
    });
    rotationInput?.addEventListener('input',()=>previewAvatarRotation(rotationInput.value));
    $('settingsProfileAdjustCancel')?.addEventListener('click',()=>{
      previewAvatarRotation(read().profile?.avatarRotation||0);
      if(adjustPanel)adjustPanel.hidden=true;
      adjustToggle?.focus();
    });
    $('settingsProfileAdjustSave')?.addEventListener('click',()=>{
      saveProfileAndSync({avatarRotation:Math.max(-12,Math.min(12,Number(rotationInput?.value)||0))});
      if(adjustPanel)adjustPanel.hidden=true;
      adjustToggle?.focus();
    });
    window.addEventListener('elora-profile-change',renderProfile);window.addEventListener('elora-cloud-state-applied',renderProfile);window.addEventListener('elora-sync-status',renderProfile);window.addEventListener('elora-language-change',renderProfile);
    window.addEventListener('elora-sync-feedback',event=>{const message=event.detail?.message;if(message)setProfileFeedback(message,event.detail?.isError,'sync');else if($('settingsProfileFeedback')?.dataset.kind==='sync')setProfileFeedback('')});
    renderProfile();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();
