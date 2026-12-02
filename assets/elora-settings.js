(() => {
  const defaults = { language: 'pt-BR', weightUnit: 'kg', fontSize: 15 };
  state.settings = { ...defaults, ...(state.settings || {}) };
  state.settings.language = state.settings.language === 'en' ? 'en' : 'pt-BR';
  state.settings.weightUnit = state.settings.weightUnit === 'lb' ? 'lb' : 'kg';
  state.settings.fontSize = [15, 16, 18].includes(Number(state.settings.fontSize)) ? Number(state.settings.fontSize) : 15;
  const LB_PER_KG = 2.2046226218;
  window.eloraLocale = () => state.settings.language === 'en' ? 'en-US' : 'pt-BR';
  window.eloraWeightUnit = () => state.settings.weightUnit;
  window.eloraWeightToKg = value => {
    if (String(value ?? '').trim() === '') return '';
    const number = Number(String(value).trim().replace(',', '.'));
    return Number.isFinite(number) ? Math.round((state.settings.weightUnit === 'lb' ? number / LB_PER_KG : number) * 10000) / 10000 : 0;
  };
  window.eloraDisplayWeightValue = value => {
    const number = Number(value || 0) * (state.settings.weightUnit === 'lb' ? LB_PER_KG : 1);
    return Number(number.toFixed(2)).toString();
  };

  const english = new Map([
    ['Seu espaço de treino', 'Your training space'],
    ['Seu treino tem ritmo próprio.', 'Your training has its own rhythm.'],
    ['Organize fichas, registre cada sessão e acompanhe sua evolução no seu tempo.', 'Organize plans, log every session, and track your progress at your own pace.'],
    ['um passo de cada vez', 'one step at a time'],
    ['SUA CONTA ELORA', 'YOUR ELORA ACCOUNT'],
    ['Entrar', 'Sign in'],
    ['Criar conta', 'Create account'],
    ['E-mail', 'Email'],
    ['Seu nome', 'Your name'],
    ['Como podemos te chamar?', 'What should we call you?'],
    ['Pelo menos 8 caracteres', 'At least 8 characters'],
    ['Seus treinos e fotos continuam neste dispositivo. Fotos de evolução não são enviadas à nuvem.', 'Your workouts and photos stay on this device. Progress photos are not uploaded.'],
    ['SEU ELORA', 'YOUR ELORA'],
    ['Perfil e configurações', 'Profile and settings'],
    ['Seu perfil, suas preferências e seus dados em um só lugar.', 'Your profile, preferences, and data in one place.'],
    ['Perfil', 'Profile'],
    ['Cancelar', 'Cancel'],
    ['CORREÇÃO · v4.6.1', 'FIX · v4.6.1'],
    ['O perfil mostra seu ID atualizado.', 'Your profile shows your updated ID.'],
    ['Mudanças feitas no Supabase agora aparecem no perfil ao abrir o ELORA.', 'Changes made in Supabase now appear in your profile when you open ELORA.'],
    ['Zoom por pinça', 'Pinch to zoom'],
    ['Aproxime e afaste com dois dedos; arraste com um para reposicionar.', 'Pinch with two fingers to zoom; drag with one to reposition.'],
    ['Zoom por pinça adicionado ao recorte da foto de perfil.', 'Pinch zoom added to profile photo cropping.'],
    ['Arraste a imagem para posicionar. Use o gesto de pinça no celular ou o scroll/barra de zoom.', 'Drag the image to position it. Pinch on touch screens or use the wheel/zoom slider.'],
    ['ID ELORA', 'ELORA ID'],
    ['ID atualizado', 'ID refreshed'],
    ['O ELORA consulta o identificador atual da conta.', 'ELORA checks the account’s current identifier.'],
    ['Disponível offline', 'Available offline'],
    ['Depois de carregar, o ID também fica disponível neste aparelho.', 'Once loaded, the ID is also available on this device.'],
    ['Seu identificador permanente para futuras funções do ELORA.', 'Your permanent identifier for future ELORA features.'],
    ['ID permanente', 'Permanent ID'],
    ['O identificador fica ligado à sua conta e não muda ao editar o nome do perfil.', 'The identifier stays linked to your account and does not change when you edit your profile name.'],
    ['Visível no perfil', 'Shown in your profile'],
    ['Consulte ou copie seu ID na aba Perfil.', 'View or copy your ID in the Profile tab.'],
    ['Copiar ID', 'Copy ID'],
    ['ID ainda não disponível', 'ID not available yet'],
    ['Aplique a atualização de ID no Supabase e entre novamente.', 'Apply the public ID update in Supabase, then sign in again.'],
    ['Conecte à internet para carregar o ID da sua conta.', 'Connect to the internet to load your account ID.'],
    ['ID copiado.', 'ID copied.'],
    ['Não foi possível copiar. Pressione e segure o ID para selecioná-lo.', 'Could not copy it. Press and hold the ID to select it.'],
    ['MELHORIA · v4.4.0', 'IMPROVEMENT · v4.4.0'],
    ['Ajuste sua foto e abra o ELORA pelo Início.', 'Adjust your photo and open ELORA at Home.'],
    ['Arraste para reposicionar a foto e use o scroll ou o zoom para aproximar.', 'Drag to reposition the photo and use the wheel or zoom control to get closer.'],
    ['Recorte do seu jeito', 'Crop it your way'],
    ['Posicione a foto arrastando e ajuste o zoom antes de salvar.', 'Position your photo by dragging and adjust the zoom before saving.'],
    ['O ELORA abre no Início', 'ELORA opens at Home'],
    ['Ao entrar no app, você começa direto na página inicial.', 'When you open the app, you go straight to the home page.'],
    ['Confirmação quadrada', 'Square confirmation box'],
    ['O checkbox de apagar dados mantém o formato correto.', 'The erase-data checkbox keeps its square shape.'],
    ['Recorte livre da foto: arraste para posicionar e ajuste o zoom.', 'Free photo crop: drag to position and adjust the zoom.'],
    ['O app abre na página Início, sem pular para Perfil.', 'The app opens at Home instead of jumping to Profile.'],
    ['Checkbox de confirmação com dimensões quadradas.', 'Confirmation checkbox with square dimensions.'],
    ['Ajustar foto', 'Adjust photo'],
    ['Fechar recorte', 'Close crop editor'],
    ['Prévia do recorte da foto de perfil', 'Profile photo crop preview'],
    ['Arraste a imagem para posicionar. Use o scroll ou o controle de zoom para aproximar.', 'Drag the image to position it. Use the wheel or zoom control to get closer.'],
    ['Zoom', 'Zoom'],
    ['Zoom da foto', 'Photo zoom'],
    ['Salvar foto', 'Save photo'],
    ['Editar recorte', 'Edit crop'],
    ['A foto do perfil é sincronizada em alta resolução. Fotos de evolução ficam somente neste dispositivo. Para refazer o recorte completo, escolha o arquivo original.', 'Your profile photo syncs at high resolution. Progress photos stay on this device. To redo the full crop, choose the original file.'],
    ['MELHORIA · v4.3.0', 'IMPROVEMENT · v4.3.0'],
    ['Entre para sincronizar seus dados entre dispositivos. Como convidado, eles permanecem somente neste aparelho.', 'Sign in to sync your data across devices. As a guest, it stays only on this device.'],
    ['Configurações', 'Settings'],
    ['Conta', 'Account'],
    ['Conta e sincronização', 'Account and sync'],
    ['Entrar na conta', 'Sign in to account'],
    ['Sair da conta', 'Sign out'],
    ['Modo convidado · neste aparelho', 'Guest mode · this device'],
    ['Perfil neste dispositivo', 'Profile on this device'],
    ['Áreas da conta', 'Account areas'],
    ['Perfil, configurações e acesso à conta agora têm espaços próprios.', 'Profile, settings, and account access now have their own spaces.'],
    ['Perfil, configurações e conta em áreas separadas.', 'Profile, settings, and account in separate areas.'],
    ['As fotos agora mantêm mais nitidez no perfil.', 'Profile photos now retain more detail.'],
    ['Três áreas no avatar', 'Three areas in your profile menu'],
    ['Foto com mais definição', 'Sharper profile photo'],
    ['O envio preserva mais resolução e aplica menos compressão.', 'Uploads keep more resolution and use less compression.'],
    ['Correção da versão 4.6.1', 'Fix in version 4.6.1'],
    ['O perfil consulta o ID atualizado no Supabase e conserva o último valor no aparelho para uso offline.', 'The profile checks the updated ID in Supabase and keeps the latest value on the device for offline use.'],
    ['Melhoria da versão 4.6.0', 'Improvements in version 4.6.0'],
    ['Cada conta recebe um identificador permanente no formato nome#0000.', 'Each account receives a permanent identifier in the name#0000 format.'],
    ['O número segue a ordem de criação e não muda quando o nome do perfil é editado.', 'The number follows creation order and does not change when the profile name is edited.'],
    ['Melhoria da versão 4.5.0', 'Improvements in version 4.5.0'],
    ['Melhoria da versão 4.4.0', 'Improvements in version 4.4.0'],
    ['Melhoria da versão 4.3.0', 'Improvements in version 4.3.0'],
    ['Perfil, configurações e conta organizados em abas separadas.', 'Profile, settings, and account are organized in separate tabs.'],
    ['Foto de perfil enviada com maior resolução e menos compressão.', 'Profile photos upload at higher resolution with less compression.'],
    ['Como quer aparecer?', 'How would you like to appear?'],
    ['Seu nome e sua imagem acompanham você nos dispositivos sincronizados.', 'Your name and picture follow you across synced devices.'],
    ['Nome', 'Name'],
    ['Salvar perfil', 'Save profile'],
    ['Remover foto', 'Remove picture'],
    ['Ajustar inclinação', 'Adjust tilt'],
    ['Ajustar inclinação da foto', 'Adjust photo tilt'],
    ['Salvar ajuste', 'Save adjustment'],
    ['Confirme sua senha', 'Confirm your password'],
    ['Digite a senha novamente', 'Type the password again'],
    ['Digite a senha novamente para confirmar.', 'Re-enter the password to confirm.'],
    ['Até aqui, elas estão iguais.', 'They match so far.'],
    ['As senhas ainda não coincidem.', 'The passwords do not match yet.'],
    ['Senhas iguais.', 'Passwords match.'],
    ['NOVIDADE · v4.2.0', 'NEW · v4.2.0'],
    ['Confirme a senha antes de criar sua conta.', 'Confirm your password before creating your account.'],
    ['O formulário mostra quando as duas senhas coincidem.', 'The form shows when both passwords match.'],
    ['Confirmação com costura animada', 'Stitched password confirmation'],
    ['Digite a senha duas vezes e veja quando os campos ficam iguais.', 'Enter your password twice and see when both fields match.'],
    ['Novidade da versão 4.2.0', 'New in version 4.2.0'],
    ['Confirmação de senha no cadastro, com aviso imediato quando os campos coincidem.', 'Password confirmation during sign-up, with an instant match indicator.'],
    ['Endireite a foto do seu perfil.', 'Straighten your profile picture.'],
    ['Ajuste a inclinação da foto sem alterar o arquivo original.', 'Adjust your photo angle without changing the original file.'],
    ['Ajuste fino da foto', 'Fine tune your picture'],
    ['Escolha um ângulo, confira a prévia e salve para sincronizar com seu perfil.', 'Choose an angle, preview it, and save to sync it with your profile.'],
    ['A foto do perfil será compactada e sincronizada com sua conta. Fotos de evolução continuam apenas neste dispositivo.', 'Your profile picture will be compressed and synced with your account. Progress photos stay on this device.'],
    ['A foto do perfil é salva em alta resolução e sincronizada com sua conta. Fotos de evolução continuam apenas neste dispositivo. Para atualizar uma foto antiga, escolha o arquivo original novamente.', 'Profile pictures are saved at higher resolution and synced with your account. Progress photos stay on this device. To update an older photo, choose the original file again.'],
    ['Sincronizar agora', 'Sync now'],
    ['Sair', 'Sign out'],
    ['Abrir perfil e configurações', 'Open profile and settings'],
    ['Abrir o ELORA e entrar →', 'Open ELORA and sign in →'],
    ['E-mail confirmado!', 'Email confirmed!'],
    ['Esqueci minha senha', 'Forgot password'],
    ['E-mail da sua conta', 'Your account email'],
    ['Enviar link para redefinir senha', 'Send password reset link'],
    ['Voltar para entrar', 'Back to sign in'],
    ['Nova senha', 'New password'],
    ['Confirme a nova senha', 'Confirm your new password'],
    ['Salvar nova senha', 'Save new password'],
    ['Entrar como convidado', 'Continue as guest'],
    ['Como convidado, seus registros ficam somente neste dispositivo e não são enviados à nuvem. Fotos de evolução também são locais.', 'As a guest, your records stay on this device and are not uploaded. Progress photos also stay local.'],
    ['Sair do modo convidado', 'Exit guest mode'],
    ['Vamos começar', 'Let’s get started'],
    ['Seu próximo treino', 'Your next workout'],
    ['Nenhuma ficha cadastrada', 'No workout plans yet'],
    ['Crie sua primeira ficha para começar.', 'Create your first plan to get started.'],
    ['Visão geral', 'Overview'],
    ['Seu resumo', 'Your summary'],
    ['PESO ATUAL', 'CURRENT WEIGHT'],
    ['Última pesagem', 'Latest weigh-in'],
    ['TREINOS REGISTRADOS', 'WORKOUTS LOGGED'],
    ['Sessões concluídas', 'Completed sessions'],
    ['RECORDES PESSOAIS', 'PERSONAL RECORDS'],
    ['PRs registrados', 'Personal records'],
    ['FICHAS', 'PLANS'],
    ['Treinos cadastrados', 'Saved plans'],
    ['Consistência', 'Consistency'],
    ['Frequência de treino', 'Workout frequency'],
    ['Sem treino', 'No workouts'],
    ['1 treino', '1 workout'],
    ['Só cardio', 'Cardio only'],
    ['Treino + cardio', 'Workout + cardio'],
    ['12 meses', '12 months'],
    ['6 meses', '6 months'],
    ['1 mês', '1 month'],
    ['Semana', 'Week'],
    ['Memória', 'Highlights'],
    ['Último treino', 'Last workout'],
    ['Seu último treino aparecerá aqui.', 'Your last workout will appear here.'],
    ['Marcas pessoais', 'Personal bests'],
    ['Últimos recordes', 'Recent records'],
    ['Ver todos →', 'View all →'],
    ['Seus novos PRs aparecerão aqui automaticamente.', 'Your new personal records will appear here automatically.'],
    ['Organização', 'Organization'],
    ['Treinos', 'Workouts'],
    ['Monte sua rotina semanal com fichas para cada dia.', 'Build a weekly routine with a plan for each day.'],
    ['Rotinas', 'Routines'],
    ['Fichas', 'Plans'],
    ['Histórico', 'History'],
    ['Importar/Exportar', 'Import / Export'],
    ['Rotinas semanais', 'Weekly routines'],
    ['Organize suas divisões e encontre uma rotina pela busca.', 'Organize your training split and find a routine with search.'],
    ['＋ Criar treino semanal', '＋ Create weekly routine'],
    ['Minhas rotinas', 'My routines'],
    ['Geral', 'General'],
    ['Buscar rotina', 'Search routines'],
    ['Nome da rotina ou ficha…', 'Routine or plan name…'],
    ['Fichas de treino', 'Workout plans'],
    ['Cada ficha representa uma sessão individual.', 'Each plan represents one workout session.'],
    ['＋ Criar ficha', '＋ Create plan'],
    ['Minhas fichas', 'My plans'],
    ['Buscar ficha', 'Search plans'],
    ['Nome, foco ou exercício…', 'Name, focus, or exercise…'],
    ['Histórico de treinos', 'Workout history'],
    ['Abra uma sessão para comparar com o treino anterior da mesma ficha e rotina.', 'Open a session to compare it with the previous workout from the same plan and routine.'],
    ['Período selecionado', 'Selected period'],
    ['Buscar no histórico', 'Search history'],
    ['Nome do treino ou exercício…', 'Workout or exercise name…'],
    ['Trazer para o ELORA', 'Bring into ELORA'],
    ['Importar arquivo', 'Import file'],
    ['Escolha um arquivo de ficha ou rotina semanal exportado pelo ELORA.', 'Choose a workout plan or weekly routine file exported from ELORA.'],
    ['Escolha um arquivo para importar', 'Choose a file to import'],
    ['Ficha ou rotina semanal', 'Workout plan or weekly routine'],
    ['Selecionar arquivo', 'Choose file'],
    ['Você poderá conferir os dados antes de confirmar', 'You can review the data before confirming'],
    ['Arquivo reconhecido', 'File recognized'],
    ['Nome para salvar', 'Name to save'],
    ['Levar para outro dispositivo', 'Take to another device'],
    ['Exportar', 'Export'],
    ['Exporte uma ficha ou rotina. Backups completos ficam em Configurações.', 'Export a plan or routine. Full backups are in Settings.'],
    ['O que deseja exportar?', 'What would you like to export?'],
    ['Ficha', 'Plan'],
    ['Uma sessão', 'One session'],
    ['Rotina', 'Routine'],
    ['Semana completa', 'Full week'],
    ['Todos os dados', 'All data'],
    ['Escolha um item', 'Choose an item'],
    ['Selecione', 'Select'],
    ['Continuar', 'Continue'],
    ['Pronto para exportar.', 'Ready to export.'],
    ['Todos os dados', 'All data'],
    ['Backup completo', 'Full backup'],
    ['Leva fichas, rotina, treinos e dias ativos, cardio, consumo de água, foguinho, conquistas, medidas, peso e preferências para outro navegador.', 'Moves your plans, routines, workouts, activity days, cardio, water intake, streaks, achievements, measurements, weight, and preferences to another browser.'],
    ['Baixar backup completo', 'Download full backup'],
    ['Restaurar de um arquivo', 'Restore from a file'],
    ['Escolha um backup ou arraste até aqui', 'Choose a backup or drop it here'],
    ['Arquivo JSON · até 20 MB', 'JSON file · up to 20 MB'],
    ['Nenhum arquivo escolhido', 'No file selected'],
    ['Nenhum arquivo selecionado.', 'No file selected.'],
    ['A restauração substitui os dados deste navegador pelo conteúdo do backup.', 'Restoring replaces this browser’s data with the contents of the backup.'],
    ['Restaurar backup', 'Restore backup'],
    ['Escolha qualquer arquivo exportado pelo ELORA. Vamos identificar se é uma ficha, uma rotina semanal ou um backup completo.', 'Choose any file exported from ELORA. We will identify whether it is a plan, a weekly routine, or a full backup.'],
    ['Ficha, rotina semanal ou backup completo', 'Plan, weekly routine, or full backup'],
    ['Escolha o que deseja salvar. O backup inclui todos os seus dados.', 'Choose what to save. A backup includes all your data.'],
    ['Backup', 'Backup'],
    ['Compartilhar fichas', 'Share plans'],
    ['Importar ou exportar', 'Import or export'],
    ['Salve uma ficha em arquivo ou traga para cá uma ficha exportada do ELORA.', 'Save a plan to a file or import a plan exported from ELORA.'],
    ['Ficha para exportar', 'Plan to export'],
    ['Selecione uma ficha', 'Choose a plan'],
    ['Exportar ficha', 'Export plan'],
    ['Adicionar ficha', 'Add a plan'],
    ['Escolha um arquivo JSON de ficha exportado pelo ELORA.', 'Choose a plan JSON file exported from ELORA.'],
    ['Arquivo da ficha', 'Plan file'],
    ['Escolha uma ficha ou arraste até aqui', 'Choose a plan or drop it here'],
    ['Arquivo JSON · até 1 MB', 'JSON file · up to 1 MB'],
    ['Nome da ficha', 'Plan name'],
    ['Importar ficha', 'Import plan'],
    ['Compartilhar semana', 'Share a week'],
    ['Rotina completa', 'Full routine'],
    ['Exporte uma rotina com as fichas incluídas e os dias da semana já definidos.', 'Export a routine with its plans and assigned weekdays.'],
    ['Rotina para exportar', 'Routine to export'],
    ['Selecione uma rotina', 'Choose a routine'],
    ['Exportar rotina completa', 'Export full routine'],
    ['Adicionar rotina', 'Add a routine'],
    ['Importar semana completa', 'Import full week'],
    ['Selecione um arquivo de rotina ELORA para trazer as fichas e a distribuição semanal.', 'Choose an ELORA routine file to import its plans and weekly schedule.'],
    ['Arquivo da rotina', 'Routine file'],
    ['Escolha uma rotina ou arraste até aqui', 'Choose a routine or drop it here'],
    ['Arquivo JSON · até 2 MB', 'JSON file · up to 2 MB'],
    ['Nome da rotina', 'Routine name'],
    ['Importar rotina e fichas', 'Import routine and plans'],
    ['Voltar às rotinas', 'Back to routines'],
    ['Rotina semanal', 'Weekly routine'],
    ['Treino', 'Workout'],
    ['Fichas distribuídas durante a semana.', 'Plans scheduled throughout the week.'],
    ['Semana de treino', 'Training week'],
    ['Apagar rotina', 'Delete routine'],
    ['Desempenho', 'Performance'],
    ['Exercícios & PRs', 'Exercises & PRs'],
    ['Seus recordes são atualizados a partir das séries registradas.', 'Your records update from the sets you log.'],
    ['Recordes', 'Records'],
    ['Volume', 'Volume'],
    ['Biblioteca', 'Library'],
    ['Volume semanal', 'Weekly volume'],
    ['Compare o plano da rotina ativa com os treinos concluídos.', 'Compare the active routine plan with completed workouts.'],
    ['Planejado', 'Planned'],
    ['Concluído', 'Completed'],
    ['Indireto', 'Indirect'],
    ['← Semana anterior', '← Previous week'],
    ['Próxima →', 'Next →'],
    ['Mapa muscular', 'Muscle map'],
    ['Séries planejadas por semana, da sua rotina', 'Planned sets per week in your routine'],
    ['Menos', 'Less'],
    ['Mais', 'More'],
    ['Músculos principais contam uma série; os secundários usam o fator configurado em cada exercício.', 'Primary muscles count as one set; secondary muscles use the factor set for each exercise.'],
    ['Voltar', 'Back'],
    ['Histórico pessoal', 'Personal history'],
    ['Evolução do exercício', 'Exercise progress'],
    ['Exercício', 'Exercise'],
    ['Sua melhor série em cada sessão concluída.', 'Your best set from each completed session.'],
    ['Métrica', 'Metric'],
    ['Carga máxima (kg)', 'Maximum load (kg)'],
    ['1RM estimado (kg)', 'Estimated 1RM (kg)'],
    ['Músculos trabalhados', 'Muscles worked'],
    ['Conforme o volume configurado', 'Based on the configured volume'],
    ['Sem foco', 'No focus'],
    ['Direto', 'Direct'],
    ['Arraste sobre a linha para explorar o histórico', 'Drag across the line to explore your history'],
    ['Registre séries em um treino para ver sua evolução.', 'Log sets in a workout to see your progress.'],
    ['＋ Exercício', '＋ Exercise'],
    ['Buscar por exercício ou grupo muscular', 'Search exercises or muscle groups'],
    ['Acompanhamento', 'Tracking'],
    ['Sua evolução', 'Your progress'],
    ['Registre seu peso, medidas e acompanhe seu desempenho.', 'Log your weight and measurements and track your performance.'],
    ['Pesagem', 'Weight'],
    ['Medidas corporais', 'Body measurements'],
    ['PESO MAIS RECENTE', 'MOST RECENT WEIGHT'],
    ['＋ Registrar', '＋ Log'],
    ['↔ Arraste para percorrer o histórico · Toque nos pontos com foto para ampliar', '↔ Drag to browse history · Tap photo points to enlarge'],
    ['Adicione pelo menos duas pesagens para visualizar o gráfico.', 'Add at least two weigh-ins to see the chart.'],
    ['Histórico de pesagens', 'Weigh-in history'],
    ['Nenhuma pesagem registrada.', 'No weigh-ins yet.'],
    ['Primeira pesagem', 'First weigh-in'],
    ['Registre cada lado separadamente. Os valores são exibidos em centímetros.', 'Log each side separately. Values are shown in centimeters.'],
    ['Dicas para medir', 'Measurement tips'],
    ['Para comparar seus resultados com mais precisão:', 'For more accurate comparisons:'],
    ['Use sempre o mesmo ponto do corpo e mantenha a fita nivelada.', 'Use the same spot on your body and keep the tape level.'],
    ['Encoste a fita sem apertar a pele; mantenha a postura relaxada.', 'Keep the tape against your skin without tightening it; stay relaxed.'],
    ['Meça em condições parecidas, de preferência no mesmo horário.', 'Measure under similar conditions, preferably at the same time.'],
    ['Nos lados direito e esquerdo, use o mesmo ponto e a mesma posição dos braços.', 'Use the same spot and arm position on both sides.'],
    ['Anote cintura na altura do umbigo e registre sempre em centímetros.', 'Measure your waist at navel height and always record in centimeters.'],
    ['Nenhuma medida registrada.', 'No measurements yet.'],
    ['Exporte seus dados ou restaure um backup neste dispositivo.', 'Export your data or restore a backup on this device.'],
    ['Hábitos', 'Habits'],
    ['Acompanhe hidratação e o tempo das suas atividades.', 'Track hydration and activity time.'],
    ['ÁGUA HOJE', 'WATER TODAY'],
    ['Meta: 2500 ml', 'Goal: 2500 ml'],
    ['HISTÓRICO', 'HISTORY'],
    ['Consumo de água', 'Water intake'],
    ['Mês', 'Month'],
    ['Ano', 'Year'],
    ['Esta semana', 'This week'],
    ['Toque ou passe sobre as barras para ver cada dia.', 'Tap or hover over the bars to see each day.'],
    ['＋ 250 ml', '＋ 250 ml'],
    ['＋ 500 ml', '＋ 500 ml'],
    ['＋ 1 L', '＋ 1 L'],
    ['Quantidade personalizada (ml)', 'Custom amount (ml)'],
    ['Adicionar', 'Add'],
    ['Meta diária (ml)', 'Daily goal (ml)'],
    ['Salvar meta', 'Save goal'],
    ['CARDIO', 'CARDIO'],
    ['Tempo de cardio', 'Cardio time'],
    ['Toque ou passe sobre as barras para ver cada registro.', 'Tap or hover over the bars to see each entry.'],
    ['Registrar cardio', 'Log cardio'],
    ['Informe os minutos de cardio; sessões com cardio também entram no gráfico.', 'Enter your cardio minutes; workout sessions with cardio also appear on the chart.'],
    ['＋ 15 min', '＋ 15 min'],
    ['＋ 30 min', '＋ 30 min'],
    ['＋ 45 min', '＋ 45 min'],
    ['Duração personalizada (minutos)', 'Custom duration (minutes)'],
    ['Registrar', 'Log'],
    ['HOJE', 'TODAY'],
    ['Atividade registrada hoje', 'Activity logged today'],
    ['Voltar aos treinos', 'Back to workouts'],
    ['Editor de ficha', 'Plan editor'],
    ['Nova ficha', 'New plan'],
    ['Categoria da ficha', 'Plan category'],
    ['Observações (opcional)', 'Notes (optional)'],
    ['Cardio após a ficha (minutos)', 'Cardio after the plan (minutes)'],
    ['Vai aparecer como a última etapa do treino.', 'It will appear as the final step of the workout.'],
    ['Exercícios', 'Exercises'],
    ['＋ Adicionar', '＋ Add'],
    ['Salvar ficha', 'Save plan'],
    ['Apagar ficha', 'Delete plan'],
    ['Sair', 'Exit'],
    ['Sessão em andamento', 'Workout in progress'],
    ['← Voltar', '← Back'],
    ['Registrar série', 'Log set'],
    ['Próximo exercício', 'Next exercise'],
    ['O treino em andamento também fica salvo neste navegador. Se fechar a página, poderá continuar quando voltar.', 'Your workout in progress is saved in this browser. Close the page and pick up where you left off when you return.'],
    ['Exercícios do treino', 'Workout exercises'],
    ['Voltar ao início', 'Back to home'],
    ['Histórico de treino', 'Workout history'],
    ['Volume efetivo registrado neste treino', 'Effective volume logged in this workout'],
    ['Como foi o treino', 'How was the workout?'],
    ['Início', 'Home'],
    ['Configurações', 'Settings'],
    ['Preferências', 'Preferences'],
    ['Idioma, unidade de peso e seus dados em um só lugar.', 'Language, weight units, and your data in one place.'],
    ['Personalização', 'Personalization'],
    ['Idioma do aplicativo', 'App language'],
    ['Escolha como os textos aparecem no ELORA.', 'Choose the language used throughout ELORA.'],
    ['Português (Brasil)', 'Portuguese (Brazil)'],
    ['Unidade de peso', 'Weight unit'],
    ['Usada nas pesagens e nas cargas dos exercícios.', 'Used for weigh-ins and exercise loads.'],
    ['Seus dados', 'Your data'],
    ['Backups', 'Backups'],
    ['Exporte seus dados ou restaure um backup neste dispositivo.', 'Export your data or restore a backup on this device.'],
    ['Peso (kg)', 'Weight (kg)'],
    ['Peso (lb)', 'Weight (lb)'],
    ['Peso (lb)', 'Weight (lb)'],
    ['Registrar peso corporal', 'Log body weight'],
    ['Fotos opcionais', 'Optional photos'],
    ['Data', 'Date'],
    ['Cancelar', 'Cancel'],
    ['Salvar registro', 'Save entry'],
    ['Fechar', 'Close'],
    ['Ajustes', 'Settings'],
    ['RIR', 'RIR'],
    ['Repetições', 'Reps'],
    ['Selecionar RIR', 'Select RIR'],
    ['Usar RIR exato', 'Use exact RIR'],
    ['Falha', 'Failure'],
    ['Treino concluído', 'Workout complete'],
    ['Restaurar este backup?', 'Restore this backup?'],
    ['Os dados ELORA deste navegador serão substituídos pelos dados do arquivo. Esta ação não pode ser desfeita.', 'ELORA data in this browser will be replaced with the data in the file. This action cannot be undone.'],
    ['Atualizações anteriores', 'Previous updates'],
    ['Novidades e melhorias', 'New features and improvements'],
    ['Mascote sem empurrar o conteúdo.', 'Mascot no longer shifts content.'],
    ['Configurações para o seu jeito de treinar.', 'Settings for the way you train.'],
    ['Idioma em português ou inglês, unidade em kg ou lb e backups completos no novo menu.', 'Choose Portuguese or English, kg or lb, and manage full backups in the new menu.'],
    ['Novo menu Configurações', 'New Settings menu'],
    ['Idioma, unidade de peso e backup completo em um só lugar.', 'Language, weight units, and full backups in one place.'],
    ['Português, inglês, kg e lb', 'Portuguese, English, kg, and lb'],
    ['Os valores continuam protegidos e compatíveis nos backups existentes.', 'Your values remain protected and compatible with existing backups.'],
    ['Correção da versão 2.38.1', 'Version 2.38.1 fix'],
    ['O mascote dos botões “Ver mais” deixa de reservar espaço abaixo do botão e não empurra o conteúdo.', 'The mascot on “Show more” buttons no longer reserves space or shifts content.'],
    ['v2.39.0', 'v2.39.0'],
    ['kg', 'kg'],
    ['lb', 'lb'],
    ['cm', 'cm'],
    ['ml', 'ml'],
    ['min', 'min'],
    ['reps', 'reps'],
    ['Segunda-feira', 'Monday'],
    ['Terça-feira', 'Tuesday'],
    ['Quarta-feira', 'Wednesday'],
    ['Quinta-feira', 'Thursday'],
    ['Sexta-feira', 'Friday'],
    ['Sábado', 'Saturday'],
    ['Domingo', 'Sunday']
  ]);
  [
    ['0 de 0 concluídos', '0 of 0 completed'],
    ['Exercício salvo', 'Exercise saved'],
    ['Data indisponível', 'Date unavailable'],
    ['Duração indisponível', 'Duration unavailable'],
    ['Ainda não há treinos concluídos', 'No completed workouts yet'],
    ['Tente ajustar o período ou a busca.', 'Try adjusting the date range or search.'],
    ['Quando você concluir uma sessão, ela aparecerá aqui.', 'Once you complete a session, it will appear here.'],
    ['Mova fichas para esta categoria pelo botão em cada cartão.', 'Move plans to this category using the button on each card.'],
    ['Mova rotinas para esta categoria pelo botão em cada cartão.', 'Move routines to this category using the button on each card.'],
    ['Trocar exercício', 'Swap exercise'],
    ['Digite ou escolha um exercício', 'Type or choose an exercise'],
    ['Escolha pelo menos um músculo principal.', 'Choose at least one primary muscle.'],
    ['Novo exercício definido na ficha.', 'New exercise added to the plan.'],
    ['Adicionar exercício à ficha', 'Add exercise to plan'],
    ['Adicione pelo menos um exercício.', 'Add at least one exercise.'],
    ['Adicione pelo menos um exercício antes de iniciar esta ficha.', 'Add at least one exercise before starting this plan.'],
    ['Este exercício não está ligado a uma ficha; só é possível trocar neste treino.', 'This exercise is not linked to a plan; it can only be changed for this workout.'],
    ['Trocar exercício do treino', 'Swap workout exercise'],
    ['A troca vale só para este treino; sua ficha permanece igual.', 'This change applies to this workout only; your plan stays the same.'],
    ['A ficha será atualizada para os próximos treinos e continuará editável.', 'The plan will be updated for future workouts and remain editable.'],
    ['Esse já é o exercício atual.', 'This is already the current exercise.'],
    ['Trocar o exercício vai apagar os valores ainda não registrados nesta série. Continuar?', 'Changing the exercise will clear values not yet logged for this set. Continue?'],
    ['Esta troca não está ligada a um exercício da ficha. Escolha a troca temporária.', 'This change is not linked to a plan exercise. Choose the temporary option.'],
    ['Não concluído', 'Not completed'],
    ['Sem histórico anterior', 'No previous history'],
    ['Não registrado na última sessão', 'Not logged in the last session'],
    ['Preparatória 1', 'Warm-up 1'],
    ['Preparatória 2', 'Warm-up 2'],
    ['Percentual da última preparatória', 'Final warm-up percentage'],
    ['Ajustar número de séries', 'Adjust set count'],
    ['Registrar última série', 'Log final set'],
    ['Próximo exercício →', 'Next exercise →'],
    ['Você apareceu por si. Isso já é uma vitória.', 'You showed up for yourself. That is already a win.'],
    ['Cada sessão constrói uma versão mais forte de você.', 'Every session builds a stronger version of you.'],
    ['O progresso acontece repetição por repetição.', 'Progress happens one rep at a time.'],
    ['Feito com presença vale mais que perfeito.', 'Showing up matters more than being perfect.'],
    ['Seu esforço de hoje é cuidado com o seu futuro.', 'Today’s effort is care for your future.'],
    ['A constância transforma pequenos passos em grandes mudanças.', 'Consistency turns small steps into big changes.'],
    ['Força também é respeitar o seu ritmo.', 'Strength also means respecting your pace.'],
    ['Mais uma sessão somada à pessoa que você está construindo.', 'One more session added to the person you are becoming.'],
    ['Um treino de cada vez. Você está no caminho.', 'One workout at a time. You are on your way.'],
    ['A melhor comparação é com quem você era ontem.', 'The best comparison is with who you were yesterday.'],
    ['Disciplina é continuar voltando, do seu jeito.', 'Discipline is continuing to show up, your way.'],
    ['Você terminou. Respire, reconheça e siga em frente.', 'You finished. Breathe, take it in, and keep going.'],
    ['A sua jornada é sua: respeite o ritmo e celebre o passo.', 'Your journey is yours: respect your pace and celebrate each step.'],
    ['Você não precisa provar nada; só continuar fazendo por você.', 'You do not have to prove anything; just keep doing this for yourself.'],
    ['Um dia de cada vez também é uma grande estratégia.', 'One day at a time is a powerful strategy too.'],
    ['A energia que você colocou hoje volta em confiança amanhã.', 'The energy you put in today becomes confidence tomorrow.'],
    ['O importante foi começar, permanecer e concluir.', 'What matters is that you started, stayed, and finished.'],
    ['Seu esforço tem valor mesmo quando ninguém está vendo.', 'Your effort matters even when no one sees it.'],
    ['Você está criando hábitos que sustentam seus objetivos.', 'You are building habits that support your goals.'],
    ['Cada repetição foi uma escolha a favor de si.', 'Every rep was a choice in your favor.'],
    ['A pausa também faz parte do progresso. Bom trabalho por hoje.', 'Rest is part of progress too. Good work today.'],
    ['Você avançou no seu próprio compasso. Isso é suficiente.', 'You moved forward at your own pace. That is enough.'],
    ['Mais uma página escrita na sua história de força.', 'Another page added to your story of strength.'],
    ['Exercício concluído · próximo passo liberado', 'Exercise complete · next step unlocked'],
    ['Sair desta sessão? O progresso continuará salvo para retomar depois.', 'Leave this workout? Your progress will be saved so you can resume later.'],
    ['Grupo muscular não definido', 'Muscle group not set'],
    ['Nenhum exercício cadastrado.', 'No exercises saved yet.'],
    ['Biblioteca de exercícios', 'Exercise library'],
    ['Adicione exercícios à biblioteca para começar.', 'Add exercises to your library to get started.'],
    ['Escolher exercício', 'Choose exercise'],
    ['Editar exercício', 'Edit exercise'],
    ['Já existe um exercício com esse nome.', 'An exercise with this name already exists.'],
    ['Exercício atualizado.', 'Exercise updated.'],
    ['Crie uma ficha antes de adicionar exercícios.', 'Create a plan before adding exercises.'],
    ['Exercício adicionado à ficha.', 'Exercise added to plan.'],
    ['Apagar exercício?', 'Delete exercise?'],
    ['Exercício apagado. O histórico concluído foi mantido.', 'Exercise deleted. Completed workout history was kept.'],
    ['Novo exercício', 'New exercise'],
    ['Exercício adicionado.', 'Exercise added.'],
    ['Gráfico interativo. Use as setas para explorar os registros.', 'Interactive chart. Use the arrow keys to browse entries.'],
    ['Ainda não há sessões concluídas com séries registradas para este exercício.', 'There are no completed sessions with logged sets for this exercise yet.'],
    ['Esse é o primeiro registro. Conclua outras sessões para ver a evolução.', 'This is the first entry. Complete more sessions to see your progress.'],
    ['Informe um peso válido.', 'Enter a valid weight.'],
    ['Pesagem registrada e página inicial atualizada.', 'Weigh-in saved and home page updated.'],
    ['Sem alteração', 'No change'],
    ['Ainda não há medidas registradas para esta área.', 'There are no measurements for this area yet.'],
    ['Sem mudança', 'No change'],
    ['Área única', 'Single measurement'],
    ['Última medida', 'Latest measurement'],
    ['O ponto e a linha tracejada marcam o valor atual; a curva aparece após a próxima pesagem.', 'The point and dashed line show the current value; the curve appears after your next weigh-in.'],
    ['Linha tracejada: valor atual · a curva aparece após a próxima pesagem.', 'Dashed line: current value · the curve appears after your next weigh-in.'],
    ['Este arquivo não é um backup completo ELORA reconhecido.', 'This is not a recognized ELORA full backup.'],
    ['O backup não contém fichas, rotinas e sessões válidas.', 'The backup does not contain valid plans, routines, and sessions.'],
    ['A sessão em andamento está inválida.', 'The active workout is invalid.'],
    ['Não foi possível restaurar. O armazenamento do navegador pode estar cheio; seus dados atuais foram preservados.', 'Could not restore. Browser storage may be full; your current data has been preserved.'],
    ['Este arquivo não é uma ficha ELORA reconhecida.', 'This is not a recognized ELORA plan file.'],
    ['A ficha precisa ter nome e entre 1 e 100 exercícios.', 'The plan must have a name and between 1 and 100 exercises.'],
    ['Já existe uma ficha com esse nome. Escolha outro.', 'A plan with this name already exists. Choose another.'],
    ['Este arquivo não é uma rotina semanal ELORA reconhecida.', 'This is not a recognized ELORA weekly routine.'],
    ['A rotina precisa ter nome, sete dias e até sete fichas.', 'The routine needs a name, seven days, and up to seven plans.'],
    ['Há uma ficha com identificador inválido ou repetido.', 'A plan has a missing or duplicate ID.'],
    ['Não foi possível ler o JSON. Selecione um arquivo de rotina exportado pelo ELORA.', 'Could not read the JSON. Choose a routine file exported from ELORA.'],
    ['Já existe uma rotina com esse nome. Escolha outro.', 'A routine with this name already exists. Choose another.'],
    ['Tempo previsto atingido. O cronômetro continua até você encerrar.', 'Target time reached. The timer will keep running until you stop it.'],
    ['Última etapa da ficha · cardio', 'Final step of the plan · cardio'],
    ['Há uma sessão em andamento. Retome ou conclua antes de iniciar outro cardio.', 'A workout is in progress. Resume or finish it before starting another cardio session.'],
    ['Voltar ao histórico', 'Back to history'],
    ['Não encontrei esse treino no histórico.', 'Could not find this workout in history.'],
    ['Não iniciado', 'Not started'],
    ['Repetições em reserva', 'Reps in reserve'],
    ['Atualizações anteriores', 'Previous updates'],
    ['Este navegador não oferece armazenamento local de fotos.', 'This browser does not support local photo storage.'],
    ['Não foi possível abrir o armazenamento local.', 'Could not open local storage.'],
    ['Não foi possível preparar a imagem.', 'Could not prepare the image.'],
    ['Não foi possível abrir esta imagem. Tente uma foto em JPG ou PNG.', 'Could not open this image. Try a JPG or PNG photo.'],
    ['Não foi possível salvar as fotos. Tente novamente.', 'Could not save the photos. Please try again.'],
    ['Excluir esta foto? A pesagem será mantida.', 'Delete this photo? The weigh-in will be kept.'],
    ['Foto excluída do dispositivo.', 'Photo deleted from this device.'],
    ['Não foi possível excluir a foto.', 'Could not delete the photo.'],
    ['Armazenamento local indisponível.', 'Local storage is unavailable.'],
    ['Não foi possível acessar a foto.', 'Could not access the photo.'],
    ['Foto disponível no ponto do gráfico', 'Photo available at this chart point'],
    ['Foto disponível no gráfico', 'Photo available on the chart'],
    ['Esta pesagem não tem foto.', 'This weigh-in has no photo.'],
    ['As fotos não estão disponíveis neste dispositivo.', 'Photos are not available on this device.'],
    ['As prévias estão desfocadas. Toque em uma para revelar.', 'Previews are blurred. Tap one to reveal it.'],
    ['Não foi possível abrir as fotos neste dispositivo.', 'Could not open photos on this device.'],
    ['Ocultar atualizações anteriores', 'Hide previous updates'],
    ['Novidade da versão', 'New in version'],
    ['Correção da versão', 'Fix in version'],
    ['Peito', 'Chest'],
    ['Costas', 'Back'],
    ['Ombros', 'Shoulders'],
    ['Bíceps', 'Biceps'],
    ['Tríceps', 'Triceps'],
    ['Quadríceps', 'Quads'],
    ['Posteriores de coxa', 'Hamstrings'],
    ['Glúteos', 'Glutes'],
    ['Panturrilhas', 'Calves'],
    ['Antebraços', 'Forearms'],
    ['Abdômen', 'Abs'],
    ['Adutores', 'Adductors'],
    ['Navegação principal', 'Main navigation'],
    ['Símbolo ELORA', 'ELORA symbol'],
    ['Fechar gráfico', 'Close chart'],
    ['Ativar modo claro', 'Turn on light mode'],
    ['Ativar modo escuro', 'Turn on dark mode'],
    ['Registrar peso corporal', 'Log body weight'],
    ['Editar peso', 'Edit weight'],
    ['Excluir esta pesagem', 'Delete this weigh-in'],
    ['Conheça o ELORA', 'About ELORA'],
    ['Feito com apoio do Codex', 'Made with Codex support'],
    ['Tema do aplicativo', 'App theme'],
    ['Alterne entre a aparência clara e escura.', 'Switch between light and dark appearance.'],
    ['Modo escuro', 'Dark mode'],
    ['Tamanho do texto', 'Text size'],
    ['Ajuste o tamanho dos textos em todo o aplicativo.', 'Adjust text size across the app.'],
    ['Importar, exportar e backups', 'Import, export, and backups'],
    ['Use o painel existente para importar arquivos, compartilhar fichas e rotinas ou gerar um backup completo.', 'Use the existing panel to import files, share plans and routines, or create a full backup.'],
    ['Configurações no cabeçalho, com tudo no lugar certo.', 'Settings in the header, with everything in the right place.'],
    ['Acesse Configurações pelo cabeçalho, mude o tema por lá e use o painel de importação e exportação que já existia.', 'Open Settings from the header, change the theme there, and use the existing import and export panel.'],
    ['Acesso no cabeçalho', 'Header access'],
    ['Configurações sai da barra inferior e substitui o botão de tema.', 'Settings moves out of the bottom bar and replaces the theme button.'],
    ['Painel existente de importação e exportação', 'Existing import and export panel'],
    ['O seletor de backup completo fica junto das demais opções, e o tema passa para Configurações.', 'The full backup option stays with the other choices, and the theme control moves to Settings.'],
    ['Mais controle sobre a aparência do app.', 'More control over the app’s appearance.'],
    ['Agora você pode escolher o idioma, ajustar o tema com um novo controle e aumentar os textos.', 'Choose your language, switch themes with a new control, and make text larger.'],
    ['Idioma sem menu do navegador', 'A language picker that matches ELORA'],
    ['Textos de busca em inglês', 'Search fields translated into English'],
    ['Tema e tamanho do texto', 'Theme and text size'],
    ['O seletor de idioma agora combina com a interface e as buscas também mudam para inglês.', 'The language picker now matches the interface, and search fields switch to English too.'],
    ['Os campos de busca das rotinas, fichas e histórico também acompanham o idioma selecionado.', 'Search fields in routines, plans, and history now follow the selected language too.'],
    ['O controle de tema ganhou um novo visual, com a transição de luz recolhendo para o botão.', 'The theme switch has a new look, with the light transition retreating into the toggle.'],
    ['Escolha entre 15, 16 e 18 px para os textos do aplicativo.', 'Choose 15, 16, or 18 px for app text.'],
    ['Tema e Configurações com a cara do ELORA.', 'Theme and Settings, styled for ELORA.'],
    ['O controle de tema agora usa a paleta azul e coral do app, e o botão de Configurações ganhou mais presença no cabeçalho.', 'The theme switch now uses the app’s navy and coral palette, and the Settings button stands out more clearly in the header.'],
    ['Paleta azul e coral', 'Navy and coral palette'],
    ['Ícone de Configurações', 'Settings icon'],
    ['O botão de tema agora combina com a identidade visual do ELORA.', 'The theme switch now matches ELORA’s visual identity.'],
    ['O ícone de Configurações ficou maior, mais nítido e alinhado ao cabeçalho.', 'The Settings icon is larger, clearer, and aligned with the header.'],
    ['Configurações mais claras de acessar.', 'Settings are easier to recognize.'],
    ['O ícone de Configurações agora usa um desenho simples de ajustes, mais fácil de reconhecer no cabeçalho.', 'The Settings icon now uses a simple adjustment symbol that is easier to recognize in the header.'],
    ['Ícone de ajustes', 'Adjustment sliders'],
    ['O botão do cabeçalho ganhou linhas mais simples e fáceis de identificar.', 'The header button now has simpler lines that are easier to identify.'],
    ['Ícone de Configurações redesenhado com controles deslizantes para ficar mais simples e legível.', 'Redesigned the Settings icon with sliders for a simpler, clearer look.'],
    ['Zona de risco', 'Danger zone'],
    ['Apagar todos os dados', 'Delete all data'],
    ['Isso apaga permanentemente todas as informações salvas neste navegador, incluindo seus treinos, histórico, progresso, hábitos, fotos e preferências. Não é possível desfazer.', 'This permanently deletes all information saved in this browser, including workouts, history, progress, habits, photos, and preferences. This cannot be undone.'],
    ['Entendo que essa ação é irreversível e quero apagar todos os meus dados.', 'I understand this action is irreversible and want to delete all my data.'],
    ['Apagar tudo de vez', 'Delete everything permanently'],
    ['Apagando dados…', 'Deleting data…'],
    ['Não foi possível apagar os dados. Tente novamente.', 'Could not delete the data. Please try again.'],
    ['Novidade da versão 2.41.0', 'New feature in version 2.41.0'],
    ['Apague todos os seus dados quando quiser recomeçar.', 'Delete all your data whenever you want a fresh start.'],
    ['Apague seus dados quando quiser recomeçar.', 'Delete your data whenever you want a fresh start.'],
    ['Uma nova opção em Configurações remove seus dados locais após uma confirmação clara.', 'A new Settings option removes your local data after a clear confirmation.'],
    ['Apagar os dados do ELORA', 'Delete ELORA data'],
    ['A nova área de risco permite apagar dados salvos no navegador com checkbox e confirmação.', 'The new danger zone lets you delete browser data using a checkbox and confirmation.'],
    ['Nova área de risco em Configurações: checkbox obrigatório e botão para apagar os dados locais, incluindo fotos.', 'New Settings danger zone: a required checkbox and button to erase local data, including photos.'],
    ['Configurações reorganizadas para o computador.', 'Settings layout refined for desktop.'],
    ['As seções agora têm larguras alinhadas e o menu fica no cabeçalho, sem cobrir o conteúdo.', 'Sections now share aligned widths, and navigation sits in the header without covering content.'],
    ['Seções alinhadas', 'Aligned sections'],
    ['Navegação no cabeçalho', 'Header navigation'],
    ['As seções de Configurações agora compartilham a mesma largura no computador.', 'Settings sections now share the same width on desktop.'],
    ['No computador, a navegação foi para o cabeçalho e não cobre mais o conteúdo.', 'On desktop, navigation moved to the header and no longer covers content.'],
    ['Correção da versão 2.41.1', 'Version 2.41.1 fix'],
    ['Tab bar restaurada no PC.', 'Desktop tab bar restored.'],
    ['A navegação voltou para a barra inferior; o card de apagamento ganhou texto e botão maiores.', 'Navigation returned to the bottom bar, and the deletion card now has larger text and a larger button.'],
    ['Barra inferior', 'Bottom navigation'],
    ['Texto e botão maiores', 'Larger text and button'],
    ['A tab bar no computador voltou ao rodapé, sem os atalhos soltos no cabeçalho.', 'The desktop tab bar is back at the bottom, instead of loose shortcuts in the header.'],
    ['O card de apagamento agora tem texto maior, checkbox mais limpo e botão ampliado.', 'The deletion card now has larger text, a cleaner checkbox, and a larger button.'],
    ['Correção da versão 2.41.2', 'Version 2.41.2 fix'],
    ['Botão de apagar em largura total.', 'Full-width delete button.'],
    ['O botão agora ocupa toda a largura do card, com o checkbox quadrado e alinhado ao texto.', 'The button now spans the card, and the square checkbox aligns with its label.'],
    ['Largura total', 'Full width'],
    ['Checkbox quadrado', 'Square checkbox'],
    ['O botão de apagar ocupa toda a largura disponível.', 'The delete button spans the available width.'],
    ['O checkbox ficou quadrado e alinhado com a confirmação.', 'The checkbox is square and aligned with the confirmation.'],
    ['Correção da versão 2.41.3', 'Version 2.41.3 fix'],
    ['Painéis alinhados no desktop.', 'Desktop panels aligned.'],
    ['Importar e Exportar agora terminam na mesma linha, com a área de arquivo e o status alinhados.', 'Import and Export now end on the same line, with the file area and status aligned.'],
    ['Painéis nivelados', 'Even-height panels'],
    ['Área de arquivo e status alinhados', 'File area and status aligned'],
    ['Os painéis de Importar e Exportar agora têm a mesma altura no computador.', 'The Import and Export panels now have the same height on desktop.'],
    ['A área de arquivo e o status de exportação também se alinham na base.', 'The file area and export status also line up at the bottom.'],
    ['Correção da versão 2.41.4', 'Version 2.41.4 fix'],
    ['Página do ELORA com novo visual.', 'A fresh new look for ELORA.'],
    ['A apresentação do app ficou mais clara, com uma prévia da tela de treino e acesso direto para começar.', 'The app is easier to explore, with a workout preview and a direct way to get started.'],
    ['Prévia da ficha de treino', 'Workout preview'],
    ['Veja como fichas, rotina semanal e registros aparecem no ELORA.', 'See how workout plans, weekly routines, and logs appear in ELORA.'],
    ['Página renovada', 'Page refreshed'],
    ['Apresentação mais clara em computador e celular.', 'A clearer presentation on desktop and mobile.'],
    ['Novidade da versão 2.42.0', 'Version 2.42.0 feature'],
    ['Página do ELORA reformulada com prévia da interface, recursos e acesso direto ao app.', 'ELORA page refreshed with an interface preview, product features, and a direct link to the app.'],
    ['O mascote agora está em movimento.', 'The mascot is now in motion.'],
    ['A página do ELORA ganhou sua animação, mantendo a imagem estática em dispositivos que reduzem movimentos.', 'The ELORA page now uses your animation and keeps the static image for devices that reduce motion.'],
    ['Animação do mascote', 'Mascot animation'],
    ['O vídeo substitui a imagem estática na página de apresentação.', 'The video replaces the static image on the presentation page.'],
    ['Movimento respeitado', 'Reduced motion respected'],
    ['A imagem original aparece quando o dispositivo reduz animações.', 'The original image appears when the device reduces motion.'],
    ['Novidade da versão 2.43.0', 'Version 2.43.0 feature'],
    ['A animação do mascote foi adicionada à página de apresentação do ELORA.', 'The mascot animation was added to the ELORA presentation page.'],
    ['2 melhorias', '2 improvements'],
    ['Anotações salvas para a próxima sessão.', 'Notes saved for the next workout.'],
    ['Os lembretes agora acompanham cada exercício entre os treinos e reaparecem quando você o escolhe novamente.', 'Reminders now follow each exercise between workouts and return when you select it again.'],
    ['Entre sessões', 'Between sessions'],
    ['As anotações ficam guardadas por exercício para os próximos treinos.', 'Notes are saved per exercise for future workouts.'],
    ['Troca de exercício', 'Exercise switch'],
    ['O ELORA recupera a anotação já salva para o exercício escolhido.', 'ELORA restores the note saved for the selected exercise.'],
    ['Correção da versão 2.43.1', 'Version 2.43.1 fix'],
    ['Sobre o app', 'About the app'],
    ['Notas de atualização', 'Release notes'],
    ['Novidades e correções', 'Features and fixes'],
    ['Consulte o histórico completo das versões do ELORA.', 'Browse the full ELORA release history.'],
    ['Ver histórico', 'View history'],
    ['Notas de atualização nas Configurações.', 'Release notes in Settings.'],
    ['Agora você pode abrir o histórico completo de novidades e correções diretamente em Configurações.', 'You can now open the full history of features and fixes directly in Settings.'],
    ['Acesso direto', 'Direct access'],
    ['Consulte o histórico de versões sempre que quiser.', 'Browse release notes whenever you want.'],
    ['Novidade da versão 2.44.0', 'Version 2.44.0 feature'],
    ['Notas de atualização alinhadas.', 'Release notes aligned.'],
    ['A seção em Configurações agora acompanha a largura das outras áreas, com um botão mais compacto.', 'The Settings section now matches the width of other areas, with a more compact button.'],
    ['Layout ajustado', 'Layout refined'],
    ['O histórico agora fica alinhado e mais fácil de consultar.', 'The history is now aligned and easier to browse.'],
    ['Correção da versão 2.44.1', 'Version 2.44.1 fix'],
    ['Largura da seção de notas alinhada às outras áreas de Configurações e botão de histórico reduzido.', 'The release notes section now matches other Settings areas, and its history button is more compact.'],
    ['Acesso às notas de atualização adicionado às Configurações, com o histórico completo de novidades e correções.', 'Release notes are now available in Settings, with the full history of features and fixes.'],
    ['Anotações mantidas entre sessões e organizadas pelo nome do exercício.', 'Notes now persist between sessions and are stored by exercise name.'],
    ['Ao trocar, o ELORA recupera a anotação já salva para o exercício escolhido.', 'When you switch, ELORA restores the note saved for the selected exercise.'],
    ['Página inicial e app com novos endereços.', 'The home page and app now have separate addresses.'],
    ['A página inicial apresenta o ELORA, e o app está em app.html. Seus dados continuam salvos no mesmo navegador.', 'The home page introduces ELORA, and the app is now at app.html. Your data remains saved in the same browser.'],
    ['Nova página inicial', 'New home page'],
    ['A página inicial ganhou uma demonstração interativa; o app mantém seus dados no mesmo navegador.', 'The home page now includes an interactive demo; your app data stays in the same browser.'],
    ['Novidade da versão 3.0.0', 'Version 3.0.0 feature'],
    ['Página inicial para o ELORA', 'A new ELORA home page'],
    ['A página inicial apresenta o ELORA e uma demonstração interativa. O app fica em app.html, com seus dados preservados no mesmo navegador.', 'The home page introduces ELORA with an interactive demo. The app lives at app.html, and your data stays in the same browser.'],
    ['Novidade da versão 3.0.1', 'Version 3.0.1 fix'],
    ['Visual do SEO alinhado às referências.', 'SEO visuals aligned with the references.'],
    ['A página de apresentação voltou à paleta preta e coral; o app e seus dados seguem no mesmo lugar.', 'The presentation page is back to its black and coral palette; the app and its data stay in the same place.'],
    ['Estética restaurada', 'Original look restored'],
    ['A página de apresentação voltou às cores das referências, mantendo a demonstração e o app em app.html.', 'The presentation page is back to the reference colors, keeping the demo and the app at app.html.'],
    ['Correção da versão 3.0.2', 'Version 3.0.2 fix'],
    ['Escala e espaçamento do SEO ajustados.', 'SEO scale and spacing refined.'],
    ['O conteúdo e a tipografia do SEO agora ocupam melhor a tela no desktop.', 'The SEO content and typography now use the desktop space better.'],
    ['Layout ampliado', 'Layout enlarged'],
    ['Área de conteúdo, títulos, controles e espaçamentos ajustados para acompanhar melhor a referência.', 'Content width, type, controls, and spacing adjusted to better match the reference.'],
    ['Correção da versão 3.0.3', 'Version 3.0.3 fix'],
    ['Correção da versão 3.0.4', 'Version 3.0.4 fix'],
    ['Correção da versão 3.0.5', 'Version 3.0.5 fix'],
    ['Escala do SEO compactada.', 'SEO layout made more compact.'],
    ['A tipografia e os espaços entre seções foram reduzidos para acompanhar melhor as referências.', 'Typography and section spacing were reduced to better match the references.'],
    ['Página mais compacta', 'More compact page'],
    ['Textos, botões, cartões e espaços entre seções reduzidos no desktop.', 'Text, buttons, cards, and section spacing reduced on desktop.'],
    ['Escala e espaçamento do SEO ajustados.', 'SEO scale and spacing refined.'],
    ['Os tamanhos de texto e os espaços entre seções agora acompanham melhor as referências nas telas desktop.', 'Text sizes and section spacing now better match the references on desktop.'],
    ['Tipografia e espaçamento refinados', 'Typography and spacing refined'],
    ['Conteúdo, tipografia e respiro entre seções ajustados para telas largas e intermediárias.', 'Content, type, and section spacing refined for wide and intermediate screens.'],
    ['Composição do SEO refinada.', 'SEO composition refined.'],
    ['O layout amplo ganhou textos maiores e o título se mantém em duas linhas em telas intermediárias.', 'The wide layout uses larger type, and the title stays on two lines at intermediate widths.'],
    ['Título e proporções ajustados', 'Title and proportions refined'],
    ['Ajustamos a largura, os tamanhos de texto e o brilho de fundo para evitar rolagem horizontal.', 'Content width, text sizes, and the background glow were adjusted to prevent horizontal scrolling.'],
    ['Conta e sincronização', 'Account and sync'],
    ['Seus dados, nos seus dispositivos', 'Your data, across your devices'],
    ['Use o ELORA sem conta. Ao entrar, seus registros são mesclados e sincronizados quando houver internet.', 'Use ELORA without an account. Sign in to merge and sync your records when you are online.'],
    ['CONTA ELORA', 'ELORA ACCOUNT'],
    ['Somente neste dispositivo', 'This device only'],
    ['Fichas, rotinas, treinos, hábitos e preferências ficam disponíveis offline. Entre para manter esses dados sincronizados entre dispositivos.', 'Plans, routines, workouts, habits, and preferences stay available offline. Sign in to sync them across devices.'],
    ['Continuar com Google', 'Continue with Google'],
    ['ou use e-mail', 'or use email'],
    ['E-mail', 'Email'],
    ['Senha', 'Password'],
    ['Entrar', 'Sign in'],
    ['Criar conta', 'Create account'],
    ['Sincronizar agora', 'Sync now'],
    ['Sair da conta', 'Sign out'],
    ['A conta é opcional. Para ativar a sincronização, conecte este app ao seu projeto Supabase.', 'An account is optional. Connect this app to your Supabase project to enable sync.'],
    ['Sem conexão: o app continua funcionando e guarda as alterações neste dispositivo.', 'Offline: the app keeps working and saves changes on this device.'],
    ['As fotos de evolução ficam somente neste dispositivo e nunca são enviadas à nuvem.', 'Progress photos stay on this device and are never uploaded to the cloud.'],
    ['Apagar também a cópia na nuvem desta conta.', 'Also delete this account’s cloud copy.'],
    ['Conta opcional e sincronização offline-first.', 'Optional account and offline-first sync.'],
    ['Entre com Google ou e-mail para sincronizar seus dados entre dispositivos; o uso local continua disponível sem internet.', 'Sign in with Google or email to sync your data across devices; local use remains available offline.'],
    ['Conta opcional', 'Optional account'],
    ['Entre com Google ou e-mail para sincronizar seus registros na nuvem. O app continua funcionando offline.', 'Sign in with Google or email to sync your records to the cloud. The app keeps working offline.'],
    ['Dados mesclados com segurança', 'Records merged safely'],
    ['Fichas, rotinas, histórico e progresso sincronizam por registro; as fotos de evolução permanecem no dispositivo.', 'Plans, routines, history, and progress sync record by record; progress photos stay on this device.'],
    ['Preferências e exclusão da nuvem', 'Preferences and cloud deletion'],
    ['Idioma, unidade, tamanho do texto e tema acompanham a conta. Você pode apagar a cópia na nuvem em Configurações.', 'Language, units, text size, and theme sync with your account. You can delete the cloud copy in Settings.'],
    ['Novidade da versão 3.1.0', 'Version 3.1.0 feature'],
    ['3 melhorias', '3 improvements'],
    ['Conta criada. Confirme o e-mail enviado para entrar.', 'Account created. Confirm the email we sent to sign in.'],
    ['Conta conectada', 'Account connected'],
    ['Sincronizando seus dados…', 'Syncing your data…'],
    ['Dados sincronizados.', 'Your data is synced.'],
    ['Pendente de envio', 'Waiting to sync'],
    ['Modo offline', 'Offline mode'],
    ['Apagando dados…', 'Deleting data…'],
    ['Apagar tudo de vez', 'Delete all data permanently']
  ].forEach(([pt, en]) => english.set(pt, en));
  const portuguese = new Map([...english].map(([pt, en]) => [en, pt]));
  const textCache = new WeakMap();
  const attrCache = new WeakMap();
  const unitPattern = /(-?\d[\d.,]*)\s*kg\b/gi;

  function formatVisibleMasses(text) {
    const unit = state.settings.weightUnit;
    let output = String(text).replace(unitPattern, (match, raw) => {
      if (unit !== 'lb') return `${raw} kg`;
      const normalized = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : (/^-?\d{1,3}(?:\.\d{3})+$/.test(raw) ? raw.replace(/\./g, '') : raw);
      const number = Number(normalized);
      if (!Number.isFinite(number)) return match;
      const converted = new Intl.NumberFormat(window.eloraLocale(), { maximumFractionDigits: 2 }).format(number * LB_PER_KG);
      return `${converted} lb`;
    });
    return unit === 'lb' ? output.replace(/\bkg\b/gi, 'lb') : output;
  }
  function localized(source, element) {
    let output = state.settings.language === 'en' ? (english.get(source) || source) : (portuguese.get(source) || source);
    if (state.settings.weightUnit === 'lb' && element?.closest?.('.settings-unit-choice')) return output;
    output = formatVisibleMasses(output);
    if (state.settings.language === 'en') {
      output = output.replace(/^(\d+) de (\d+) concluídos?$/, '$1 of $2 completed');
      output = output.replace(/^(\d+) treino(s?)$/, '$1 workout$2');
      output = output.replace(/^De (.+) para (.+) (kg|lb)$/, 'From $1 to $2 $3');
      output = output.replace(/^Novidade da versão (.+)$/, 'New feature in version $1');
      output = output.replace(/^Correção da versão (.+)$/, 'Fix in version $1');
      output = output.replace(/^(\d+) ajustes?$/, '$1 updates');
      output = output.replace(/^(\d+) melhorias?$/, '$1 improvements');
      output = output.replace(/^Ainda não há treinos registrados para (.+)$/, 'No workouts logged for $1 yet.');
    }
    return output;
  }
  function renderTextNode(node) {
    if (!node || !node.nodeValue.trim() || !node.parentElement?.closest('body') || node.parentElement.closest('script,style,noscript,svg,textarea,.settings-language-picker')) return;
    let record = textCache.get(node);
    if (!record || node.nodeValue !== record.output) {
      let source = node.nodeValue;
      if (state.settings.language === 'pt-BR' && portuguese.has(source.trim())) source = source.slice(0, source.indexOf(source.trim())) + portuguese.get(source.trim()) + source.slice(source.indexOf(source.trim()) + source.trim().length);
      if (state.settings.language === 'en' && portuguese.has(source.trim())) source = source.slice(0, source.indexOf(source.trim())) + portuguese.get(source.trim()) + source.slice(source.indexOf(source.trim()) + source.trim().length);
      record = { source, output: '' };
      textCache.set(node, record);
    }
    const value = localized(record.source.trim(), node.parentElement);
    const leading = record.source.match(/^\s*/)?.[0] || '';
    const trailing = record.source.match(/\s*$/)?.[0] || '';
    const output = leading + value + trailing;
    if (node.nodeValue !== output) node.nodeValue = output;
    record.output = output;
  }
  function renderAttribute(element, name) {
    if (!element.hasAttribute(name) || element.closest('.settings-language-picker')) return;
    let records = attrCache.get(element);
    if (!records) { records = new Map(); attrCache.set(element, records); }
    let record = records.get(name);
    const value = element.getAttribute(name);
    if (!record || value !== record.output) {
      let source = value;
      if (state.settings.language === 'en' && portuguese.has(value.trim())) source = portuguese.get(value.trim());
      else if (state.settings.language === 'pt-BR' && [...english.values()].includes(value.trim())) source = portuguese.get(value.trim()) || value;
      record = { source, output: '' };
      records.set(name, record);
    }
    const output = localized(record.source.trim(), element);
    if (value !== output) element.setAttribute(name, output);
    record.output = output;
  }
  const translatedAttributes = ['aria-label', 'title', 'placeholder', 'alt'];
  function visit(root) {
    if (root.nodeType === Node.TEXT_NODE && root.parentElement?.closest('.settings-language-picker')) return;
    if (root.nodeType === Node.TEXT_NODE) { renderTextNode(root); return; }
    if (root.nodeType === Node.ELEMENT_NODE) {
      if (root.closest('.settings-language-picker')) return;
      translatedAttributes.forEach(name => renderAttribute(root, name));
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeType === Node.ELEMENT_NODE) translatedAttributes.forEach(name => renderAttribute(node, name));
        else renderTextNode(node);
      }
    }
  }
  function applyLanguage() {
    document.documentElement.lang = state.settings.language === 'en' ? 'en' : 'pt-BR';
    document.title = state.settings.language === 'en' ? 'ELORA | Strength training app' : 'ELORA | App de treino de musculação, fichas e rotina semanal';
    syncLanguagePicker();
    visit(document.body);
    syncThemeLabel();
    window.dispatchEvent(new Event('elora-language-change'));
  }
  window.applyEloraLanguage = applyLanguage;

  const transferWorkspace = document.querySelector('#trainingPanel-transfer .transfer-workspace');
  const transferHost = document.getElementById('settingsTransferHost');
  if (transferWorkspace && transferHost) transferHost.append(transferWorkspace);
  const themeButton = document.getElementById('themeToggle');
  const themeHost = document.getElementById('settingsThemeHost');
  const themeLabel = document.getElementById('settingsThemeLabel');
  if (themeButton && themeHost) themeHost.prepend(themeButton);
  const syncThemeLabel = () => {
    if (!themeButton) return;
    const dark = document.body.dataset.theme !== 'light';
    themeButton.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-checked', String(dark));
    themeButton.setAttribute('aria-label', state.settings.language === 'en' ? 'Dark mode' : 'Modo escuro');
    themeButton.title = state.settings.language === 'en' ? 'Dark mode' : 'Modo escuro';
    if (themeLabel) themeLabel.textContent = state.settings.language === 'en' ? (dark ? 'Dark' : 'Light') : (dark ? 'Escuro' : 'Claro');
  };
  window.addEventListener('elora-theme-change', syncThemeLabel);
  syncThemeLabel();

  const coreChart = chart;
  chart = function (canvasId, points, unit = 'kg') {
    if (unit === 'kg' && state.settings.weightUnit === 'lb') {
      points = points.map(point => ({ ...point, value: Number(point.value) * LB_PER_KG }));
      unit = 'lb';
    }
    return coreChart(canvasId, points, unit);
  };

  const languageButton = document.getElementById('settingsLanguageButton');
  const languageOptions = [...document.querySelectorAll('[data-language-choice]')];
  const languageList = document.getElementById('settingsLanguageOptions');
  function syncLanguagePicker() {
    const englishMode = state.settings.language === 'en';
    const value = document.getElementById('settingsLanguageValue');
    if (value) value.textContent = englishMode ? 'English' : 'Português (Brasil)';
    if (languageButton) {
      languageButton.setAttribute('aria-label', englishMode ? 'Language' : 'Idioma do aplicativo');
      languageButton.setAttribute('aria-expanded', String(Boolean(languageList && !languageList.hidden)));
    }
    languageOptions.forEach(option => {
      const selected = option.dataset.languageChoice === state.settings.language;
      option.setAttribute('aria-selected', String(selected));
      option.tabIndex = selected ? 0 : -1;
    });
    if (languageList) languageList.setAttribute('aria-label', englishMode ? 'Language' : 'Idioma do aplicativo');
  }
  function closeLanguagePicker(returnFocus = false) {
    if (!languageList || languageList.hidden) return;
    languageList.hidden = true;
    syncLanguagePicker();
    if (returnFocus) languageButton?.focus();
  }
  function chooseLanguage(language) {
    state.settings.language = language === 'en' ? 'en' : 'pt-BR';
    localStorage.setItem(KEY, JSON.stringify(state));
    applyLanguage();
    closeLanguagePicker(true);
  }
  languageButton?.addEventListener('click', () => {
    if (!languageList) return;
    languageList.hidden = !languageList.hidden;
    syncLanguagePicker();
    if (!languageList.hidden) languageOptions.find(option => option.dataset.languageChoice === state.settings.language)?.focus();
  });
  languageOptions.forEach((option, index) => {
    option.addEventListener('click', () => chooseLanguage(option.dataset.languageChoice));
    option.addEventListener('keydown', event => {
      let next = null;
      if (event.key === 'ArrowDown') next = languageOptions[(index + 1) % languageOptions.length];
      if (event.key === 'ArrowUp') next = languageOptions[(index - 1 + languageOptions.length) % languageOptions.length];
      if (event.key === 'Home') next = languageOptions[0];
      if (event.key === 'End') next = languageOptions.at(-1);
      if (event.key === 'Escape') { event.preventDefault(); closeLanguagePicker(true); }
      if (next) { event.preventDefault(); next.focus(); }
    });
  });
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest?.('.settings-language-picker')) closeLanguagePicker();
  });
  document.getElementById('settingsLanguagePicker')?.addEventListener('focusout', event => {
    if (!event.currentTarget.contains(event.relatedTarget)) closeLanguagePicker();
  });
  languageButton?.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (languageList) languageList.hidden = false;
    syncLanguagePicker();
    languageOptions.find(option => option.dataset.languageChoice === state.settings.language)?.focus();
  });
  syncLanguagePicker();
  const fontButtons = [...document.querySelectorAll('[data-font-size]')];
  function applyFontSize() {
    const size = [15, 16, 18].includes(Number(state.settings.fontSize)) ? Number(state.settings.fontSize) : 15;
    state.settings.fontSize = size;
    document.documentElement.style.setProperty('--elora-font-scale', String(size / 15));
    fontButtons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.fontSize) === size)));
  }
  fontButtons.forEach(button => button.addEventListener('click', () => {
    state.settings.fontSize = Number(button.dataset.fontSize);
    applyFontSize();
    localStorage.setItem(KEY, JSON.stringify(state));
  }));
  const eraseCheckbox = document.getElementById('eraseAllDataConfirm');
  const eraseButton = document.getElementById('eraseAllDataButton');
  const eraseCloudCheckbox = document.getElementById('eraseCloudAlso');
  function clearPrivatePhotoStore() {
    if (!('indexedDB' in window)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      let request;
      let databaseWasMissing = false;
      try { request = indexedDB.open('elora-private-weight-photos'); }
      catch (error) { reject(error); return; }
      request.onupgradeneeded = () => {
        databaseWasMissing = true;
        request.transaction.abort();
      };
      request.onerror = () => databaseWasMissing ? resolve() : reject(request.error || new Error('Photo storage could not be opened.'));
      request.onsuccess = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains('photos')) { database.close(); resolve(); return; }
        let transaction;
        try {
          transaction = database.transaction('photos', 'readwrite');
          transaction.objectStore('photos').clear();
        } catch (error) { database.close(); reject(error); return; }
        transaction.oncomplete = () => { database.close(); resolve(); };
        transaction.onerror = () => { database.close(); reject(transaction.error || new Error('Photo storage could not be cleared.')); };
        transaction.onabort = () => { database.close(); reject(transaction.error || new Error('Photo storage could not be cleared.')); };
      };
    });
  }
  eraseCheckbox?.addEventListener('change', () => { if (eraseButton) eraseButton.disabled = !eraseCheckbox.checked; });
  eraseButton?.addEventListener('click', async () => {
    if (!eraseCheckbox?.checked) return;
    eraseCheckbox.disabled = true;
    if (eraseCloudCheckbox) eraseCloudCheckbox.disabled = true;
    eraseButton.disabled = true;
    eraseButton.textContent = 'Apagando dados…';
    document.body.inert = true;
    try {
      await window.ELORASync?.prepareErase({ alsoCloud: Boolean(eraseCloudCheckbox?.checked) });
      await clearPrivatePhotoStore();
      const clearLocal = () => Object.keys(localStorage).forEach(key => {
          const isEloraData = key === KEY || key.startsWith('forge_') || key.startsWith('elora_');
          const isUpdateNotice = key.startsWith('elora_update_notice_v');
          if (isEloraData && !isUpdateNotice) localStorage.removeItem(key);
        });
      if (window.ELORASync?.suspendLocalTracking) await window.ELORASync.suspendLocalTracking(clearLocal);
      else clearLocal();
      location.reload();
    } catch (error) {
      document.body.inert = false;
      eraseCheckbox.disabled = false;
      if (eraseCloudCheckbox) eraseCloudCheckbox.disabled = false;
      eraseCheckbox.checked = false;
      if (eraseCloudCheckbox) eraseCloudCheckbox.checked = false;
      eraseButton.disabled = true;
      eraseButton.textContent = 'Apagar tudo de vez';
      toast(error.message || (state.settings.language === 'en' ? 'Could not delete the data. Please try again.' : 'Não foi possível apagar os dados. Tente novamente.'));
    }
  });
  const unitButtons = [...document.querySelectorAll('[data-weight-unit]')];
  function updateUnitButtons() {
    unitButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.weightUnit === state.settings.weightUnit)));
  }
  function refreshUnitDisplays() {
    updateUnitButtons();
    applyLanguage();
    if (typeof renderHome === 'function') renderHome();
    if (typeof renderProgress === 'function') renderProgress();
    const setInput = document.getElementById('setKg');
    try {
      const current = activeSession?.exercises?.[sessionIndex]?.setsData?.[setIndex];
      if (setInput && current) setInput.value = current.kg === '' ? '' : window.eloraDisplayWeightValue(current.kg);
      if (setInput && typeof updateWarmupGuide === 'function') updateWarmupGuide();
    } catch {}
    applyLanguage();
  }
  unitButtons.forEach(button => button.addEventListener('click', () => {
    state.settings.weightUnit = button.dataset.weightUnit === 'lb' ? 'lb' : 'kg';
    localStorage.setItem(KEY, JSON.stringify(state));
    refreshUnitDisplays();
  }));

  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') renderTextNode(record.target);
      else if (record.type === 'attributes') renderAttribute(record.target, record.attributeName);
      else record.addedNodes.forEach(visit);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: translatedAttributes });
  updateUnitButtons();
  applyFontSize();
  localStorage.setItem(KEY, JSON.stringify(state));
  applyLanguage();
})();
