import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:speech_to_text/speech_to_text.dart' as stt;
import '../theme/app_theme.dart';

class VoiceInputScreen extends ConsumerStatefulWidget {
  const VoiceInputScreen({super.key});
  @override
  ConsumerState<VoiceInputScreen> createState() => _VoiceInputScreenState();
}

class _VoiceInputScreenState extends ConsumerState<VoiceInputScreen>
    with SingleTickerProviderStateMixin {
  final stt.SpeechToText _speech = stt.SpeechToText();
  bool _isListening = false;
  String _transcript = '';
  late AnimationController _waveController;
  bool _initialized = false;

  @override
  void initState() {
    super.initState();
    _waveController = AnimationController(vsync: this, duration: const Duration(milliseconds: 800))..repeat(reverse: true);
    _initSpeech();
  }

  Future<void> _initSpeech() async {
    _initialized = await _speech.initialize(onError: (_) => setState(() => _isListening = false));
    setState(() {});
  }

  @override
  void dispose() { _speech.stop(); _waveController.dispose(); super.dispose(); }

  void _toggleListening() async {
    if (_isListening) {
      await _speech.stop();
      setState(() => _isListening = false);
    } else {
      if (_initialized) {
        await _speech.listen(
          onResult: (r) => setState(() => _transcript = r.recognizedWords),
          listenOptions: stt.SpeechListenOptions(cancelOnError: false, partialResults: true),
        );
        setState(() => _isListening = true);
      }
    }
  }

  void _send() {
    if (_transcript.trim().isNotEmpty) {
      context.go('/companion/demo_incident_001');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.bgPrimary,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back_ios_rounded, color: AppTheme.textPrimary, size: 20), onPressed: () => context.go('/home')),
        title: const Text('Voice Emergency', style: TextStyle(color: AppTheme.textPrimary, fontWeight: FontWeight.w600, fontSize: 17)),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              const Spacer(),

              // Status label
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 300),
                child: Text(
                  key: ValueKey(_isListening),
                  _isListening ? 'Listening...' : 'Tap to speak',
                  style: TextStyle(
                    color: _isListening ? AppTheme.emergencyRed : AppTheme.textSecondary,
                    fontSize: 18, fontWeight: FontWeight.w500,
                  ),
                ),
              ),

              const SizedBox(height: 40),

              // Waveform / mic button
              GestureDetector(
                onTap: _toggleListening,
                child: AnimatedBuilder(
                  animation: _waveController,
                  builder: (_, __) {
                    final scale = _isListening ? 1.0 + _waveController.value * 0.12 : 1.0;
                    return Transform.scale(
                      scale: scale,
                      child: Container(
                        width: 120, height: 120,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: _isListening ? AppTheme.emergencyRed : AppTheme.bgCard,
                          border: Border.all(color: _isListening ? AppTheme.emergencyRed : Colors.white.withOpacity(0.1), width: 2),
                          boxShadow: _isListening ? [BoxShadow(color: AppTheme.emergencyRed.withOpacity(0.4), blurRadius: 30, spreadRadius: 4)] : [],
                        ),
                        child: Icon(
                          _isListening ? Icons.stop_rounded : Icons.mic_rounded,
                          color: Colors.white,
                          size: 48,
                        ),
                      ),
                    );
                  },
                ),
              ),

              const SizedBox(height: 48),

              // Transcript box
              Container(
                width: double.infinity,
                constraints: const BoxConstraints(minHeight: 100),
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppTheme.bgCard,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: Colors.white.withOpacity(0.08)),
                ),
                child: Text(
                  _transcript.isEmpty ? 'Your words will appear here...' : _transcript,
                  style: TextStyle(
                    color: _transcript.isEmpty ? AppTheme.textMuted : AppTheme.textPrimary,
                    fontSize: 16, height: 1.5,
                  ),
                ),
              ),

              const Spacer(),

              // Send button
              SizedBox(
                width: double.infinity,
                height: 60,
                child: ElevatedButton(
                  onPressed: _transcript.isNotEmpty ? _send : null,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _transcript.isNotEmpty ? AppTheme.emergencyRed : AppTheme.bgCard,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                  ),
                  child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                    const Icon(Icons.send_rounded, size: 20),
                    const SizedBox(width: 10),
                    const Text('Send Emergency Report', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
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
