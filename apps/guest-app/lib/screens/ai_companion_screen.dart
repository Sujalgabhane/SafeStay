import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_theme.dart';

class AICompanionScreen extends ConsumerStatefulWidget {
  const AICompanionScreen({super.key, required this.incidentId});
  final String incidentId;
  @override
  ConsumerState<AICompanionScreen> createState() => _AICompanionScreenState();
}

class _AICompanionScreenState extends ConsumerState<AICompanionScreen>
    with TickerProviderStateMixin {
  late AnimationController _avatarGlow;
  late AnimationController _waveController;

  // Demo conversation
  final List<_Message> _messages = [
    _Message(
      role: 'assistant',
      text: "I'm here with you. Help is on the way immediately. Are you alone right now?",
      timestamp: DateTime.now().subtract(const Duration(seconds: 30)),
    ),
    _Message(
      role: 'user',
      text: "Yes I'm alone, the chest pain is very bad",
      timestamp: DateTime.now().subtract(const Duration(seconds: 20)),
    ),
    _Message(
      role: 'assistant',
      text: "Please sit or lie down right now. Unlock your door if you can. Dr. Sarah Mitchell is already on the way to you.",
      timestamp: DateTime.now().subtract(const Duration(seconds: 10)),
    ),
  ];

  final _controller = TextEditingController();
  final _scrollController = ScrollController();
  bool _aiSpeaking = true;
  bool _userListening = false;

  @override
  void initState() {
    super.initState();
    _avatarGlow = AnimationController(vsync: this, duration: const Duration(milliseconds: 2500))..repeat(reverse: true);
    _waveController = AnimationController(vsync: this, duration: const Duration(milliseconds: 500))..repeat(reverse: true);
    Future.delayed(const Duration(milliseconds: 2000), () {
      if (mounted) setState(() => _aiSpeaking = false);
    });
  }

  @override
  void dispose() { _avatarGlow.dispose(); _waveController.dispose(); _controller.dispose(); _scrollController.dispose(); super.dispose(); }

  void _sendMessage() {
    if (_controller.text.trim().isEmpty) return;
    final msg = _controller.text.trim();
    setState(() {
      _messages.add(_Message(role: 'user', text: msg, timestamp: DateTime.now()));
      _controller.clear();
      _aiSpeaking = true;
    });
    Future.delayed(const Duration(milliseconds: 1500), () {
      if (mounted) {
        setState(() {
          _messages.add(_Message(
            role: 'assistant',
            text: "I hear you. Stay calm — help is already coming to you. Can you unlock your room door?",
            timestamp: DateTime.now(),
          ));
          _aiSpeaking = false;
        });
        _scrollController.animateTo(_scrollController.position.maxScrollExtent, duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF080C14),
      body: SafeArea(
        child: Column(
          children: [
            // Header
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
              decoration: const BoxDecoration(
                border: Border(bottom: BorderSide(color: Color(0x0DFFFFFF))),
              ),
              child: Row(children: [
                // Status indicator
                Row(children: [
                  Container(
                    width: 8, height: 8,
                    decoration: const BoxDecoration(color: AppTheme.safeGreen, shape: BoxShape.circle),
                  ),
                  const SizedBox(width: 8),
                  const Text('Help is on the way', style: TextStyle(color: AppTheme.safeGreen, fontSize: 14, fontWeight: FontWeight.w600)),
                ]),
                const Spacer(),
                GestureDetector(
                  onTap: () => context.go('/status/demo_incident_001'),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: const Color(0xFF1C2030),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: Colors.white.withOpacity(0.08)),
                    ),
                    child: const Text('View Status', style: TextStyle(color: AppTheme.textSecondary, fontSize: 12)),
                  ),
                ),
              ]),
            ),

            // Avatar section
            Container(
              padding: const EdgeInsets.symmetric(vertical: 28),
              child: Column(children: [
                // Glowing avatar
                AnimatedBuilder(
                  animation: _avatarGlow,
                  builder: (_, __) {
                    return Container(
                      width: 88, height: 88,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        gradient: const RadialGradient(colors: [Color(0xFF60A5FA), Color(0xFF3B82F6)]),
                        boxShadow: [
                          BoxShadow(
                            color: const Color(0xFF3B82F6).withOpacity(0.3 + _avatarGlow.value * 0.3),
                            blurRadius: 24 + _avatarGlow.value * 20,
                            spreadRadius: 4,
                          ),
                        ],
                      ),
                      child: const Icon(Icons.support_agent_rounded, color: Colors.white, size: 44),
                    );
                  },
                ),
                const SizedBox(height: 12),
                const Text('SafeStay AI Companion', style: TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.w600)),
                const SizedBox(height: 4),
                AnimatedBuilder(
                  animation: _waveController,
                  builder: (_, __) {
                    return Text(
                      _aiSpeaking ? '● Speaking...' : '○ Listening...',
                      style: TextStyle(
                        color: _aiSpeaking ? const Color(0xFF60A5FA) : const Color(0xFF34D399),
                        fontSize: 12, fontWeight: FontWeight.w500,
                      ),
                    );
                  },
                ),
              ]),
            ),

            // Chat transcript
            Expanded(
              child: ListView.builder(
                controller: _scrollController,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _messages.length,
                itemBuilder: (context, i) {
                  final msg = _messages[i];
                  final isAI = msg.role == 'assistant';
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: isAI ? MainAxisAlignment.start : MainAxisAlignment.end,
                      children: [
                        if (isAI) ...[
                          Container(
                            width: 28, height: 28, margin: const EdgeInsets.only(right: 8, top: 2),
                            decoration: const BoxDecoration(
                              shape: BoxShape.circle,
                              gradient: LinearGradient(colors: [Color(0xFF60A5FA), Color(0xFF3B82F6)]),
                            ),
                            child: const Icon(Icons.support_agent_rounded, color: Colors.white, size: 14),
                          ),
                        ],
                        Flexible(
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                            decoration: BoxDecoration(
                              color: isAI ? const Color(0xFF1B2A45) : const Color(0xFF1A1F2E),
                              borderRadius: BorderRadius.circular(18).copyWith(
                                bottomLeft: isAI ? const Radius.circular(4) : null,
                                bottomRight: !isAI ? const Radius.circular(4) : null,
                              ),
                              border: Border.all(
                                color: isAI ? const Color(0x1A3B82F6) : Colors.white.withOpacity(0.06),
                              ),
                            ),
                            child: Text(msg.text, style: TextStyle(
                              color: isAI ? const Color(0xFFBFD9FF) : AppTheme.textPrimary,
                              fontSize: 15, height: 1.5,
                            )),
                          ),
                        ),
                        if (!isAI) const SizedBox(width: 8),
                      ],
                    ),
                  );
                },
              ),
            ),

            // Input area
            Container(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
              decoration: const BoxDecoration(border: Border(top: BorderSide(color: Color(0x0DFFFFFF)))),
              child: Row(children: [
                Expanded(
                  child: Container(
                    decoration: BoxDecoration(
                      color: const Color(0xFF1A1F2E),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.white.withOpacity(0.08)),
                    ),
                    child: Row(children: [
                      Expanded(
                        child: TextField(
                          controller: _controller,
                          style: const TextStyle(color: Colors.white, fontSize: 15),
                          decoration: const InputDecoration(
                            hintText: 'Type a message...',
                            hintStyle: TextStyle(color: Color(0xFF475569)),
                            border: InputBorder.none,
                            contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                          ),
                          onSubmitted: (_) => _sendMessage(),
                        ),
                      ),
                      const SizedBox(width: 4),
                    ]),
                  ),
                ),
                const SizedBox(width: 10),
                GestureDetector(
                  onTap: _sendMessage,
                  child: Container(
                    width: 48, height: 48,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: const LinearGradient(
                        colors: [Color(0xFF60A5FA), Color(0xFF3B82F6)],
                        begin: Alignment.topLeft, end: Alignment.bottomRight,
                      ),
                      boxShadow: [BoxShadow(color: const Color(0xFF3B82F6).withOpacity(0.4), blurRadius: 12)],
                    ),
                    child: const Icon(Icons.send_rounded, color: Colors.white, size: 22),
                  ),
                ),
              ]),
            ),
          ],
        ),
      ),
    );
  }
}

class _Message {
  final String role;
  final String text;
  final DateTime timestamp;
  const _Message({required this.role, required this.text, required this.timestamp});
}
