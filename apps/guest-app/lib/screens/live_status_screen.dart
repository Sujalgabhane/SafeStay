import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_theme.dart';

class LiveStatusScreen extends ConsumerStatefulWidget {
  const LiveStatusScreen({super.key, required this.incidentId});
  final String incidentId;
  @override
  ConsumerState<LiveStatusScreen> createState() => _LiveStatusScreenState();
}

class _LiveStatusScreenState extends ConsumerState<LiveStatusScreen>
    with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;

  // Demo status data
  final _currentStatus = 'en_route';
  final _steps = [
    {'status': 'pending', 'label': 'Report Received', 'done': true, 'time': '2 min ago'},
    {'status': 'assigned', 'label': 'Staff Assigned', 'done': true, 'time': '1m 52s ago'},
    {'status': 'acknowledged', 'label': 'Acknowledged', 'done': true, 'time': '1m 45s ago'},
    {'status': 'en_route', 'label': 'En Route to You', 'done': true, 'time': '1m 30s ago', 'current': true},
    {'status': 'on_scene', 'label': 'On Scene', 'done': false},
    {'status': 'resolved', 'label': 'Resolved', 'done': false},
  ];

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(vsync: this, duration: const Duration(milliseconds: 1500))..repeat(reverse: true);
  }

  @override
  void dispose() { _pulseController.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.bgPrimary,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back_ios_rounded, color: AppTheme.textPrimary, size: 20), onPressed: () => context.go('/companion/demo_incident_001')),
        title: const Text('Live Status', style: TextStyle(color: AppTheme.textPrimary, fontWeight: FontWeight.w600, fontSize: 17)),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Status banner
              AnimatedBuilder(
                animation: _pulseController,
                builder: (_, __) => Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: AppTheme.infoBlue.withOpacity(0.1 + _pulseController.value * 0.05),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppTheme.infoBlue.withOpacity(0.3)),
                  ),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.center, children: [
                    Container(
                      width: 56, height: 56,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: AppTheme.infoBlue.withOpacity(0.2),
                      ),
                      child: const Icon(Icons.directions_run_rounded, color: AppTheme.infoBlue, size: 28),
                    ),
                    const SizedBox(height: 12),
                    const Text('En Route to You', style: TextStyle(color: AppTheme.infoBlue, fontSize: 22, fontWeight: FontWeight.w800)),
                    const SizedBox(height: 4),
                    Text('Dr. Sarah Mitchell • Medical', style: TextStyle(color: AppTheme.textSecondary, fontSize: 14)),
                    const SizedBox(height: 8),
                    Text('ETA ~2 minutes', style: TextStyle(color: AppTheme.textMuted, fontSize: 13)),
                  ]),
                ),
              ),

              const SizedBox(height: 28),

              // Timeline
              const Text('Status Timeline', style: TextStyle(color: AppTheme.textSecondary, fontSize: 13, fontWeight: FontWeight.w600, letterSpacing: 0.5)),
              const SizedBox(height: 16),

              ..._steps.asMap().entries.map((entry) {
                final i = entry.key;
                final step = entry.value;
                final isCurrent = step['current'] == true;
                final isDone = step['done'] == true;
                final isLast = i == _steps.length - 1;

                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Connector
                    Column(children: [
                      AnimatedBuilder(
                        animation: _pulseController,
                        builder: (_, __) => Container(
                          width: 32, height: 32,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: isDone
                              ? (isCurrent ? AppTheme.infoBlue.withOpacity(0.2 + _pulseController.value * 0.1) : AppTheme.safeGreen.withOpacity(0.2))
                              : AppTheme.bgCard,
                            border: Border.all(
                              color: isDone ? (isCurrent ? AppTheme.infoBlue : AppTheme.safeGreen) : AppTheme.textMuted.withOpacity(0.3),
                              width: isCurrent ? 2 : 1,
                            ),
                          ),
                          child: Icon(
                            isDone ? (isCurrent ? Icons.directions_run_rounded : Icons.check_rounded) : Icons.radio_button_unchecked_rounded,
                            color: isDone ? (isCurrent ? AppTheme.infoBlue : AppTheme.safeGreen) : AppTheme.textMuted,
                            size: 16,
                          ),
                        ),
                      ),
                      if (!isLast)
                        Container(width: 2, height: 32, color: isDone ? AppTheme.safeGreen.withOpacity(0.3) : AppTheme.bgCard),
                    ]),

                    const SizedBox(width: 14),

                    // Label
                    Expanded(
                      child: Padding(
                        padding: EdgeInsets.only(top: 6, bottom: isLast ? 0 : 32),
                        child: Row(children: [
                          Text(
                            step['label'] as String,
                            style: TextStyle(
                              color: isDone ? AppTheme.textPrimary : AppTheme.textMuted,
                              fontSize: 15, fontWeight: isCurrent ? FontWeight.w700 : FontWeight.w400,
                            ),
                          ),
                          const Spacer(),
                          if (step['time'] != null)
                            Text(step['time'] as String, style: const TextStyle(color: AppTheme.textMuted, fontSize: 12)),
                        ]),
                      ),
                    ),
                  ],
                );
              }),

              const SizedBox(height: 32),

              // Calm message
              Container(
                width: double.infinity, padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: const Color(0xFF0F1D14),
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: AppTheme.safeGreen.withOpacity(0.25)),
                ),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    const Icon(Icons.favorite_rounded, color: AppTheme.safeGreen, size: 18),
                    const SizedBox(width: 8),
                    const Text('Stay Calm', style: TextStyle(color: AppTheme.safeGreen, fontWeight: FontWeight.w700, fontSize: 14)),
                  ]),
                  const SizedBox(height: 10),
                  const Text(
                    "Help is on the way immediately. Please sit down and keep breathing slowly. You are not alone.",
                    style: TextStyle(color: AppTheme.textSecondary, fontSize: 14, height: 1.6),
                  ),
                ]),
              ),

              const SizedBox(height: 20),

              // Back to companion
              GestureDetector(
                onTap: () => context.go('/companion/demo_incident_001'),
                child: Container(
                  width: double.infinity, padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppTheme.bgCard, borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: Colors.white.withOpacity(0.08)),
                  ),
                  child: const Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Icon(Icons.support_agent_rounded, color: AppTheme.companionBlue, size: 20),
                    SizedBox(width: 10),
                    Text('Talk to AI Companion', style: TextStyle(color: AppTheme.companionBlue, fontSize: 15, fontWeight: FontWeight.w600)),
                  ]),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
