import 'package:flutter_test/flutter_test.dart';
import 'package:kds/kds.dart';

void main() {
  test('tokens gerados expõem aliases semânticos e estruturais', () {
    expect(KdsColorValues.brandPrimary, 0xFF005AAA);
    expect(KdsColorValues.brandAccent, 0xFFEB8747);
    expect(KdsColorValues.brandAccent, KdsColorValues.brandActionWarm);
    expect(KdsColorValues.statusWarning, 0xFFF8C200);
    expect(KdsTypographyValues.fontFamilyDisplay, 'Montserrat');
    expect(KdsTypographyValues.fontSizeDisplayLg, 47.0);
    expect(KdsSpacingValues.s4, 16.0);
    expect(KdsRadiusValues.button, 7.0);
    expect(KdsMotionValues.durationBase, 180);
    expect(KdsMotionValues.easeStandard, const [0.2, 0.0, 0.2, 1.0]);
    expect(KdsShadowValues.cardProposed, hasLength(2));
    expect(KdsShadowValues.controlDefault.first.color, 0x80000000);
  });
}
