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
  String get agendaClearFilters => 'Limpar filtros';

  @override
  String get groupsTitle => 'Meus grupos';

  @override
  String get groupsEmptyVisitor =>
      'Entre como membro para ver seus grupos e ministérios.';

  @override
  String groupMembersCount(Object count) {
    return '$count participantes';
  }

  @override
  String get servingTitle => 'Serviços';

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
  String get noticesTitle => 'Avisos';

  @override
  String get noticesEmpty => 'Nenhum aviso por aqui ainda.';

  @override
  String get profileTitle => 'Perfil';

  @override
  String get profileSection => 'Conta';

  @override
  String get profileSwitchPersona => 'Trocar de perfil';

  @override
  String get profileAbout => 'Sobre este protótipo';

  @override
  String get profileAboutBody =>
      'Protótipo navegável do aplicativo de membros. Todos os dados são fictícios e nada é enviado a servidores.';

  @override
  String get profileNotifications => 'Notificações';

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
  String get publicVisitUs => 'Como chegar';

  @override
  String get publicServices => 'Cultos';

  @override
  String get publicEnter => 'Entrar';

  @override
  String get commonCancel => 'Cancelar';

  @override
  String get commonConfirm => 'Confirmar';

  @override
  String get commonLoading => 'Carregando';

  @override
  String get commonBack => 'Voltar';
}
