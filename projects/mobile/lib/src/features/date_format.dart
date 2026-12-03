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

String formatDayNumber(DateTime date) => DateFormat.d('pt').format(date);

/// Mês abreviado sem ponto final, como "jun".
String formatMonthAbbrev(DateTime date) =>
    DateFormat.MMM('pt').format(date).replaceAll('.', '');
