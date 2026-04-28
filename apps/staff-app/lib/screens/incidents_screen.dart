import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/staff_theme.dart';

class _Incident {
  final String id, crisisType, roomNumber, floorNumber, status, guestInput, assignedTo;
  final int severity;
  final DateTime createdAt;
  const _Incident({required this.id, required this.crisisType, required this.roomNumber, required this.floorNumber, required this.status, required this.guestInput, required this.assignedTo, required this.severity, required this.createdAt});
}

final _incidents = [
  _Incident(id: 'inc_med_001', crisisType: 'medical', roomNumber: '301', floorNumber: '3', status: 'en_route', guestInput: 'I have severe chest pain and I cannot breathe properly.', assignedTo: 'Dr. Sarah Mitchell', severity: 5, createdAt: DateTime.now().subtract(const Duration(minutes: 8))),
  _Incident(id: 'inc_sec_001', crisisType: 'security', roomNumber: '501', floorNumber: '5', status: 'acknowledged', guestInput: 'Someone is trying to force open my room door.', assignedTo: 'Marcus Thompson', severity: 4, createdAt: DateTime.now().subtract(const Duration(minutes: 4))),
  _Incident(id: 'inc_fire_001', crisisType: 'fire', roomNumber: '202', floorNumber: '2', status: 'escalated_tier1', guestInput: 'There is smoke coming from under the bathroom door.', assignedTo: 'Marcus Thompson', severity: 4, createdAt: DateTime.now().subtract(const Duration(minutes: 12))),
  _Incident(id: 'inc_har_001', crisisType: 'harassment', roomNumber: '102', floorNumber: '1', status: 'pending', guestInput: 'The person next door is banging walls and threatening me.', assignedTo: '', severity: 3, createdAt: DateTime.now().subtract(const Duration(minutes: 2))),
];

class IncidentsScreen extends ConsumerStatefulWidget {
  const IncidentsScreen({super.key});
  @override
  ConsumerState<IncidentsScreen> createState() => _IncidentsScreenState();
}

class _IncidentsScreenState extends ConsumerState<IncidentsScreen>
    with SingleTickerProviderStateMixin {
  late AnimationController _notifController;
  bool _available = false;

  final _typeIcons = <String, IconData>{
    'medical': Icons.local_hospital_rounded, 'fire': Icons.local_fire_department_rounded,
    'security': Icons.security_rounded, 'harassment': Icons.warning_amber_rounded,
    'maintenance': Icons.build_rounded, 'unknown': Icons.help_rounded,
  };
  final _typeColors = <String, Color>{
    'medical': Color(0xFFEC4899), 'fire': Color(0xFFF97316),
    'security': Color(0xFFA855F7), 'harassment': Color(0xFFF43F5E),
    'maintenance': Color(0xFFEAB308), 'unknown': Color(0xFF6B7280),
  };

  @override
  void initState() {
    super.initState();
    _notifController = AnimationController(vsync: this, duration: const Duration(milliseconds: 800))..repeat(reverse: true);
  }

  @override
  void dispose() { _notifController.dispose(); super.dispose(); }

  String _timeAgo(DateTime d) {
    final diff = DateTime.now().difference(d);
    if (diff.inSeconds < 60) return '${diff.inSeconds}s ago';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    return '${diff.inHours}h ago';
  }

  Color _statusColor(String s) => switch(s) {
    'pending' => const Color(0xFFEAB308), 'assigned' => const Color(0xFF3B82F6),
    'acknowledged' => const Color(0xFF06B6D4), 'en_route' => const Color(0xFF818CF8),
    'on_scene' => const Color(0xFFA855F7), 'resolved' => const Color(0xFF22C55E),
    'escalated_tier1' => const Color(0xFFF97316), 'escalated_tier2' => const Color(0xFFEF4444),
    _ => const Color(0xFF6B7280),
  };

  String _statusLabel(String s) => switch(s) {
    'pending' => 'Pending', 'assigned' => 'Assigned', 'acknowledged' => 'Acknowledged',
    'en_route' => 'En Route', 'on_scene' => 'On Scene', 'resolved' => 'Resolved',
    'escalated_tier1' => 'Escalated — Supervisor', 'escalated_tier2' => 'Escalated — Emergency',
    _ => s,
  };

  @override
  Widget build(BuildContext context) {
    final criticalCount = _incidents.where((i) => i.severity >= 4 && i.status != 'resolved').length;

    return Scaffold(
      backgroundColor: StaffTheme.bgPrimary,
      appBar: AppBar(
        backgroundColor: StaffTheme.bgSecondary,
        title: Row(children: [
          Container(width: 8, height: 8, decoration: BoxDecoration(shape: BoxShape.circle, color: _available ? StaffTheme.safeGreen : StaffTheme.warningOrange)),
          const SizedBox(width: 10),
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const Text('SafeStay Staff', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w700)),
            Text(_available ? 'Available' : 'On Duty', style: TextStyle(color: _available ? StaffTheme.safeGreen : StaffTheme.warningOrange, fontSize: 11)),
          ]),
        ]),
        actions: [
          Switch(
            value: _available,
            onChanged: (v) { setState(() => _available = v); HapticFeedback.lightImpact(); },
            activeColor: StaffTheme.safeGreen,
          ),
          const SizedBox(width: 8),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(height: 1, color: Colors.white.withOpacity(0.06)),
        ),
      ),
      body: Column(
        children: [
          // Critical alert banner
          if (criticalCount > 0)
            AnimatedBuilder(
              animation: _notifController,
              builder: (_, __) => Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                color: StaffTheme.emergency.withOpacity(0.15 + _notifController.value * 0.05),
                child: Row(children: [
                  Icon(Icons.priority_high_rounded, color: StaffTheme.emergency, size: 18),
                  const SizedBox(width: 10),
                  Text('$criticalCount critical incident${criticalCount > 1 ? 's' : ''} require your attention', style: TextStyle(color: StaffTheme.emergency, fontSize: 13, fontWeight: FontWeight.w600)),
                ]),
              ),
            ),

          // Stats row
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
            child: Row(children: [
              for (final item in [
                {'label': 'Active', 'value': '${_incidents.where((i) => i.status != 'resolved').length}', 'color': const Color(0xFFF97316)},
                {'label': 'Critical', 'value': '$criticalCount', 'color': const Color(0xFFEF4444)},
                {'label': 'My Cases', 'value': '2', 'color': const Color(0xFF3B82F6)},
              ]) ...[
                Expanded(child: Container(
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  margin: const EdgeInsets.only(right: 10),
                  decoration: BoxDecoration(color: StaffTheme.bgCard, borderRadius: BorderRadius.circular(14), border: Border.all(color: Colors.white.withOpacity(0.06))),
                  child: Column(children: [
                    Text(item['value'] as String, style: TextStyle(color: item['color'] as Color, fontSize: 22, fontWeight: FontWeight.w800)),
                    Text(item['label'] as String, style: const TextStyle(color: StaffTheme.textMuted, fontSize: 11)),
                  ]),
                )),
              ],
            ]),
          ),

          const SizedBox(height: 16),

          // Incidents list
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: _incidents.length,
              itemBuilder: (context, i) {
                final incident = _incidents[i];
                final accent = _typeColors[incident.crisisType] ?? const Color(0xFF6B7280);
                final isCritical = incident.severity >= 4 && incident.status != 'resolved';

                return GestureDetector(
                  onTap: () { HapticFeedback.mediumImpact(); context.go('/incident/${incident.id}'); },
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: StaffTheme.bgCard,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: isCritical ? accent.withOpacity(0.4) : Colors.white.withOpacity(0.07)),
                      boxShadow: isCritical ? [BoxShadow(color: accent.withOpacity(0.12), blurRadius: 16, spreadRadius: 0)] : [],
                    ),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Row(children: [
                        Container(
                          width: 38, height: 38,
                          decoration: BoxDecoration(borderRadius: BorderRadius.circular(12), color: accent.withOpacity(0.15)),
                          child: Icon(_typeIcons[incident.crisisType], color: accent, size: 20),
                        ),
                        const SizedBox(width: 12),
                        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text('${incident.crisisType.toUpperCase()} · Room ${incident.roomNumber}', style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w700)),
                          Text('Floor ${incident.floorNumber} · ${_timeAgo(incident.createdAt)}', style: const TextStyle(color: StaffTheme.textMuted, fontSize: 12)),
                        ])),
                        Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(borderRadius: BorderRadius.circular(8), color: _statusColor(incident.status).withOpacity(0.15)),
                            child: Text(_statusLabel(incident.status), style: TextStyle(color: _statusColor(incident.status), fontSize: 10, fontWeight: FontWeight.w600)),
                          ),
                          const SizedBox(height: 4),
                          Text('S${incident.severity}', style: TextStyle(color: incident.severity >= 4 ? StaffTheme.emergency : StaffTheme.textMuted, fontSize: 12, fontWeight: FontWeight.w700)),
                        ]),
                      ]),
                      const SizedBox(height: 12),
                      Text(incident.guestInput, style: const TextStyle(color: StaffTheme.textSecondary, fontSize: 13, height: 1.4), maxLines: 2, overflow: TextOverflow.ellipsis),
                      if (incident.assignedTo.isNotEmpty) ...[
                        const SizedBox(height: 10),
                        Row(children: [
                          const Icon(Icons.person_outline_rounded, color: StaffTheme.textMuted, size: 14),
                          const SizedBox(width: 6),
                          Text(incident.assignedTo, style: const TextStyle(color: StaffTheme.textMuted, fontSize: 12)),
                        ]),
                      ],
                    ]),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
