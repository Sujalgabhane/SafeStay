import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'screens/splash_screen.dart';
import 'screens/room_link_screen.dart';
import 'screens/home_sos_screen.dart';
import 'screens/voice_input_screen.dart';
import 'screens/text_input_screen.dart';
import 'screens/ai_companion_screen.dart';
import 'screens/live_status_screen.dart';
import 'screens/feedback_screen.dart';
import 'theme/app_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  runApp(const ProviderScope(child: SafeStayGuestApp()));
}

final _router = GoRouter(
  initialLocation: '/splash',
  routes: [
    GoRoute(path: '/splash', builder: (_, __) => const SplashScreen()),
    GoRoute(path: '/room-link', builder: (_, __) => const RoomLinkScreen()),
    GoRoute(path: '/home', builder: (_, __) => const HomeSOSScreen()),
    GoRoute(path: '/voice', builder: (_, __) => const VoiceInputScreen()),
    GoRoute(path: '/text', builder: (_, __) => const TextInputScreen()),
    GoRoute(path: '/companion/:incidentId', builder: (context, state) =>
      AICompanionScreen(incidentId: state.pathParameters['incidentId']!)),
    GoRoute(path: '/status/:incidentId', builder: (context, state) =>
      LiveStatusScreen(incidentId: state.pathParameters['incidentId']!)),
    GoRoute(path: '/feedback/:incidentId', builder: (context, state) =>
      FeedbackScreen(incidentId: state.pathParameters['incidentId']!)),
  ],
);

class SafeStayGuestApp extends StatelessWidget {
  const SafeStayGuestApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'SafeStay',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.darkTheme,
      routerConfig: _router,
    );
  }
}
