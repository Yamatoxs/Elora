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
  let publicIdRenderTicket=0;
  function renderAccountPublicId(syncStatus){
    const row=$('settingsProfilePublicIdRow'),valueNode=$('settingsProfilePublicIdValue'),help=$('settingsProfilePublicIdHelp'),copy=$('settingsProfileCopyId');if(!row||!valueNode)return;
    const ticket=++publicIdRenderTicket,available=Boolean(syncStatus?.hasAccount&&!syncStatus?.guest);row.hidden=!available;
    if(!available){valueNode.textContent='';if(copy)copy.disabled=true;return}
    valueNode.textContent=t('Carregando…','Loading…');if(help)help.textContent=t('Seu identificador permanente para futuras funções do ELORA.','Your permanent identifier for future ELORA features.');if(copy)copy.disabled=true;
    Promise.resolve(window.ELORASync?.getPublicId?.()).then(publicId=>{
      if(ticket!==publicIdRenderTicket)return;
      if(publicId){valueNode.textContent=publicId;if(help)help.textContent=t('ID permanente da sua conta.','Permanent ID for your account.');if(copy)copy.disabled=false;return}
      valueNode.textContent=t('ID ainda não disponível','ID not available yet');
      if(help)help.textContent=navigator.onLine?t('Aplique a atualização de ID no Supabase e entre novamente.','Apply the public ID update in Supabase, then sign in again.'):t('Conecte à internet para carregar o ID da sua conta.','Connect to the internet to load your account ID.');
    }).catch(()=>{
      if(ticket!==publicIdRenderTicket)return;
      valueNode.textContent=t('ID ainda não disponível','ID not available yet');
      if(help)help.textContent=navigator.onLine?t('Aplique a atualização de ID no Supabase e entre novamente.','Apply the public ID update in Supabase, then sign in again.'):t('Conecte à internet para carregar o ID da sua conta.','Connect to the internet to load your account ID.');
    });
  }
  function renderProfile(){
    const state=read(),profile=state.profile||{},name=String(profile.name||'').trim(),avatar=String(profile.avatarData||'');
    for(const [imageId,initialId] of [['headerProfileImage','headerProfileInitials'],['popoverProfileImage','popoverProfileInitials'],['settingsProfileImage','settingsProfileInitials']]){
      const image=$(imageId),fallback=$(initialId);if(!image||!fallback)continue;
      image.style.transform='none';image.style.imageRendering='auto';image.style.objectPosition='center';
      if(avatar){image.onerror=()=>{image.hidden=true;fallback.hidden=false;fallback.textContent=initials(name);setProfileFeedback(t('A foto salva não pôde ser exibida neste aparelho.','The saved photo could not be displayed on this device.'),true,'image')};image.onload=()=>{image.hidden=false;fallback.hidden=true;const feedback=$('settingsProfileFeedback');if(feedback?.dataset.kind==='image')setProfileFeedback('')};if(image.getAttribute('src')!==avatar)image.src=avatar;image.hidden=false;fallback.hidden=true}else{image.onerror=null;image.onload=null;image.removeAttribute('src');image.hidden=true;fallback.hidden=false;fallback.textContent=initials(name);const feedback=$('settingsProfileFeedback');if(feedback?.dataset.kind==='image')setProfileFeedback('')}
    }
    const removePhoto=$('settingsProfileRemove'),cropPhoto=$('settingsProfileCropToggle');if(removePhoto)removePhoto.hidden=!avatar;if(cropPhoto)cropPhoto.hidden=!avatar;
    if($('settingsProfileName')&&document.activeElement!==$('settingsProfileName'))$('settingsProfileName').value=name;
    if($('popoverProfileName'))$('popoverProfileName').textContent=name||'Seu perfil';
    const syncStatus=window.ELORASync?.status||{},guest=Boolean(syncStatus.guest),signOut=$('settingsAccountSignOut'),signIn=$('settingsAccountOpenSignIn');
    renderAccountPublicId(syncStatus);
    if($('popoverProfileEmail'))$('popoverProfileEmail').textContent=guest?t('Modo convidado · neste aparelho','Guest mode · this device'):readAccount()?.email||t('Perfil neste dispositivo','Profile on this device');
    if(signOut){signOut.textContent=t('Sair da conta','Sign out');signOut.hidden=guest}
    if(signIn)signIn.hidden=Boolean(syncStatus.signedIn&&!guest);
    const heading=$('homeGreetingTitle'),message=$('homeGreetingMessage'),eyebrow=$('homeGreetingEyebrow'),signature=$('homeGreetingSignature');
    const english=state.settings?.language==='en';
    if(heading)heading.textContent=name?(english?'Hi, ':'Olá, ')+name:(english?'Your training has its own rhythm.':'Seu treino tem ritmo próprio.');
    if(name){const messages=english?['One step at a time still takes you far.','Today is another chance to take care of yourself.','Consistency is built one workout at a time.','Your next step counts.','Respect your pace and keep going.']:['Um passo de cada vez também leva longe.','Hoje é uma nova chance de cuidar de você.','Consistência se constrói treino após treino.','Seu próximo passo já conta.','Respeite seu ritmo e continue.'];const day=Math.floor(Date.now()/86400000);if(message)message.textContent=messages[((day%messages.length)+messages.length)%messages.length];if(eyebrow)eyebrow.textContent=english?'WELCOME BACK':'BEM-VINDO DE VOLTA'}else{if(message)message.textContent=english?'Organize plans, log every session, and follow your progress at your own pace.':'Organize fichas, registre cada sessão e acompanhe sua evolução no seu tempo.';if(eyebrow)eyebrow.textContent=english?'YOUR TRAINING SPACE':'SEU ESPAÇO DE TREINO'}
    if(signature)signature.textContent=english?'one step at a time':'um passo de cada vez';
  }
  function readAccount(){try{return JSON.parse(localStorage.getItem('elora_sync_account_v1')||'{}')}catch{return{}}}
  let cropSession=null;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  function rebaseCropGesture(){
    const current=cropSession,points=current?[...current.pointers.values()]:[];if(!current)return;
    if(!points.length){current.gesture=null;return}
    if(points.length===1){const point=points[0];current.gesture={type:'drag',id:point.id,startX:point.x,startY:point.y,x:current.x,y:current.y};return}
    const [a,b]=points,rect=$('profileCropViewport').getBoundingClientRect(),centerX=(a.x+b.x)/2-(rect.left+rect.width/2),centerY=(a.y+b.y)/2-(rect.top+rect.height/2);
    current.gesture={type:'pinch',ids:[a.id,b.id],distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),zoom:current.zoom,x:current.x,y:current.y,centerX,centerY};
  }
  function moveCropPointer(event){
    const current=cropSession,point=current?.pointers.get(event.pointerId);if(!current||!point)return;point.x=event.clientX;point.y=event.clientY;const gesture=current.gesture;
    if(gesture?.type==='drag'&&gesture.id===event.pointerId){current.x=gesture.x+event.clientX-gesture.startX;current.y=gesture.y+event.clientY-gesture.startY}
    else if(gesture?.type==='pinch'){
      const a=current.pointers.get(gesture.ids[0]),b=current.pointers.get(gesture.ids[1]);if(!a||!b){rebaseCropGesture();return}
      const rect=$('profileCropViewport').getBoundingClientRect(),centerX=(a.x+b.x)/2-(rect.left+rect.width/2),centerY=(a.y+b.y)/2-(rect.top+rect.height/2),zoom=clamp(gesture.zoom*Math.hypot(a.x-b.x,a.y-b.y)/gesture.distance,1,4),ratio=zoom/gesture.zoom;
      current.x=centerX-(gesture.centerX-gesture.x)*ratio;current.y=centerY-(gesture.centerY-gesture.y)*ratio;current.zoom=zoom;
    }
    cropRender();
  }
  function cropRender(){
    const current=cropSession,viewport=$('profileCropViewport'),image=$('profileCropImage');if(!current||!viewport||!image)return;
    const rect=viewport.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const fit=Math.max(rect.width/current.width,rect.height/current.height),drawWidth=current.width*fit*current.zoom,drawHeight=current.height*fit*current.zoom;
    current.fit=fit;current.x=clamp(current.x,-Math.max(0,(drawWidth-rect.width)/2),Math.max(0,(drawWidth-rect.width)/2));current.y=clamp(current.y,-Math.max(0,(drawHeight-rect.height)/2),Math.max(0,(drawHeight-rect.height)/2));
    image.style.width=`${current.width*fit}px`;image.style.height=`${current.height*fit}px`;image.style.left=`calc(50% + ${current.x}px)`;image.style.top=`calc(50% + ${current.y}px)`;image.style.transform=`translate(-50%,-50%) scale(${current.zoom})`;
    const slider=$('profileCropZoom'),value=$('profileCropZoomValue');if(slider&&document.activeElement!==slider)slider.value=String(current.zoom);if(value)value.textContent=`${current.zoom.toFixed(1)}×`;
  }
  function setCropZoom(value,clientX,clientY){
    if(!cropSession)return;const viewport=$('profileCropViewport'),rect=viewport.getBoundingClientRect(),next=clamp(Number(value)||1,1,4),ratio=next/cropSession.zoom,pointX=Number.isFinite(clientX)?clientX-(rect.left+rect.width/2):0,pointY=Number.isFinite(clientY)?clientY-(rect.top+rect.height/2):0;
    cropSession.x=pointX-(pointX-cropSession.x)*ratio;cropSession.y=pointY-(pointY-cropSession.y)*ratio;cropSession.zoom=next;cropRender();
  }
  function clearCropSession(){if(cropSession?.bitmap)cropSession.bitmap.close();if(cropSession?.url)URL.revokeObjectURL(cropSession.url);cropSession=null;$('profileCropImage')?.removeAttribute('src')}
  async function openCropEditor(file){
    if(!file||!file.type?.startsWith('image/'))throw new Error('Escolha uma imagem válida.');
    if(file.size>12*1024*1024)throw new Error('A imagem precisa ter menos de 12 MB.');
    clearCropSession();const url=URL.createObjectURL(file);let bitmap;
    try{
      if(window.createImageBitmap){try{bitmap=await window.createImageBitmap(file,{imageOrientation:'from-image'})}catch{bitmap=null}}
      const source=bitmap||await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Não foi possível abrir essa imagem.'));image.src=url});
      const width=Number(source.width||source.naturalWidth),height=Number(source.height||source.naturalHeight);if(!width||!height)throw new Error('Não foi possível abrir essa imagem.');
      cropSession={source,bitmap,url,width,height,zoom:1,x:0,y:0,fit:1,pointers:new Map(),gesture:null};$('profileCropImage').src=url;$('profileCropZoom').value='1';
      const dialog=$('profileCropDialog');if(!dialog.open)dialog.showModal();requestAnimationFrame(cropRender);requestAnimationFrame(()=>$('profileCropCancel')?.focus({preventScroll:true}));
    }catch(error){bitmap?.close();URL.revokeObjectURL(url);cropSession=null;throw error}
  }
  function makeCroppedAvatar(){
    if(!cropSession)throw new Error('Escolha uma foto para recortar.');
    const current=cropSession,rect=$('profileCropViewport').getBoundingClientRect(),scale=current.fit*current.zoom,sourceSize=Math.min(current.width,current.height,rect.width/scale),sx=clamp(current.width/2-current.x/scale-sourceSize/2,0,current.width-sourceSize),sy=clamp(current.height/2-current.y/scale-sourceSize/2,0,current.height-sourceSize),size=Math.max(1,Math.min(1600,Math.floor(sourceSize))),canvas=document.createElement('canvas');
    canvas.width=size;canvas.height=size;const context=canvas.getContext('2d',{alpha:false});if(!context)throw new Error('Não foi possível preparar essa imagem.');context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';context.fillStyle='#0b1120';context.fillRect(0,0,size,size);context.drawImage(current.source,sx,sy,sourceSize,sourceSize,0,0,size,size);return canvas.toDataURL('image/jpeg',.96);
  }
  function setProfile(update){const current=read().profile||{};window.setEloraProfile?.({...current,...update});renderProfile()}
  function bind(){
    const button=$('profileMenuButton'),menu=$('profilePopover');
    if(menu&&menu.parentElement!==document.body)document.body.append(menu);const cropDialogAtBody=$('profileCropDialog');if(cropDialogAtBody&&cropDialogAtBody.parentElement!==document.body)document.body.append(cropDialogAtBody);
    const closeMenu=()=>{if(menu)menu.hidden=true;button?.setAttribute('aria-expanded','false')};
    const settingsPanels={profile:'settingsPanelProfile',preferences:'settingsPanelPreferences',account:'settingsPanelAccount'};
    const activateSettingsTab=(key,scroll=true)=>{
      if(!settingsPanels[key])return;
      document.querySelectorAll('.settings-view-tabs [data-settings-tab]').forEach(tab=>{const selected=tab.dataset.settingsTab===key;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1});
      for(const [name,id] of Object.entries(settingsPanels)){const panel=$(id);if(panel)panel.hidden=name!==key}
      closeMenu();if(scroll)window.go?.('settings');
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
    $('settingsProfileCopyId')?.addEventListener('click',async()=>{const id=$('settingsProfilePublicIdValue')?.textContent?.trim();if(!id||id.includes('#')===false)return;try{await navigator.clipboard.writeText(id);setProfileFeedback(t('ID copiado.','ID copied.'))}catch{setProfileFeedback(t('Não foi possível copiar. Pressione e segure o ID para selecioná-lo.','Could not copy it. Press and hold the ID to select it.'),true)}});
    const cropDialog=$('profileCropDialog'),cropViewport=$('profileCropViewport');
    cropDialog?.addEventListener('close',clearCropSession);
    $('profileCropDismiss')?.addEventListener('click',()=>cropDialog?.close());
    $('profileCropCancel')?.addEventListener('click',()=>cropDialog?.close());
    $('profileCropSave')?.addEventListener('click',()=>{try{const avatarData=makeCroppedAvatar(),name=String($('settingsProfileName')?.value||'').trim();cropDialog?.close();saveProfileAndSync({...(name?{name:name.slice(0,36)}:{}),avatarData,avatarRotation:0})}catch(error){setProfileFeedback(error.message||t('Não foi possível salvar esse recorte.','Could not save this crop.'),true)}});
    $('profileCropZoom')?.addEventListener('input',event=>setCropZoom(event.target.value));
    cropViewport?.addEventListener('wheel',event=>{if(!cropSession)return;event.preventDefault();setCropZoom(cropSession.zoom*Math.exp(-event.deltaY*.0012),event.clientX,event.clientY)},{passive:false});
    cropViewport?.addEventListener('pointerdown',event=>{if(!cropSession||(event.pointerType==='mouse'&&event.button!==0))return;event.preventDefault();cropViewport.setPointerCapture(event.pointerId);cropSession.pointers.set(event.pointerId,{id:event.pointerId,x:event.clientX,y:event.clientY});rebaseCropGesture();cropViewport.classList.add('is-dragging')});
    cropViewport?.addEventListener('pointermove',moveCropPointer);
    const endCropPointer=event=>{if(!cropSession?.pointers.has(event.pointerId))return;cropSession.pointers.delete(event.pointerId);rebaseCropGesture();cropViewport.classList.toggle('is-dragging',cropSession.pointers.size>0)};
    cropViewport?.addEventListener('pointerup',endCropPointer);cropViewport?.addEventListener('pointercancel',endCropPointer);cropViewport?.addEventListener('lostpointercapture',endCropPointer);    window.addEventListener('resize',cropRender);
    $('settingsProfileFile')?.addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{await openCropEditor(file)}catch(error){setProfileFeedback(error.message||t('Não foi possível carregar essa imagem.','Could not load this image.'),true)}finally{event.target.value=''}});
    $('settingsProfileCropToggle')?.addEventListener('click',async()=>{const avatar=read().profile?.avatarData;if(!avatar)return;try{const response=await fetch(avatar);if(!response.ok)throw new Error();await openCropEditor(await response.blob())}catch(error){setProfileFeedback(t('Escolha o arquivo original para ajustar o recorte.','Choose the original file to adjust the crop.'),true)}});
    $('settingsProfileRemove')?.addEventListener('click',()=>saveProfileAndSync({avatarData:'',avatarRotation:0}));
    window.addEventListener('elora-profile-change',renderProfile);window.addEventListener('elora-cloud-state-applied',renderProfile);window.addEventListener('elora-sync-status',renderProfile);window.addEventListener('elora-account-state-change',renderProfile);window.addEventListener('elora-public-id',renderProfile);window.addEventListener('elora-language-change',renderProfile);
    window.addEventListener('elora-sync-feedback',event=>{const message=event.detail?.message;if(message)setProfileFeedback(message,event.detail?.isError,'sync');else if($('settingsProfileFeedback')?.dataset.kind==='sync')setProfileFeedback('')});
    renderProfile();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();
