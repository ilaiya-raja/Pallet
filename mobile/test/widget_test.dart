import 'package:flutter_test/flutter_test.dart';
import 'package:palletiq/app.dart';

void main() {
  testWidgets('App loads', (WidgetTester tester) async {
    await tester.pumpWidget(const PalletIQApp());
    expect(find.text('Receipt Entry'), findsWidgets);
  });
}
