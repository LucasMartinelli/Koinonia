import 'package:intl/intl.dart';

/// "sábado, 21 de junho, 19h30" — data completa por extenso no corpo do item.
String formatAgendaDate(DateTime date) {
  final weekday = DateFormat.EEEE('pt').format(date);
  final day = DateFormat.d('pt').format(date);
  final month = DateFormat.MMMM('pt').format(date);
  final time = DateFormat.Hm('pt')
      .format(date)
      .replaceFirst(':00', 'h')
      .replaceFirst(':', 'h');
  final timeFmt =
      time.contains('h') && !time.endsWith('h') && time.split('h').last.isEmpty
      ? '${time}h'
      : time;
  return '$weekday, $day de $month, $timeFmt';
}

String formatTime(DateTime date) => DateFormat.Hm('pt').format(date);

/// "sábado, 5 de dezembro" — eixo temporal curto, com o dia do mês sempre
/// explícito em contextos de cartão e hero.
String formatWeekdayDayMonth(DateTime date) {
  final weekday = DateFormat.EEEE('pt').format(date);
  final day = DateFormat.d('pt').format(date);
  final month = DateFormat.MMMM('pt').format(date);
  return '$weekday, $day de $month';
}

String formatDayNumber(DateTime date) => DateFormat.d('pt').format(date);

/// Mês abreviado sem ponto final, como "jun".
String formatMonthAbbrev(DateTime date) =>
    DateFormat.MMM('pt').format(date).replaceAll('.', '');

/// "5 de dezembro" — data falada curta para rótulos acessíveis de cards.
String formatDateLong(DateTime date) {
  final day = DateFormat.d('pt').format(date);
  final month = DateFormat.MMMM('pt').format(date);
  return '$day de $month';
}

/// Abreviação compacta e inequívoca do dia da semana — "dom", "seg", "ter",
/// "qua", "qui", "sex" ou "sáb". Nunca uma letra isolada.
String formatWeekdayAbbrev(DateTime date) =>
    DateFormat.E('pt').format(date).replaceAll('.', '');

/// "qua, 3 dez" — padrão compacto consistente para metadados temporais.
String formatDateCompact(DateTime date) =>
    '${formatWeekdayAbbrev(date)}, ${formatDayNumber(date)} ${formatMonthAbbrev(date)}';

String capitalizeFirst(String value) =>
    value.isEmpty ? value : value[0].toUpperCase() + value.substring(1);
