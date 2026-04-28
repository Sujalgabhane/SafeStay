import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'screens/login_screen.dart';
import 'screens/incidents_screen.dart';
import 'screens/incident_detail_screen.dart';
import 'screens/profile_screen.dart';
import 'theme/staff_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ProviderScope(child: SafeStayStaffApp()));
}

final _router = GoRouter(
  initialLocation: '/login',
  routes: [
    GoRoute(path: '/login', builder: (_, __) => const StaffLoginScreen()),
    GoRoute(path: '/incidents', builder: (_, __) => const IncidentsScreen()),
    GoRoute(path: '/incident/:id', builder: (context, state) => IncidentDetailScreen(incidentId: state.pathParameters['id']!)),
    GoRoute(path: '/profile', builder: (_, __) => const ProfileScreen()),
  ],
);

class SafeStayStaffApp extends StatelessWidget {
  const SafeStayStaffApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'SafeStay Staff',
      debugShowCheckedModeBanner: false,
      theme: StaffTheme.darkTheme,
      routerConfig: _router,
    );
  }
}
