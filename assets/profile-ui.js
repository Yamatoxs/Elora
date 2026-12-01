(() => {
  'use strict';
  const KEY='forge_mvp_v1';
  const $=id=>document.getElementById(id);
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return{}}};
  const initials=name=>String(name||'E').trim().split(/\s+/).slice(0,2).map(part=>part[0]||'').join('').toUpperCase()||'E';
  function renderProfile(){
    const state=read(),profile=state.profile||{},name=String(profile.name||'').trim(),avatar=String(profile.avatarData||'');
    for(const [imageId,initialId] of [['headerProfileImage','headerProfileInitials'],['popoverProfileImage','popoverProfileInitials'],['settingsProfileImage','settingsProfileInitials']]){
      const image=$(imageId),fallback=$(initialId);if(!image||!fallback)continue;
      if(avatar){image.onerror=()=>{image.hidden=true;fallback.hidden=false;fallback.textContent=initials(name);const feedback=$('settingsProfileFeedback');if(feedback){feedback.textContent='A foto salva não pôde ser exibida neste aparelho.';feedback.hidden=false}};image.onload=()=>{image.hidden=false;fallback.hidden=true;const feedback=$('settingsProfileFeedback');if(feedback){feedback.textContent='';feedback.hidden=true}};image.src=avatar;image.hidden=false;fallback.hidden=true}else{image.onerror=null;image.onload=null;image.removeAttribute('src');image.hidden=true;fallback.hidden=false;fallback.textContent=initials(name);const feedback=$('settingsProfileFeedback');if(feedback){feedback.textContent='';feedback.hidden=true}}
    }
    const removePhoto=$('settingsProfileRemove');if(removePhoto)removePhoto.hidden=!avatar;
    if($('settingsProfileName')&&document.activeElement!==$('settingsProfileName'))$('settingsProfileName').value=name;
    if($('popoverProfileName'))$('popoverProfileName').textContent=name||'Seu perfil';
    if($('popoverProfileEmail'))$('popoverProfileEmail').textContent=readAccount()?.email||'';
    const guest=Boolean(window.ELORASync?.status?.guest),signOutLabel=guest?'Sair do modo convidado':'Sair da conta';
    if($('profileSignOut'))$('profileSignOut').textContent=signOutLabel;
    if($('settingsAccountSignOut'))$('settingsAccountSignOut').textContent=guest?'Sair do modo convidado':'Sair';
    const heading=$('homeGreetingTitle'),message=$('homeGreetingMessage'),eyebrow=$('homeGreetingEyebrow'),signature=$('homeGreetingSignature');
    const english=state.settings?.language==='en';
    if(heading)heading.textContent=name?(english?'Hi, ':'Olá, ')+name:(english?'Your training has its own rhythm.':'Seu treino tem ritmo próprio.');
    if(name){const messages=english?['One step at a time still takes you far.','Today is another chance to take care of yourself.','Consistency is built one workout at a time.','Your next step counts.','Respect your pace and keep going.']:['Um passo de cada vez também leva longe.','Hoje é uma nova chance de cuidar de você.','Consistência se constrói treino após treino.','Seu próximo passo já conta.','Respeite seu ritmo e continue.'];const day=Math.floor(Date.now()/86400000);if(message)message.textContent=messages[((day%messages.length)+messages.length)%messages.length];if(eyebrow)eyebrow.textContent=english?'WELCOME BACK':'BEM-VINDO DE VOLTA'}else{if(message)message.textContent=english?'Organize plans, log every session, and follow your progress at your own pace.':'Organize fichas, registre cada sessão e acompanhe sua evolução no seu tempo.';if(eyebrow)eyebrow.textContent=english?'YOUR TRAINING SPACE':'SEU ESPAÇO DE TREINO'}
    if(signature)signature.textContent=english?'one step at a time':'um passo de cada vez';
    if(signature)signature.textContent=name?'um passo de cada vez':'um passo de cada vez';
  }
  function readAccount(){try{return JSON.parse(localStorage.getItem('elora_sync_account_v1')||'{}')}catch{return{}}}
  async function compressImage(file){
    if(!file||!file.type.startsWith('image/'))throw new Error('Escolha uma imagem válida.');
    if(file.size>12*1024*1024)throw new Error('A imagem precisa ter menos de 12 MB.');
    const url=URL.createObjectURL(file);
    try{const image=new Image();image.src=url;await image.decode();const size=256,scale=Math.min(1,size/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.78)}finally{URL.revokeObjectURL(url)}
  }
  function setProfile(update){const current=read().profile||{};window.setEloraProfile?.({...current,...update});renderProfile()}
  function bind(){
    const button=$('profileMenuButton'),menu=$('profilePopover');
    if(menu&&menu.parentElement!==document.body)document.body.append(menu);
    const closeMenu=()=>{if(menu)menu.hidden=true;button?.setAttribute('aria-expanded','false')};
    const openSettings=()=>{closeMenu();window.go?.('settings');requestAnimationFrame(()=>{const section=$('settingsProfileTitle')?.closest('.settings-profile-section');section?.scrollIntoView({behavior:'smooth',block:'start'});$('settingsProfileName')?.focus({preventScroll:true})})};
    button?.addEventListener('click',()=>{
      if(!menu)return;
      if(!menu.hidden){closeMenu();return}
      menu.hidden=false;
      const rect=button.getBoundingClientRect(),width=menu.offsetWidth,height=menu.offsetHeight;
      menu.style.left=`${Math.max(14,Math.min(rect.right-width,innerWidth-width-14))}px`;
      menu.style.top=`${Math.max(14,Math.min(rect.bottom+8,innerHeight-height-14))}px`;
      button.setAttribute('aria-expanded','true');
    });
    $('openProfileSettings')?.addEventListener('click',openSettings);
    $('profileSignOut')?.addEventListener('click',()=>{closeMenu();$('settingsAccountSignOut')?.click()});
    document.addEventListener('click',event=>{if(menu&&!menu.hidden&&!menu.contains(event.target)&&!button?.contains(event.target))closeMenu()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu&&!menu.hidden){closeMenu();button?.focus()}});
    $('settingsProfileSave')?.addEventListener('click',()=>{const input=$('settingsProfileName'),name=String(input?.value||'').trim();if(!name)return input?.focus();setProfile({name:name.slice(0,36)});$('settingsProfileFeedback')?.replaceChildren();window.ELORASync?.syncNow?.()});
    $('settingsProfileName')?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();$('settingsProfileSave')?.click()}});
    $('settingsProfileFile')?.addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{const name=String($('settingsProfileName')?.value||'').trim();setProfile({...(name?{name:name.slice(0,36)}:{}),avatarData:await compressImage(file)});window.ELORASync?.syncNow?.()}catch(error){alert(error.message||'Não foi possível carregar essa imagem.')}finally{event.target.value=''}});
    $('settingsProfileRemove')?.addEventListener('click',()=>{setProfile({avatarData:''});window.ELORASync?.syncNow?.()});
    window.addEventListener('elora-profile-change',renderProfile);window.addEventListener('elora-cloud-state-applied',renderProfile);window.addEventListener('elora-sync-status',renderProfile);window.addEventListener('elora-language-change',renderProfile);
    renderProfile();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();
