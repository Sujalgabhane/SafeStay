import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class StaffTheme {
  static const Color primary = Color(0xFF3B82F6);
  static const Color emergency = Color(0xFFEF4444);
  static const Color safeGreen = Color(0xFF22C55E);
  static const Color warningOrange = Color(0xFFF97316);
  static const Color bgPrimary = Color(0xFF0A0B0E);
  static const Color bgCard = Color(0xFF161921);
  static const Color bgSecondary = Color(0xFF111318);
  static const Color textPrimary = Color(0xFFF1F5F9);
  static const Color textSecondary = Color(0xFF94A3B8);
  static const Color textMuted = Color(0xFF475569);

  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: bgPrimary,
      colorScheme: const ColorScheme.dark(primary: primary, surface: bgCard, error: emergency),
      textTheme: GoogleFonts.interTextTheme(ThemeData.dark().textTheme),
      appBarTheme: const AppBarTheme(backgroundColor: bgSecondary, elevation: 0, centerTitle: false, iconTheme: IconThemeData(color: textPrimary)),
      cardTheme: CardThemeData(color: bgCard, elevation: 0, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18), side: const BorderSide(color: Color(0x0AFFFFFF)))),
    );
  }
}
