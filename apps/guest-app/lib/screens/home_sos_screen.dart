import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_theme.dart';
import '../widgets/emergency_button.dart';

class HomeSOSScreen extends ConsumerStatefulWidget {
  const HomeSOSScreen({super.key});
  @override
  ConsumerState<HomeSOSScreen> createState() => _HomeSOSScreenState();
}

class _HomeSOSScreenState extends ConsumerState<HomeSOSScreen>
    with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;
  bool _pressed = false;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2000),
    )..repeat();
  }

  @override
  void dispose() { _pulseController.dispose(); super.dispose(); }

  void _triggerSOS() async {
    HapticFeedback.heavyImpact();
    setState(() => _pressed = true);
    await Future.delayed(const Duration(milliseconds: 300));
    if (mounted) context.go('/companion/demo_incident_001');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.bgPrimary,
      body: SafeArea(
        child: Column(
          children: [
            // Top bar
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
              child: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    decoration: BoxDecoration(
                      color: AppTheme.bgCard,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: Colors.white.withOpacity(0.08)),
                    ),
                    child: Row(children: [
                      const Icon(Icons.hotel, color: AppTheme.textMuted, size: 16),
                      const SizedBox(width: 8),
                      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        const Text('The Grand Meridian', style: TextStyle(color: AppTheme.textPrimary, fontSize: 13, fontWeight: FontWeight.w600)),
                        Text('Room 301 · Floor 3', style: TextStyle(color: AppTheme.textMuted, fontSize: 11)),
                      ]),
                    ]),
                  ),
                  const Spacer(),
                  Container(
                    width: 10, height: 10,
                    decoration: const BoxDecoration(color: AppTheme.safeGreen, shape: BoxShape.circle),
                  ),
                  const SizedBox(width: 6),
                  const Text('Secure', style: TextStyle(color: AppTheme.safeGreen, fontSize: 12)),
                ],
              ),
            ),

            const Spacer(),

            // Main SOS button section
            Column(
              children: [
                Text(
                  'Emergency?',
                  style: TextStyle(color: AppTheme.textSecondary, fontSize: 18, letterSpacing: 0.5),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Hold the SOS button',
                  style: TextStyle(color: AppTheme.textPrimary, fontSize: 28, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 48),

                // Pulsing SOS button
                EmergencyButton(
                  pulseController: _pulseController,
                  pressed: _pressed,
                  onTap: _triggerSOS,
                ),

                const SizedBox(height: 48),
                Text(
                  'Help arrives in seconds',
                  style: TextStyle(color: AppTheme.textMuted, fontSize: 14),
                ),
              ],
            ),

            const Spacer(),

            // Secondary options
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 32),
              child: Row(children: [
                Expanded(child: _SecondaryButton(
                  icon: Icons.mic_rounded,
                  label: 'Voice',
                  onTap: () => context.go('/voice'),
                )),
                const SizedBox(width: 12),
                Expanded(child: _SecondaryButton(
                  icon: Icons.chat_bubble_outline_rounded,
                  label: 'Type',
                  onTap: () => context.go('/text'),
                )),
              ]),
            ),
          ],
        ),
      ),
    );
  }
}

class _SecondaryButton extends StatelessWidget {
  const _SecondaryButton({required this.icon, required this.label, required this.onTap});
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 16),
        decoration: BoxDecoration(
          color: AppTheme.bgCard,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: Colors.white.withOpacity(0.08)),
        ),
        child: Column(children: [
          Icon(icon, color: AppTheme.textSecondary, size: 22),
          const SizedBox(height: 6),
          Text(label, style: const TextStyle(color: AppTheme.textPrimary, fontSize: 13, fontWeight: FontWeight.w500)),
        ]),
      ),
    );
  }
}
