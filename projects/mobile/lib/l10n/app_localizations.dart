import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_pt.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[Locale('pt')];

  /// No description provided for @appTitle.
  ///
  /// In pt, this message translates to:
  /// **'AD Belém'**
  String get appTitle;

  /// No description provided for @ministryName.
  ///
  /// In pt, this message translates to:
  /// **'AD Belém'**
  String get ministryName;

  /// No description provided for @ministryUnitName.
  ///
  /// In pt, this message translates to:
  /// **'Sede do Ministério'**
  String get ministryUnitName;

  /// No description provided for @tabHome.
  ///
  /// In pt, this message translates to:
  /// **'Início'**
  String get tabHome;

  /// No description provided for @tabAgenda.
  ///
  /// In pt, this message translates to:
  /// **'Agenda'**
  String get tabAgenda;

  /// No description provided for @tabGroups.
  ///
  /// In pt, this message translates to:
  /// **'Grupos'**
  String get tabGroups;

  /// No description provided for @tabServing.
  ///
  /// In pt, this message translates to:
  /// **'Serviços'**
  String get tabServing;

  /// No description provided for @tabProfile.
  ///
  /// In pt, this message translates to:
  /// **'Perfil'**
  String get tabProfile;

  /// No description provided for @personaVisitor.
  ///
  /// In pt, this message translates to:
  /// **'Visitante'**
  String get personaVisitor;

  /// No description provided for @personaMember.
  ///
  /// In pt, this message translates to:
  /// **'Membro'**
  String get personaMember;

  /// No description provided for @personaLeader.
  ///
  /// In pt, this message translates to:
  /// **'Líder de ministério'**
  String get personaLeader;

  /// No description provided for @personaPastor.
  ///
  /// In pt, this message translates to:
  /// **'Pastor dirigente'**
  String get personaPastor;

  /// No description provided for @personaPickerTitle.
  ///
  /// In pt, this message translates to:
  /// **'Entrar como'**
  String get personaPickerTitle;

  /// No description provided for @personaPickerSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Protótipo com dados fictícios — escolha um perfil para explorar cada jornada.'**
  String get personaPickerSubtitle;

  /// No description provided for @mockBanner.
  ///
  /// In pt, this message translates to:
  /// **'Dados fictícios'**
  String get mockBanner;

  /// No description provided for @homeGreeting.
  ///
  /// In pt, this message translates to:
  /// **'Paz, {name}'**
  String homeGreeting(Object name);

  /// No description provided for @homeNextService.
  ///
  /// In pt, this message translates to:
  /// **'Próximo culto'**
  String get homeNextService;

  /// No description provided for @homeViewDetails.
  ///
  /// In pt, this message translates to:
  /// **'Ver detalhes'**
  String get homeViewDetails;

  /// No description provided for @homeAttentionTitle.
  ///
  /// In pt, this message translates to:
  /// **'Sua próxima escala'**
  String get homeAttentionTitle;

  /// No description provided for @homeAttentionSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'A confirmação mais próxima'**
  String get homeAttentionSubtitle;

  /// No description provided for @homeNoScalesTitle.
  ///
  /// In pt, this message translates to:
  /// **'Nenhuma escala por aqui'**
  String get homeNoScalesTitle;

  /// No description provided for @homeChurchLifeTitle.
  ///
  /// In pt, this message translates to:
  /// **'Vida da igreja'**
  String get homeChurchLifeTitle;

  /// No description provided for @homeChurchLifeSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Próximos encontros e programações'**
  String get homeChurchLifeSubtitle;

  /// No description provided for @homeAgendaError.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível carregar a programação agora.'**
  String get homeAgendaError;

  /// No description provided for @homeNoticesError.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível carregar os avisos agora.'**
  String get homeNoticesError;

  /// No description provided for @homeYourScales.
  ///
  /// In pt, this message translates to:
  /// **'Suas escalas'**
  String get homeYourScales;

  /// No description provided for @homeLatestNotices.
  ///
  /// In pt, this message translates to:
  /// **'Últimos avisos'**
  String get homeLatestNotices;

  /// Título da grade de atalhos na home
  ///
  /// In pt, this message translates to:
  /// **'Acesso rápido'**
  String get homeQuickLinks;

  /// Rótulo curto para avisos (atalhos)
  ///
  /// In pt, this message translates to:
  /// **'Avisos'**
  String get noticesShort;

  /// Rótulo curto para grupos (atalhos)
  ///
  /// In pt, this message translates to:
  /// **'Grupos'**
  String get groupsShort;

  /// No description provided for @homeNoScales.
  ///
  /// In pt, this message translates to:
  /// **'Você não tem escalas neste período.'**
  String get homeNoScales;

  /// No description provided for @homeSeeAll.
  ///
  /// In pt, this message translates to:
  /// **'Ver tudo'**
  String get homeSeeAll;

  /// No description provided for @agendaTitle.
  ///
  /// In pt, this message translates to:
  /// **'Agenda'**
  String get agendaTitle;

  /// No description provided for @agendaSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'A programação da sua igreja'**
  String get agendaSubtitle;

  /// No description provided for @agendaFilterAll.
  ///
  /// In pt, this message translates to:
  /// **'Todos'**
  String get agendaFilterAll;

  /// No description provided for @agendaFilterServices.
  ///
  /// In pt, this message translates to:
  /// **'Cultos'**
  String get agendaFilterServices;

  /// No description provided for @agendaFilterEvents.
  ///
  /// In pt, this message translates to:
  /// **'Eventos'**
  String get agendaFilterEvents;

  /// No description provided for @agendaFilterRehearsals.
  ///
  /// In pt, this message translates to:
  /// **'Ensaios'**
  String get agendaFilterRehearsals;

  /// No description provided for @agendaFilterType.
  ///
  /// In pt, this message translates to:
  /// **'Tipo'**
  String get agendaFilterType;

  /// No description provided for @agendaFilterUnit.
  ///
  /// In pt, this message translates to:
  /// **'Unidade'**
  String get agendaFilterUnit;

  /// No description provided for @agendaEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nada programado neste período.'**
  String get agendaEmpty;

  /// No description provided for @agendaEmptyTitle.
  ///
  /// In pt, this message translates to:
  /// **'Nada por aqui'**
  String get agendaEmptyTitle;

  /// No description provided for @agendaClearFilters.
  ///
  /// In pt, this message translates to:
  /// **'Limpar filtros'**
  String get agendaClearFilters;

  /// No description provided for @agendaUnavailableTitle.
  ///
  /// In pt, this message translates to:
  /// **'Agenda indisponível'**
  String get agendaUnavailableTitle;

  /// No description provided for @agendaUnavailableMessage.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível carregar a programação agora. Verifique sua conexão e tente novamente.'**
  String get agendaUnavailableMessage;

  /// No description provided for @agendaToday.
  ///
  /// In pt, this message translates to:
  /// **'Hoje'**
  String get agendaToday;

  /// No description provided for @agendaTomorrow.
  ///
  /// In pt, this message translates to:
  /// **'Amanhã'**
  String get agendaTomorrow;

  /// No description provided for @agendaHappeningNow.
  ///
  /// In pt, this message translates to:
  /// **'acontecendo agora'**
  String get agendaHappeningNow;

  /// No description provided for @agendaInHours.
  ///
  /// In pt, this message translates to:
  /// **'em {hours}h'**
  String agendaInHours(int hours);

  /// No description provided for @agendaNextUp.
  ///
  /// In pt, this message translates to:
  /// **'Próximo encontro'**
  String get agendaNextUp;

  /// No description provided for @agendaYouServe.
  ///
  /// In pt, this message translates to:
  /// **'Você serve'**
  String get agendaYouServe;

  /// No description provided for @agendaOpenFilters.
  ///
  /// In pt, this message translates to:
  /// **'Filtrar agenda'**
  String get agendaOpenFilters;

  /// No description provided for @agendaFiltersShort.
  ///
  /// In pt, this message translates to:
  /// **'Filtros'**
  String get agendaFiltersShort;

  /// No description provided for @agendaEventsCount.
  ///
  /// In pt, this message translates to:
  /// **'{count, plural, =0{sem eventos} =1{1 evento} other{{count} eventos}}'**
  String agendaEventsCount(int count);

  /// No description provided for @agendaFiltersTitle.
  ///
  /// In pt, this message translates to:
  /// **'Filtrar agenda'**
  String get agendaFiltersTitle;

  /// No description provided for @agendaLensForYou.
  ///
  /// In pt, this message translates to:
  /// **'Para você'**
  String get agendaLensForYou;

  /// No description provided for @agendaLensNearYou.
  ///
  /// In pt, this message translates to:
  /// **'Perto de mim'**
  String get agendaLensNearYou;

  /// No description provided for @agendaDirections.
  ///
  /// In pt, this message translates to:
  /// **'Como chegar'**
  String get agendaDirections;

  /// No description provided for @agendaAddressCopied.
  ///
  /// In pt, this message translates to:
  /// **'Endereço copiado'**
  String get agendaAddressCopied;

  /// No description provided for @agendaRemind.
  ///
  /// In pt, this message translates to:
  /// **'Lembrar'**
  String get agendaRemind;

  /// No description provided for @agendaReminderSet.
  ///
  /// In pt, this message translates to:
  /// **'Lembrete anotado nesta simulação'**
  String get agendaReminderSet;

  /// No description provided for @agendaMonthView.
  ///
  /// In pt, this message translates to:
  /// **'Ver mês'**
  String get agendaMonthView;

  /// No description provided for @agendaHideMonth.
  ///
  /// In pt, this message translates to:
  /// **'Ocultar mês'**
  String get agendaHideMonth;

  /// No description provided for @agendaNoEventsOnDay.
  ///
  /// In pt, this message translates to:
  /// **'Sem programação neste dia'**
  String get agendaNoEventsOnDay;

  /// No description provided for @agendaNoEventsFiltered.
  ///
  /// In pt, this message translates to:
  /// **'Nenhum compromisso encontrado com os filtros atuais.'**
  String get agendaNoEventsFiltered;

  /// No description provided for @agendaViewingDate.
  ///
  /// In pt, this message translates to:
  /// **'vendo {date}'**
  String agendaViewingDate(Object date);

  /// No description provided for @agendaWeekView.
  ///
  /// In pt, this message translates to:
  /// **'Ver semana'**
  String get agendaWeekView;

  /// No description provided for @agendaAllCategories.
  ///
  /// In pt, this message translates to:
  /// **'Tudo'**
  String get agendaAllCategories;

  /// No description provided for @agendaFilterScope.
  ///
  /// In pt, this message translates to:
  /// **'Descoberta'**
  String get agendaFilterScope;

  /// No description provided for @agendaFilterCategories.
  ///
  /// In pt, this message translates to:
  /// **'Categorias'**
  String get agendaFilterCategories;

  /// No description provided for @agendaScopePickerTitle.
  ///
  /// In pt, this message translates to:
  /// **'O que você quer ver?'**
  String get agendaScopePickerTitle;

  /// No description provided for @agendaScopeForYouDescription.
  ///
  /// In pt, this message translates to:
  /// **'Programação ligada ao seu perfil e à organização.'**
  String get agendaScopeForYouDescription;

  /// No description provided for @agendaScopeNearYouDescription.
  ///
  /// In pt, this message translates to:
  /// **'Atividades da sua igreja e das igrejas vizinhas.'**
  String get agendaScopeNearYouDescription;

  /// No description provided for @agendaChooseUnit.
  ///
  /// In pt, this message translates to:
  /// **'Escolher igreja ou unidade'**
  String get agendaChooseUnit;

  /// No description provided for @agendaEmptyDayTitle.
  ///
  /// In pt, this message translates to:
  /// **'Sem compromissos'**
  String get agendaEmptyDayTitle;

  /// No description provided for @agendaEmptyDayMessage.
  ///
  /// In pt, this message translates to:
  /// **'Nada programado neste dia.'**
  String get agendaEmptyDayMessage;

  /// No description provided for @agendaEmptyDaySuggestion.
  ///
  /// In pt, this message translates to:
  /// **'Toque em outra data ou ajuste os filtros para explorar a programação.'**
  String get agendaEmptyDaySuggestion;

  /// No description provided for @agendaNextResponsibility.
  ///
  /// In pt, this message translates to:
  /// **'Sua próxima responsabilidade'**
  String get agendaNextResponsibility;

  /// No description provided for @agendaRespondScale.
  ///
  /// In pt, this message translates to:
  /// **'Responder escala'**
  String get agendaRespondScale;

  /// No description provided for @agendaDetails.
  ///
  /// In pt, this message translates to:
  /// **'Detalhes'**
  String get agendaDetails;

  /// No description provided for @agendaHomeUnit.
  ///
  /// In pt, this message translates to:
  /// **'Sua igreja'**
  String get agendaHomeUnit;

  /// No description provided for @agendaNearbyUnit.
  ///
  /// In pt, this message translates to:
  /// **'Igreja vizinha'**
  String get agendaNearbyUnit;

  /// No description provided for @agendaUntilTime.
  ///
  /// In pt, this message translates to:
  /// **'até {time}'**
  String agendaUntilTime(Object time);

  /// No description provided for @agendaPreviousMonth.
  ///
  /// In pt, this message translates to:
  /// **'Mês anterior'**
  String get agendaPreviousMonth;

  /// No description provided for @agendaNextMonth.
  ///
  /// In pt, this message translates to:
  /// **'Próximo mês'**
  String get agendaNextMonth;

  /// No description provided for @locationToConfirm.
  ///
  /// In pt, this message translates to:
  /// **'Local a confirmar'**
  String get locationToConfirm;

  /// No description provided for @kindService.
  ///
  /// In pt, this message translates to:
  /// **'Culto'**
  String get kindService;

  /// No description provided for @kindRehearsal.
  ///
  /// In pt, this message translates to:
  /// **'Ensaio'**
  String get kindRehearsal;

  /// No description provided for @kindEvent.
  ///
  /// In pt, this message translates to:
  /// **'Evento'**
  String get kindEvent;

  /// No description provided for @groupsTitle.
  ///
  /// In pt, this message translates to:
  /// **'Meus grupos'**
  String get groupsTitle;

  /// No description provided for @groupsSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Grupos e departamentos dos quais você participa'**
  String get groupsSubtitle;

  /// No description provided for @groupsUnavailableTitle.
  ///
  /// In pt, this message translates to:
  /// **'Grupos indisponíveis'**
  String get groupsUnavailableTitle;

  /// No description provided for @groupsUnavailableMessage.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível carregar seus grupos agora.'**
  String get groupsUnavailableMessage;

  /// No description provided for @groupsEmptyTitle.
  ///
  /// In pt, this message translates to:
  /// **'Você ainda não participa de grupos'**
  String get groupsEmptyTitle;

  /// No description provided for @groupsEmptyMessage.
  ///
  /// In pt, this message translates to:
  /// **'Quando você entrar em um ministério ou departamento, ele aparecerá aqui.'**
  String get groupsEmptyMessage;

  /// No description provided for @groupsUpcomingTitle.
  ///
  /// In pt, this message translates to:
  /// **'Nos próximos dias'**
  String get groupsUpcomingTitle;

  /// No description provided for @groupsUpcomingSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Atividades ligadas aos seus grupos'**
  String get groupsUpcomingSubtitle;

  /// No description provided for @groupsUpcomingEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nenhuma atividade dos seus grupos nos próximos dias.'**
  String get groupsUpcomingEmpty;

  /// No description provided for @groupsEmptyVisitor.
  ///
  /// In pt, this message translates to:
  /// **'Entre como membro para ver seus grupos e ministérios.'**
  String get groupsEmptyVisitor;

  /// No description provided for @groupMembersCount.
  ///
  /// In pt, this message translates to:
  /// **'{count} participantes'**
  String groupMembersCount(Object count);

  /// No description provided for @groupPeopleCount.
  ///
  /// In pt, this message translates to:
  /// **'{count} pessoas'**
  String groupPeopleCount(Object count);

  /// No description provided for @groupPeopleLabel.
  ///
  /// In pt, this message translates to:
  /// **'Pessoas'**
  String get groupPeopleLabel;

  /// No description provided for @groupActivityPersonal.
  ///
  /// In pt, this message translates to:
  /// **'Você serve como {role}'**
  String groupActivityPersonal(Object role);

  /// No description provided for @groupsCount.
  ///
  /// In pt, this message translates to:
  /// **'{count, plural, =1{1 grupo} other{{count} grupos}}'**
  String groupsCount(int count);

  /// No description provided for @groupYourRole.
  ///
  /// In pt, this message translates to:
  /// **'Você participa como {role}'**
  String groupYourRole(Object role);

  /// No description provided for @groupLedBy.
  ///
  /// In pt, this message translates to:
  /// **'Liderança: {name}'**
  String groupLedBy(Object name);

  /// No description provided for @groupOpen.
  ///
  /// In pt, this message translates to:
  /// **'Abrir grupo'**
  String get groupOpen;

  /// No description provided for @groupAgendaEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nenhuma atividade do grupo nos próximos dias.'**
  String get groupAgendaEmpty;

  /// No description provided for @groupAgendaDetailsPending.
  ///
  /// In pt, this message translates to:
  /// **'Detalhes completos ainda não disponíveis.'**
  String get groupAgendaDetailsPending;

  /// No description provided for @groupYouParticipate.
  ///
  /// In pt, this message translates to:
  /// **'Você participa deste grupo'**
  String get groupYouParticipate;

  /// No description provided for @groupPendingResponse.
  ///
  /// In pt, this message translates to:
  /// **'Há uma escala aguardando sua resposta.'**
  String get groupPendingResponse;

  /// No description provided for @groupOpenSoon.
  ///
  /// In pt, this message translates to:
  /// **'A página do grupo ainda não está disponível neste protótipo.'**
  String get groupOpenSoon;

  /// No description provided for @servingTitle.
  ///
  /// In pt, this message translates to:
  /// **'Serviços'**
  String get servingTitle;

  /// No description provided for @servingSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Suas próximas responsabilidades'**
  String get servingSubtitle;

  /// No description provided for @servingNextScale.
  ///
  /// In pt, this message translates to:
  /// **'Próximas escalas'**
  String get servingNextScale;

  /// No description provided for @servingConfirmPresence.
  ///
  /// In pt, this message translates to:
  /// **'Confirmar presença'**
  String get servingConfirmPresence;

  /// No description provided for @servingSending.
  ///
  /// In pt, this message translates to:
  /// **'Enviando…'**
  String get servingSending;

  /// No description provided for @servingConfirmed.
  ///
  /// In pt, this message translates to:
  /// **'Presença confirmada'**
  String get servingConfirmed;

  /// No description provided for @servingConfirmedMessage.
  ///
  /// In pt, this message translates to:
  /// **'Presença confirmada para {date}.'**
  String servingConfirmedMessage(Object date);

  /// No description provided for @servingDecline.
  ///
  /// In pt, this message translates to:
  /// **'Não poderei ir'**
  String get servingDecline;

  /// No description provided for @servingDeclineShort.
  ///
  /// In pt, this message translates to:
  /// **'Não poderei'**
  String get servingDeclineShort;

  /// No description provided for @servingConnectionErrorTitle.
  ///
  /// In pt, this message translates to:
  /// **'Falha na conexão'**
  String get servingConnectionErrorTitle;

  /// No description provided for @servingConnectionError.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível confirmar sua presença. Tente novamente.'**
  String get servingConnectionError;

  /// No description provided for @servingUnavailableTitle.
  ///
  /// In pt, this message translates to:
  /// **'Escalas indisponíveis'**
  String get servingUnavailableTitle;

  /// No description provided for @servingEmptyTitle.
  ///
  /// In pt, this message translates to:
  /// **'Nenhuma escala neste período'**
  String get servingEmptyTitle;

  /// No description provided for @servingRetry.
  ///
  /// In pt, this message translates to:
  /// **'Tentar novamente'**
  String get servingRetry;

  /// No description provided for @servingScaleChanged.
  ///
  /// In pt, this message translates to:
  /// **'Sua escala foi alterada pelo líder. Confira o novo horário.'**
  String get servingScaleChanged;

  /// No description provided for @servingEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Você não tem escalas neste período.'**
  String get servingEmpty;

  /// No description provided for @servingUnauthorized.
  ///
  /// In pt, this message translates to:
  /// **'Apenas membros escalados veem esta área. Entre como membro para explorar.'**
  String get servingUnauthorized;

  /// No description provided for @servingRole.
  ///
  /// In pt, this message translates to:
  /// **'Função'**
  String get servingRole;

  /// No description provided for @servingCallTime.
  ///
  /// In pt, this message translates to:
  /// **'Chegada'**
  String get servingCallTime;

  /// No description provided for @servingStartTime.
  ///
  /// In pt, this message translates to:
  /// **'Início'**
  String get servingStartTime;

  /// No description provided for @servingArrivalTime.
  ///
  /// In pt, this message translates to:
  /// **'chegada {time}'**
  String servingArrivalTime(Object time);

  /// No description provided for @servingVersion.
  ///
  /// In pt, this message translates to:
  /// **'versão {version}'**
  String servingVersion(Object version);

  /// No description provided for @servingScaleUpdatedShort.
  ///
  /// In pt, this message translates to:
  /// **'escala alterada'**
  String get servingScaleUpdatedShort;

  /// No description provided for @noticesTitle.
  ///
  /// In pt, this message translates to:
  /// **'Avisos'**
  String get noticesTitle;

  /// No description provided for @noticesSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Comunicados recentes da igreja'**
  String get noticesSubtitle;

  /// No description provided for @noticesEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nenhum aviso por aqui ainda.'**
  String get noticesEmpty;

  /// No description provided for @noticesUnavailableTitle.
  ///
  /// In pt, this message translates to:
  /// **'Avisos indisponíveis'**
  String get noticesUnavailableTitle;

  /// No description provided for @noticesUnavailableMessage.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível carregar os comunicados agora.'**
  String get noticesUnavailableMessage;

  /// No description provided for @profileTitle.
  ///
  /// In pt, this message translates to:
  /// **'Perfil'**
  String get profileTitle;

  /// No description provided for @profileSection.
  ///
  /// In pt, this message translates to:
  /// **'Demonstração do protótipo'**
  String get profileSection;

  /// No description provided for @profileSwitchPersona.
  ///
  /// In pt, this message translates to:
  /// **'Trocar de perfil'**
  String get profileSwitchPersona;

  /// No description provided for @profileSimulateFailureTitle.
  ///
  /// In pt, this message translates to:
  /// **'Simular falha de conexão'**
  String get profileSimulateFailureTitle;

  /// No description provided for @profileSimulateFailureSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Próxima confirmação de escala falhará'**
  String get profileSimulateFailureSubtitle;

  /// No description provided for @profileAbout.
  ///
  /// In pt, this message translates to:
  /// **'Sobre este protótipo'**
  String get profileAbout;

  /// No description provided for @profileAboutBody.
  ///
  /// In pt, this message translates to:
  /// **'Protótipo navegável do aplicativo de membros. Todos os dados são fictícios e nada é enviado a servidores.'**
  String get profileAboutBody;

  /// No description provided for @profileNotifications.
  ///
  /// In pt, this message translates to:
  /// **'Notificações'**
  String get profileNotifications;

  /// No description provided for @profileThemeSection.
  ///
  /// In pt, this message translates to:
  /// **'Aparência'**
  String get profileThemeSection;

  /// No description provided for @profileThemeSystem.
  ///
  /// In pt, this message translates to:
  /// **'Seguir o sistema'**
  String get profileThemeSystem;

  /// No description provided for @profileThemeLight.
  ///
  /// In pt, this message translates to:
  /// **'Claro'**
  String get profileThemeLight;

  /// No description provided for @profileThemeDark.
  ///
  /// In pt, this message translates to:
  /// **'Escuro'**
  String get profileThemeDark;

  /// No description provided for @profilePushNotices.
  ///
  /// In pt, this message translates to:
  /// **'Avisos da igreja'**
  String get profilePushNotices;

  /// No description provided for @profilePushScales.
  ///
  /// In pt, this message translates to:
  /// **'Lembretes de escala'**
  String get profilePushScales;

  /// No description provided for @publicWelcomeTitle.
  ///
  /// In pt, this message translates to:
  /// **'Bem-vindo à {ministry}'**
  String publicWelcomeTitle(Object ministry);

  /// No description provided for @publicWelcomeBody.
  ///
  /// In pt, this message translates to:
  /// **'Acompanhe cultos e eventos, conheça nossos grupos e visite-nos.'**
  String get publicWelcomeBody;

  /// No description provided for @publicEyebrow.
  ///
  /// In pt, this message translates to:
  /// **'Você é bem-vindo'**
  String get publicEyebrow;

  /// No description provided for @publicHeroTitle.
  ///
  /// In pt, this message translates to:
  /// **'Venha como você está'**
  String get publicHeroTitle;

  /// No description provided for @publicHeroLabel.
  ///
  /// In pt, this message translates to:
  /// **'cultos abertos'**
  String get publicHeroLabel;

  /// No description provided for @publicServicesSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Horários abertos para visita'**
  String get publicServicesSubtitle;

  /// No description provided for @publicLocationLine.
  ///
  /// In pt, this message translates to:
  /// **'Sede do Ministério · endereço e orientações disponíveis na secretaria'**
  String get publicLocationLine;

  /// No description provided for @publicVisitUs.
  ///
  /// In pt, this message translates to:
  /// **'Como chegar'**
  String get publicVisitUs;

  /// No description provided for @publicServices.
  ///
  /// In pt, this message translates to:
  /// **'Cultos'**
  String get publicServices;

  /// No description provided for @publicEnter.
  ///
  /// In pt, this message translates to:
  /// **'Entrar'**
  String get publicEnter;

  /// No description provided for @eventDetailGreeting.
  ///
  /// In pt, this message translates to:
  /// **'Programação da igreja'**
  String get eventDetailGreeting;

  /// No description provided for @eventLoadError.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível abrir este evento.'**
  String get eventLoadError;

  /// No description provided for @eventNotFoundTitle.
  ///
  /// In pt, this message translates to:
  /// **'Evento não encontrado'**
  String get eventNotFoundTitle;

  /// No description provided for @eventNotFoundMessage.
  ///
  /// In pt, this message translates to:
  /// **'A programação pode ter sido atualizada. Volte para a agenda para ver os horários atuais.'**
  String get eventNotFoundMessage;

  /// No description provided for @eventBackToAgenda.
  ///
  /// In pt, this message translates to:
  /// **'Voltar para agenda'**
  String get eventBackToAgenda;

  /// No description provided for @eventAddToCalendar.
  ///
  /// In pt, this message translates to:
  /// **'Adicionar à agenda'**
  String get eventAddToCalendar;

  /// No description provided for @eventAddedToCalendar.
  ///
  /// In pt, this message translates to:
  /// **'Na sua agenda'**
  String get eventAddedToCalendar;

  /// No description provided for @eventAddingToCalendar.
  ///
  /// In pt, this message translates to:
  /// **'Adicionando…'**
  String get eventAddingToCalendar;

  /// No description provided for @eventShare.
  ///
  /// In pt, this message translates to:
  /// **'Compartilhar evento'**
  String get eventShare;

  /// No description provided for @eventShareCopied.
  ///
  /// In pt, this message translates to:
  /// **'Informações do evento copiadas'**
  String get eventShareCopied;

  /// No description provided for @eventAbout.
  ///
  /// In pt, this message translates to:
  /// **'Sobre esta programação'**
  String get eventAbout;

  /// No description provided for @eventProgram.
  ///
  /// In pt, this message translates to:
  /// **'Programação'**
  String get eventProgram;

  /// No description provided for @eventLocationHint.
  ///
  /// In pt, this message translates to:
  /// **'Endereço e orientações de chegada serão publicados pela secretaria.'**
  String get eventLocationHint;

  /// No description provided for @servingUpdateScale.
  ///
  /// In pt, this message translates to:
  /// **'Atualizar escala'**
  String get servingUpdateScale;

  /// No description provided for @servingScaleOutdated.
  ///
  /// In pt, this message translates to:
  /// **'A escala mudou. Confira os detalhes antes de responder.'**
  String get servingScaleOutdated;

  /// No description provided for @servingAfterSendError.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível verificar sua resposta.'**
  String get servingAfterSendError;

  /// No description provided for @servingAccessDenied.
  ///
  /// In pt, this message translates to:
  /// **'Esta escala não está disponível no seu contexto atual.'**
  String get servingAccessDenied;

  /// No description provided for @servingDeclined.
  ///
  /// In pt, this message translates to:
  /// **'Ausência informada'**
  String get servingDeclined;

  /// No description provided for @servingRespondNow.
  ///
  /// In pt, this message translates to:
  /// **'Responder agora'**
  String get servingRespondNow;

  /// No description provided for @servingCancelled.
  ///
  /// In pt, this message translates to:
  /// **'Esta escala foi cancelada. Nenhuma ação é necessária.'**
  String get servingCancelled;

  /// No description provided for @groupDetailTitle.
  ///
  /// In pt, this message translates to:
  /// **'Grupo'**
  String get groupDetailTitle;

  /// No description provided for @groupLeader.
  ///
  /// In pt, this message translates to:
  /// **'Liderança'**
  String get groupLeader;

  /// No description provided for @groupDepartment.
  ///
  /// In pt, this message translates to:
  /// **'Departamento'**
  String get groupDepartment;

  /// No description provided for @groupUnit.
  ///
  /// In pt, this message translates to:
  /// **'Unidade'**
  String get groupUnit;

  /// No description provided for @groupNextActivity.
  ///
  /// In pt, this message translates to:
  /// **'Próxima atividade'**
  String get groupNextActivity;

  /// No description provided for @groupRelatedAgenda.
  ///
  /// In pt, this message translates to:
  /// **'Agenda do grupo'**
  String get groupRelatedAgenda;

  /// No description provided for @groupNotFoundTitle.
  ///
  /// In pt, this message translates to:
  /// **'Grupo não encontrado'**
  String get groupNotFoundTitle;

  /// No description provided for @groupNotFoundMessage.
  ///
  /// In pt, this message translates to:
  /// **'Este grupo pode ter sido atualizado ou não está disponível no seu contexto.'**
  String get groupNotFoundMessage;

  /// No description provided for @personaMultirole.
  ///
  /// In pt, this message translates to:
  /// **'Múltiplos papéis'**
  String get personaMultirole;

  /// No description provided for @profileMembershipUnit.
  ///
  /// In pt, this message translates to:
  /// **'Unidade principal'**
  String get profileMembershipUnit;

  /// No description provided for @profileConcessions.
  ///
  /// In pt, this message translates to:
  /// **'Papéis e escopos'**
  String get profileConcessions;

  /// No description provided for @profileSecretarialRequests.
  ///
  /// In pt, this message translates to:
  /// **'Solicitações de secretaria'**
  String get profileSecretarialRequests;

  /// No description provided for @profileWallet.
  ///
  /// In pt, this message translates to:
  /// **'Carteira digital'**
  String get profileWallet;

  /// No description provided for @profileWalletSoon.
  ///
  /// In pt, this message translates to:
  /// **'Carteira e documentos digitais ainda não estão disponíveis neste protótipo.'**
  String get profileWalletSoon;

  /// No description provided for @noticeAcknowledge.
  ///
  /// In pt, this message translates to:
  /// **'Confirmar ciência'**
  String get noticeAcknowledge;

  /// No description provided for @noticeAcknowledged.
  ///
  /// In pt, this message translates to:
  /// **'Ciência confirmada'**
  String get noticeAcknowledged;

  /// No description provided for @noticeValidUntil.
  ///
  /// In pt, this message translates to:
  /// **'Válido até {date}'**
  String noticeValidUntil(Object date);

  /// No description provided for @noticeAudiencePublic.
  ///
  /// In pt, this message translates to:
  /// **'aberto a visitantes'**
  String get noticeAudiencePublic;

  /// No description provided for @noticeAudienceGroup.
  ///
  /// In pt, this message translates to:
  /// **'para o grupo'**
  String get noticeAudienceGroup;

  /// No description provided for @noticeAudienceUnit.
  ///
  /// In pt, this message translates to:
  /// **'para a unidade'**
  String get noticeAudienceUnit;

  /// No description provided for @noticeAudienceSubtree.
  ///
  /// In pt, this message translates to:
  /// **'para a unidade e igrejas vinculadas'**
  String get noticeAudienceSubtree;

  /// No description provided for @noticeAudienceOrganization.
  ///
  /// In pt, this message translates to:
  /// **'para toda a organização'**
  String get noticeAudienceOrganization;

  /// No description provided for @eventOrganizerUnit.
  ///
  /// In pt, this message translates to:
  /// **'Unidade organizadora'**
  String get eventOrganizerUnit;

  /// No description provided for @eventAudience.
  ///
  /// In pt, this message translates to:
  /// **'Audiência'**
  String get eventAudience;

  /// No description provided for @eventScheduleUntil.
  ///
  /// In pt, this message translates to:
  /// **'até {time}'**
  String eventScheduleUntil(Object time);

  /// No description provided for @eventCancelled.
  ///
  /// In pt, this message translates to:
  /// **'Cancelado'**
  String get eventCancelled;

  /// No description provided for @publicUnitsTitle.
  ///
  /// In pt, this message translates to:
  /// **'Onde nos encontrar'**
  String get publicUnitsTitle;

  /// No description provided for @publicUnitsSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'Unidades fictícias do protótipo'**
  String get publicUnitsSubtitle;

  /// No description provided for @commonRetry.
  ///
  /// In pt, this message translates to:
  /// **'Tentar novamente'**
  String get commonRetry;

  /// No description provided for @errorOfflineMessage.
  ///
  /// In pt, this message translates to:
  /// **'Sem conexão com a internet. Verifique sua rede e tente novamente.'**
  String get errorOfflineMessage;

  /// No description provided for @scalesLoadError.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível carregar suas escalas agora.'**
  String get scalesLoadError;

  /// No description provided for @secretarialUnavailableMessage.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível carregar suas solicitações de secretaria agora.'**
  String get secretarialUnavailableMessage;

  /// No description provided for @eventCancelledMessage.
  ///
  /// In pt, this message translates to:
  /// **'Esta programação foi cancelada. Confira a agenda para outros horários.'**
  String get eventCancelledMessage;

  /// No description provided for @noticeAcknowledgeError.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível registrar sua ciência. Tente novamente.'**
  String get noticeAcknowledgeError;

  /// No description provided for @groupsActivityUnavailable.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível carregar as atividades dos seus grupos.'**
  String get groupsActivityUnavailable;

  /// No description provided for @publicServicesEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nenhum culto aberto programado no momento. Volte em breve.'**
  String get publicServicesEmpty;

  /// No description provided for @routeNotFoundTitle.
  ///
  /// In pt, this message translates to:
  /// **'Página não encontrada'**
  String get routeNotFoundTitle;

  /// No description provided for @routeNotFoundMessage.
  ///
  /// In pt, this message translates to:
  /// **'Este endereço não existe ou foi movido.'**
  String get routeNotFoundMessage;

  /// No description provided for @routeBackHome.
  ///
  /// In pt, this message translates to:
  /// **'Voltar ao início'**
  String get routeBackHome;

  /// No description provided for @profileConcessionsEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nenhum papel atribuído neste perfil.'**
  String get profileConcessionsEmpty;

  /// No description provided for @homeNoticesEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nenhum aviso recente.'**
  String get homeNoticesEmpty;

  /// No description provided for @homeChurchLifeEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nenhuma outra programação por enquanto.'**
  String get homeChurchLifeEmpty;

  /// No description provided for @servingRefreshError.
  ///
  /// In pt, this message translates to:
  /// **'Não foi possível atualizar a escala. Tente novamente.'**
  String get servingRefreshError;

  /// No description provided for @profileSimulateOfflineTitle.
  ///
  /// In pt, this message translates to:
  /// **'Simular modo offline'**
  String get profileSimulateOfflineTitle;

  /// No description provided for @profileSimulateOfflineSubtitle.
  ///
  /// In pt, this message translates to:
  /// **'As leituras falham como se não houvesse conexão'**
  String get profileSimulateOfflineSubtitle;

  /// No description provided for @commonCancel.
  ///
  /// In pt, this message translates to:
  /// **'Cancelar'**
  String get commonCancel;

  /// No description provided for @commonConfirm.
  ///
  /// In pt, this message translates to:
  /// **'Confirmar'**
  String get commonConfirm;

  /// No description provided for @commonLoading.
  ///
  /// In pt, this message translates to:
  /// **'Carregando'**
  String get commonLoading;

  /// No description provided for @commonBack.
  ///
  /// In pt, this message translates to:
  /// **'Voltar'**
  String get commonBack;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['pt'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'pt':
      return AppLocalizationsPt();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
