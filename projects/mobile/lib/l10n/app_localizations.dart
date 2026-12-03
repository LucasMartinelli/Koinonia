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
  /// **'Templo Central — Sé'**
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
  /// **'Meus grupos'**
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

  /// No description provided for @agendaEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nada programado neste período.'**
  String get agendaEmpty;

  /// No description provided for @agendaClearFilters.
  ///
  /// In pt, this message translates to:
  /// **'Limpar filtros'**
  String get agendaClearFilters;

  /// No description provided for @groupsTitle.
  ///
  /// In pt, this message translates to:
  /// **'Meus grupos'**
  String get groupsTitle;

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

  /// No description provided for @servingTitle.
  ///
  /// In pt, this message translates to:
  /// **'Serviços'**
  String get servingTitle;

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
  /// **'Apenas membros escalados vem esta área. Entre como membro para explorar.'**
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

  /// No description provided for @noticesTitle.
  ///
  /// In pt, this message translates to:
  /// **'Avisos'**
  String get noticesTitle;

  /// No description provided for @noticesEmpty.
  ///
  /// In pt, this message translates to:
  /// **'Nenhum aviso por aqui ainda.'**
  String get noticesEmpty;

  /// No description provided for @profileTitle.
  ///
  /// In pt, this message translates to:
  /// **'Perfil'**
  String get profileTitle;

  /// No description provided for @profileSection.
  ///
  /// In pt, this message translates to:
  /// **'Conta'**
  String get profileSection;

  /// No description provided for @profileSwitchPersona.
  ///
  /// In pt, this message translates to:
  /// **'Trocar de perfil'**
  String get profileSwitchPersona;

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
