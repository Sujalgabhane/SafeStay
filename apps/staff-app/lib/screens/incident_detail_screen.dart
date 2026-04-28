import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/staff_theme.dart';

class IncidentDetailScreen extends ConsumerStatefulWidget {
  const IncidentDetailScreen({super.key, required this.incidentId});
  final String incidentId;
  @override
  ConsumerState<IncidentDetailScreen> createState() => _IncidentDetailScreenState();
}

class _IncidentDetailScreenState extends ConsumerState<IncidentDetailScreen>
    with TickerProviderStateMixin {
  late AnimationController _timerController;
  String _currentStatus = 'en_route';
  bool _resolving = false;
  final _notesCtrl = TextEditingController();

  final _statusFlow = ['pending', 'assigned', 'acknowledged', 'en_route', 'on_scene', 'resolved'];
  final _statusLabels = {'pending': 'Pending', 'assigned': 'Assigned', 'acknowledged': 'Acknowledged', 'en_route': 'En Route', 'on_scene': 'On Scene', 'resolved': 'Resolved'};

  @override
  void initState() {
    super.initState();
    _timerController = AnimationController(vsync: this, duration: const Duration(milliseconds: 1200))..repeat(reverse: true);
  }

  @override
  void dispose() { _timerController.dispose(); _notesCtrl.dispose(); super.dispose(); }

  void _advanceStatus() {
    HapticFeedback.mediumImpact();
    final idx = _statusFlow.indexOf(_currentStatus);
    if (idx < _statusFlow.length - 1) {
      setState(() => _currentStatus = _statusFlow[idx + 1]);
    }
  }

  void _resolve() {
    HapticFeedback.heavyImpact();
    setState(() { _currentStatus = 'resolved'; _resolving = false; });
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
      content: Text('Incident resolved and logged'), backgroundColor: Color(0xFF22C55E),
      behavior: SnackBarBehavior.floating,
    ));
  }

  @override
  Widget build(BuildContext context) {
    final idx = _statusFlow.indexOf(_currentStatus);
    final isResolved = _currentStatus == 'resolved';

    return Scaffold(
      backgroundColor: StaffTheme.bgPrimary,
      appBar: AppBar(
        backgroundColor: StaffTheme.bgSecondary,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_rounded, color: Colors.white, size: 20),
          onPressed: () => context.go('/incidents'),
        ),
        title: const Text('Incident Detail', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600)),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Crisis header card
            Container(
              width: double.infinity, padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(20),
                color: const Color(0xFF1A0A14),
                border: Border.all(color: const Color(0xFFEC4899).withOpacity(0.3)),
              ),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Container(width: 44, height: 44, decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), color: const Color(0xFFEC4899).withOpacity(0.15)),
                    child: const Icon(Icons.local_hospital_rounded, color: Color(0xFFEC4899), size: 24)),
                  const SizedBox(width: 14),
                  Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Text('MEDICAL EMERGENCY', style: TextStyle(color: Color(0xFFEC4899), fontSize: 13, fontWeight: FontWeight.w700, letterSpacing: 0.5)),
                    const Text('Room 301 · Floor 3', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w700)),
                  ]),
                  const Spacer(),
                  Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                    Container(padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4), decoration: BoxDecoration(borderRadius: BorderRadius.circular(8), color: const Color(0xFFEF4444).withOpacity(0.2)),
                      child: const Text('SEV 5', style: TextStyle(color: Color(0xFFEF4444), fontSize: 13, fontWeight: FontWeight.w800))),
                    const SizedBox(height: 4),
                    const Text('8 min ago', style: TextStyle(color: StaffTheme.textMuted, fontSize: 12)),
                  ]),
                ]),
              ]),
            ),

            const SizedBox(height: 16),

            // AI Brief
            Container(
              width: double.infinity, padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), color: const Color(0xFF0F0F1A), border: Border.all(color: const Color(0xFFEF4444).withOpacity(0.2))),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: const [
                  Icon(Icons.psychology_alt_rounded, color: Color(0xFFEF4444), size: 16),
                  SizedBox(width: 8),
                  Text('AI Staff Brief', style: TextStyle(color: Color(0xFFEF4444), fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.5)),
                ]),
                const SizedBox(height: 10),
                const Text(
                  'LIFE-THREATENING: Guest in Room 301 reporting severe chest pain and breathing difficulty. Alone. Possible cardiac event. Ensure AED is brought. Call 911 standby.',
                  style: TextStyle(color: Colors.white, fontSize: 15, height: 1.6),
                ),
              ]),
            ),

            const SizedBox(height: 16),

            // Key facts
            Container(
              width: double.infinity, padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), color: StaffTheme.bgCard, border: Border.all(color: Colors.white.withOpacity(0.07))),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                const Text('KEY FACTS', style: TextStyle(color: StaffTheme.textMuted, fontSize: 12, fontWeight: FontWeight.w600, letterSpacing: 1)),
                const SizedBox(height: 12),
                for (final fact in ['Chest pain', 'Difficulty breathing', 'Guest alone', 'Possible cardiac event'])
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Row(children: [
                      Container(width: 6, height: 6, margin: const EdgeInsets.only(right: 12, top: 1), decoration: const BoxDecoration(color: Color(0xFFEF4444), shape: BoxShape.circle)),
                      Text(fact, style: const TextStyle(color: Colors.white, fontSize: 14)),
                    ]),
                  ),
              ]),
            ),

            const SizedBox(height: 16),

            // Status timeline
            Container(
              width: double.infinity, padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), color: StaffTheme.bgCard, border: Border.all(color: Colors.white.withOpacity(0.07))),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                const Text('STATUS', style: TextStyle(color: StaffTheme.textMuted, fontSize: 12, fontWeight: FontWeight.w600, letterSpacing: 1)),
                const SizedBox(height: 16),
                ..._statusFlow.asMap().entries.map((e) {
                  final done = e.key <= idx;
                  final current = e.key == idx;
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 14),
                    child: Row(children: [
                      AnimatedBuilder(
                        animation: _timerController,
                        builder: (_, __) => Container(
                          width: 28, height: 28,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: done ? (current ? StaffTheme.primary.withOpacity(0.2 + _timerController.value * 0.1) : StaffTheme.safeGreen.withOpacity(0.2)) : Colors.white.withOpacity(0.05),
                            border: Border.all(color: done ? (current ? StaffTheme.primary : StaffTheme.safeGreen) : Colors.white.withOpacity(0.15)),
                          ),
                          child: Icon(done ? (current ? Icons.radio_button_on_rounded : Icons.check_rounded) : Icons.radio_button_off_rounded,
                            color: done ? (current ? StaffTheme.primary : StaffTheme.safeGreen) : StaffTheme.textMuted, size: 14),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Text(_statusLabels[e.value] ?? e.value, style: TextStyle(color: done ? Colors.white : StaffTheme.textMuted, fontSize: 14, fontWeight: current ? FontWeight.w700 : FontWeight.w400)),
                      if (current) ...[
                        const Spacer(),
                        AnimatedBuilder(
                          animation: _timerController,
                          builder: (_, __) => Container(
                            width: 8, height: 8,
                            decoration: BoxDecoration(shape: BoxShape.circle, color: StaffTheme.primary.withOpacity(0.6 + _timerController.value * 0.4)),
                          ),
                        ),
                      ],
                    ]),
                  );
                }),
              ]),
            ),

            const SizedBox(height: 20),

            // Action buttons
            if (!isResolved) ...[
              SizedBox(
                width: double.infinity, height: 58,
                child: ElevatedButton.icon(
                  onPressed: _currentStatus != 'resolved' ? _advanceStatus : null,
                  icon: const Icon(Icons.arrow_forward_rounded),
                  label: Text(
                    _currentStatus == 'en_route' ? 'Mark On Scene' :
                    _currentStatus == 'on_scene' ? 'Mark Resolved' :
                    'Advance Status',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: StaffTheme.primary,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  ),
                ),
              ),

              const SizedBox(height: 12),

              // Resolution notes
              if (_currentStatus == 'on_scene') ...[
                TextField(
                  controller: _notesCtrl,
                  maxLines: 3,
                  style: const TextStyle(color: Colors.white, fontSize: 14),
                  decoration: InputDecoration(
                    hintText: 'Add resolution notes...',
                    hintStyle: const TextStyle(color: StaffTheme.textMuted),
                    filled: true, fillColor: StaffTheme.bgCard,
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide.none),
                    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: Colors.white.withOpacity(0.07))),
                    contentPadding: const EdgeInsets.all(16),
                  ),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity, height: 58,
                  child: ElevatedButton.icon(
                    onPressed: _resolve,
                    icon: const Icon(Icons.check_circle_rounded),
                    label: const Text('Resolve Incident', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                    style: ElevatedButton.styleFrom(backgroundColor: StaffTheme.safeGreen, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
                  ),
                ),
              ],
            ] else
              Container(
                width: double.infinity, padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), color: StaffTheme.safeGreen.withOpacity(0.08), border: Border.all(color: StaffTheme.safeGreen.withOpacity(0.3))),
                child: const Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  Icon(Icons.check_circle_rounded, color: StaffTheme.safeGreen, size: 22),
                  SizedBox(width: 12),
                  Text('Incident Resolved', style: TextStyle(color: StaffTheme.safeGreen, fontSize: 16, fontWeight: FontWeight.w700)),
                ]),
              ),
          ],
        ),
      ),
    );
  }
}
