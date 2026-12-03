// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Portuguese (`pt`).
class AppLocalizationsPt extends AppLocalizations {
  AppLocalizationsPt([String locale = 'pt']) : super(locale);

  @override
  String get appTitle => 'AD Belém';

  @override
  String get ministryName => 'AD Belém';

  @override
  String get ministryUnitName => 'Templo Central — Sé';

  @override
  String get tabHome => 'Início';

  @override
  String get tabAgenda => 'Agenda';

  @override
  String get tabGroups => 'Meus grupos';

  @override
  String get tabServing => 'Serviços';

  @override
  String get tabProfile => 'Perfil';

  @override
  String get personaVisitor => 'Visitante';

  @override
  String get personaMember => 'Membro';

  @override
  String get personaLeader => 'Líder de ministério';

  @override
  String get personaPastor => 'Pastor dirigente';

  @override
  String get personaPickerTitle => 'Entrar como';

  @override
  String get personaPickerSubtitle =>
      'Protótipo com dados fictícios — escolha um perfil para explorar cada jornada.';

  @override
  String get mockBanner => 'Dados fictícios';

  @override
  String homeGreeting(Object name) {
    return 'Paz, $name';
  }

  @override
  String get homeNextService => 'Próximo culto';

  @override
  String get homeViewDetails => 'Ver detalhes';

  @override
  String get homeAttentionTitle => 'Requer sua atenção';

  @override
  String get homeAttentionSubtitle => 'Confirmações e alterações mais próximas';

  @override
  String get homeNoScalesTitle => 'Nenhuma escala por aqui';

  @override
  String get homeCommunityTitle => 'Vida comunitária';

  @override
  String get homeCommunitySubtitle => 'Próximos encontros e programações';

  @override
  String get homeAgendaError =>
      'Não foi possível carregar a programação agora.';

  @override
  String get homeNoticesError => 'Não foi possível carregar os avisos agora.';

  @override
  String get homeYourScales => 'Suas escalas';

  @override
  String get homeLatestNotices => 'Últimos avisos';

  @override
  String get homeQuickLinks => 'Acesso rápido';

  @override
  String get noticesShort => 'Avisos';

  @override
  String get groupsShort => 'Grupos';

  @override
  String get homeNoScales => 'Você não tem escalas neste período.';

  @override
  String get homeSeeAll => 'Ver tudo';

  @override
  String get agendaTitle => 'Agenda';

  @override
  String get agendaSubtitle => 'A programação da sua comunidade';

  @override
  String get agendaFilterAll => 'Todos';

  @override
  String get agendaFilterServices => 'Cultos';

  @override
  String get agendaFilterEvents => 'Eventos';

  @override
  String get agendaFilterRehearsals => 'Ensaios';

  @override
  String get agendaEmpty => 'Nada programado neste período.';

  @override
  String get agendaEmptyTitle => 'Nada por aqui';

  @override
  String get agendaClearFilters => 'Limpar filtros';

  @override
  String get agendaUnavailableTitle => 'Agenda indisponível';

  @override
  String get agendaUnavailableMessage =>
      'Não foi possível carregar a programação agora. Verifique sua conexão e tente novamente.';

  @override
  String get locationToConfirm => 'Local a confirmar';

  @override
  String get kindService => 'Culto';

  @override
  String get kindRehearsal => 'Ensaio';

  @override
  String get kindEvent => 'Evento';

  @override
  String get groupsTitle => 'Meus grupos';

  @override
  String get groupsSubtitle => 'Seus ministérios e comunidades';

  @override
  String get groupsUnavailableTitle => 'Grupos indisponíveis';

  @override
  String get groupsUnavailableMessage =>
      'Não foi possível carregar seus grupos agora.';

  @override
  String get groupsEmptyTitle => 'Você ainda não participa de grupos';

  @override
  String get groupsEmptyMessage =>
      'Quando você entrar em um ministério ou departamento, ele aparecerá aqui.';

  @override
  String get groupsUpcomingTitle => 'Nos próximos dias';

  @override
  String get groupsUpcomingSubtitle => 'Atividades ligadas aos seus grupos';

  @override
  String get groupsEmptyVisitor =>
      'Entre como membro para ver seus grupos e ministérios.';

  @override
  String groupMembersCount(Object count) {
    return '$count participantes';
  }

  @override
  String groupPeopleCount(Object count) {
    return '$count pessoas';
  }

  @override
  String get groupOpenSoon =>
      'A página do grupo ainda não está disponível neste protótipo.';

  @override
  String get servingTitle => 'Serviços';

  @override
  String get servingSubtitle => 'Suas próximas responsabilidades';

  @override
  String get servingNextScale => 'Próximas escalas';

  @override
  String get servingConfirmPresence => 'Confirmar presença';

  @override
  String get servingSending => 'Enviando…';

  @override
  String get servingConfirmed => 'Presença confirmada';

  @override
  String servingConfirmedMessage(Object date) {
    return 'Presença confirmada para $date.';
  }

  @override
  String get servingDecline => 'Não poderei ir';

  @override
  String get servingConnectionErrorTitle => 'Falha na conexão';

  @override
  String get servingConnectionError =>
      'Não foi possível confirmar sua presença. Tente novamente.';

  @override
  String get servingUnavailableTitle => 'Escalas indisponíveis';

  @override
  String get servingEmptyTitle => 'Nenhuma escala neste período';

  @override
  String get servingRetry => 'Tentar novamente';

  @override
  String get servingScaleChanged =>
      'Sua escala foi alterada pelo líder. Confira o novo horário.';

  @override
  String get servingEmpty => 'Você não tem escalas neste período.';

  @override
  String get servingUnauthorized =>
      'Apenas membros escalados vem esta área. Entre como membro para explorar.';

  @override
  String get servingRole => 'Função';

  @override
  String get servingCallTime => 'Chegada';

  @override
  String get servingStartTime => 'Início';

  @override
  String servingArrivalTime(Object time) {
    return 'chegada $time';
  }

  @override
  String get noticesTitle => 'Avisos';

  @override
  String get noticesSubtitle => 'Comunicados recentes da igreja';

  @override
  String get noticesEmpty => 'Nenhum aviso por aqui ainda.';

  @override
  String get noticesUnavailableTitle => 'Avisos indisponíveis';

  @override
  String get noticesUnavailableMessage =>
      'Não foi possível carregar os comunicados agora.';

  @override
  String get profileTitle => 'Perfil';

  @override
  String get profileSection => 'Conta';

  @override
  String get profileSwitchPersona => 'Trocar de perfil';

  @override
  String get profileSimulateFailureTitle => 'Simular falha de conexão';

  @override
  String get profileSimulateFailureSubtitle =>
      'Próxima confirmação de escala falhará';

  @override
  String get profileAbout => 'Sobre este protótipo';

  @override
  String get profileAboutBody =>
      'Protótipo navegável do aplicativo de membros. Todos os dados são fictícios e nada é enviado a servidores.';

  @override
  String get profileNotifications => 'Notificações';

  @override
  String get profileThemeSection => 'Aparência';

  @override
  String get profileThemeSystem => 'Seguir o sistema';

  @override
  String get profileThemeLight => 'Claro';

  @override
  String get profileThemeDark => 'Escuro';

  @override
  String get profilePushNotices => 'Avisos da igreja';

  @override
  String get profilePushScales => 'Lembretes de escala';

  @override
  String publicWelcomeTitle(Object ministry) {
    return 'Bem-vindo à $ministry';
  }

  @override
  String get publicWelcomeBody =>
      'Acompanhe cultos e eventos, conheça nossos grupos e visite-nos.';

  @override
  String get publicEyebrow => 'Você é bem-vindo';

  @override
  String get publicHeroTitle => 'Venha como você está';

  @override
  String get publicHeroLabel => 'cultos abertos';

  @override
  String get publicServicesSubtitle => 'Horários abertos para visita';

  @override
  String get publicLocationLine =>
      'Templo central · endereço e orientações disponíveis na secretaria';

  @override
  String get publicVisitUs => 'Como chegar';

  @override
  String get publicServices => 'Cultos';

  @override
  String get publicEnter => 'Entrar';

  @override
  String get eventDetailGreeting => 'Programação da igreja';

  @override
  String get eventLoadError => 'Não foi possível abrir este evento.';

  @override
  String get eventNotFoundTitle => 'Evento não encontrado';

  @override
  String get eventNotFoundMessage =>
      'A programação pode ter sido atualizada. Volte para a agenda para ver os horários atuais.';

  @override
  String get eventBackToAgenda => 'Voltar para agenda';

  @override
  String get eventAddToCalendar => 'Adicionar à agenda';

  @override
  String get eventAddedToCalendar => 'Na sua agenda';

  @override
  String get eventAddingToCalendar => 'Adicionando…';

  @override
  String get eventShare => 'Compartilhar evento';

  @override
  String get eventShareCopied => 'Link do evento copiado';

  @override
  String get eventAbout => 'Sobre esta programação';

  @override
  String get eventProgram => 'Programação';

  @override
  String get eventLocationHint =>
      'Endereço e orientações de chegada serão publicados pela secretaria.';

  @override
  String get servingUpdateScale => 'Atualizar escala';

  @override
  String get servingScaleOutdated =>
      'A escala mudou. Confira os detalhes antes de responder.';

  @override
  String get servingAfterSendError =>
      'Não foi possível verificar sua resposta.';

  @override
  String get servingAccessDenied =>
      'Esta escala não está disponível no seu contexto atual.';

  @override
  String get servingDeclined => 'Ausência informada';

  @override
  String get servingRespondNow => 'Responder agora';

  @override
  String get servingCancelled =>
      'Esta escala foi cancelada. Nenhuma ação é necessária.';

  @override
  String get groupDetailTitle => 'Grupo';

  @override
  String get groupLeader => 'Liderança';

  @override
  String get groupDepartment => 'Departamento';

  @override
  String get groupUnit => 'Unidade';

  @override
  String get groupNextActivity => 'Próxima atividade';

  @override
  String get groupRelatedAgenda => 'Agenda do grupo';

  @override
  String get groupNotFoundTitle => 'Grupo não encontrado';

  @override
  String get groupNotFoundMessage =>
      'Este grupo pode ter sido atualizado ou não está disponível no seu contexto.';

  @override
  String get personaMultirole => 'Múltiplos papéis';

  @override
  String get profileMembershipUnit => 'Unidade principal';

  @override
  String get profileConcessions => 'Papéis e escopos';

  @override
  String get profileSecretarialRequests => 'Solicitações de secretaria';

  @override
  String get profileWallet => 'Carteira digital';

  @override
  String get profileWalletSoon =>
      'Carteira e documentos digitais ainda não estão disponíveis neste protótipo.';

  @override
  String get noticeAcknowledge => 'Confirmar ciência';

  @override
  String get noticeAcknowledged => 'Ciência confirmada';

  @override
  String noticeValidUntil(Object date) {
    return 'Válido até $date';
  }

  @override
  String get eventOrganizerUnit => 'Unidade organizadora';

  @override
  String get eventAudience => 'Audiência';

  @override
  String eventScheduleUntil(Object time) {
    return 'até $time';
  }

  @override
  String get eventCancelled => 'Cancelado';

  @override
  String get publicUnitsTitle => 'Onde nos encontrar';

  @override
  String get publicUnitsSubtitle => 'Unidades fictícias do protótipo';

  @override
  String get commonCancel => 'Cancelar';

  @override
  String get commonConfirm => 'Confirmar';

  @override
  String get commonLoading => 'Carregando';

  @override
  String get commonBack => 'Voltar';
}
