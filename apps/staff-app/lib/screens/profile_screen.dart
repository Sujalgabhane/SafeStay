import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/staff_theme.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});
  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  bool _notifications = true;
  bool _availableForReassign = true;
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: StaffTheme.bgPrimary,
      appBar: AppBar(
        backgroundColor: StaffTheme.bgSecondary,
        title: const Text('My Profile', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600)),
        leading: IconButton(icon: const Icon(Icons.arrow_back_ios_rounded, color: Colors.white, size: 20), onPressed: () => context.go('/incidents')),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(children: [
          // Avatar
          Container(
            width: 90, height: 90,
            decoration: BoxDecoration(shape: BoxShape.circle, gradient: const LinearGradient(colors: [Color(0xFFEC4899), Color(0xFF9D174D)]),
              boxShadow: [BoxShadow(color: const Color(0xFFEC4899).withOpacity(0.3), blurRadius: 20)]),
            child: const Center(child: Text('SM', style: TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w800))),
          ),
          const SizedBox(height: 16),
          const Text('Dr. Sarah Mitchell', style: TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text('Medical / Nurse', style: TextStyle(color: const Color(0xFFEC4899), fontSize: 14, fontWeight: FontWeight.w500)),
          Text('sarah.mitchell@grandmeridian.com', style: TextStyle(color: StaffTheme.textMuted, fontSize: 13)),
          const SizedBox(height: 28),

          // Stats
          Row(children: [
            for (final s in [
              {'label': 'Responded', 'value': '143', 'color': StaffTheme.primary},
              {'label': 'Avg Response', 'value': '42s', 'color': StaffTheme.safeGreen},
              {'label': 'Rating', 'value': '4.8⭐', 'color': const Color(0xFFEAB308)},
            ]) ...[
              Expanded(child: Container(
                padding: const EdgeInsets.symmetric(vertical: 16),
                decoration: BoxDecoration(color: StaffTheme.bgCard, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.white.withOpacity(0.06))),
                child: Column(children: [
                  Text(s['value'] as String, style: TextStyle(color: s['color'] as Color, fontSize: 20, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 4),
                  Text(s['label'] as String, style: const TextStyle(color: StaffTheme.textMuted, fontSize: 11)),
                ]),
              )),
              const SizedBox(width: 10),
            ],
          ]),
          const SizedBox(height: 24),

          // Settings
          Container(
            decoration: BoxDecoration(color: StaffTheme.bgCard, borderRadius: BorderRadius.circular(18), border: Border.all(color: Colors.white.withOpacity(0.06))),
            child: Column(children: [
              _settingRow('Push Notifications', 'Receive incident alerts', Icons.notifications_outlined, Switch(value: _notifications, onChanged: (v) => setState(() => _notifications = v), activeColor: StaffTheme.primary)),
              Divider(color: Colors.white.withOpacity(0.06), height: 1),
              _settingRow('Available for Reassignment', 'Allow coordinators to reassign', Icons.swap_horiz_rounded, Switch(value: _availableForReassign, onChanged: (v) => setState(() => _availableForReassign = v), activeColor: StaffTheme.safeGreen)),
            ]),
          ),

          const SizedBox(height: 24),
          SizedBox(
            width: double.infinity, height: 52,
            child: OutlinedButton.icon(
              onPressed: () => context.go('/login'),
              icon: const Icon(Icons.logout_rounded, color: StaffTheme.emergency, size: 18),
              label: const Text('Sign Out', style: TextStyle(color: StaffTheme.emergency, fontSize: 15, fontWeight: FontWeight.w600)),
              style: OutlinedButton.styleFrom(side: BorderSide(color: StaffTheme.emergency.withOpacity(0.3)), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
            ),
          ),
        ]),
      ),
    );
  }

  Widget _settingRow(String label, String subtitle, IconData icon, Widget trailing) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
      child: Row(children: [
        Icon(icon, color: StaffTheme.textMuted, size: 20),
        const SizedBox(width: 14),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label, style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w500)),
          Text(subtitle, style: const TextStyle(color: StaffTheme.textMuted, fontSize: 12)),
        ])),
        trailing,
      ]),
    );
  }
}
