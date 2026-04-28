import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_theme.dart';

class TextInputScreen extends ConsumerStatefulWidget {
  const TextInputScreen({super.key});
  @override
  ConsumerState<TextInputScreen> createState() => _TextInputScreenState();
}

class _TextInputScreenState extends ConsumerState<TextInputScreen> {
  final _controller = TextEditingController();
  final _focusNode = FocusNode();

  final _quickPhrases = [
    'I need medical help',
    'There is a fire',
    'I feel unsafe',
    'I smell smoke',
    'Someone is threatening me',
    'I am injured',
    'Flooding in my room',
    'I cannot breathe',
  ];

  @override
  void initState() { super.initState(); _focusNode.requestFocus(); }
  @override
  void dispose() { _controller.dispose(); _focusNode.dispose(); super.dispose(); }

  void _send() {
    if (_controller.text.trim().isNotEmpty) {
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
        title: const Text('Describe Your Emergency', style: TextStyle(color: AppTheme.textPrimary, fontWeight: FontWeight.w600, fontSize: 17)),
      ),
      resizeToAvoidBottomInset: true,
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Text input
                    Container(
                      decoration: BoxDecoration(
                        color: AppTheme.bgCard,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: Colors.white.withOpacity(0.08)),
                      ),
                      child: TextField(
                        controller: _controller,
                        focusNode: _focusNode,
                        maxLines: 6,
                        style: const TextStyle(color: AppTheme.textPrimary, fontSize: 17, height: 1.6),
                        decoration: const InputDecoration(
                          hintText: 'Tell us what\'s happening...\n\nBe as specific as you can.',
                          hintStyle: TextStyle(color: AppTheme.textMuted, fontSize: 16, height: 1.6),
                          border: InputBorder.none,
                          contentPadding: EdgeInsets.all(20),
                        ),
                        onChanged: (_) => setState(() {}),
                      ),
                    ),

                    const SizedBox(height: 24),

                    // Quick phrases
                    const Text('Quick phrases', style: TextStyle(color: AppTheme.textMuted, fontSize: 13, fontWeight: FontWeight.w500, letterSpacing: 0.5)),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8, runSpacing: 8,
                      children: _quickPhrases.map((phrase) => GestureDetector(
                        onTap: () => setState(() {
                          _controller.text = phrase;
                          _controller.selection = TextSelection.fromPosition(TextPosition(offset: phrase.length));
                        }),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          decoration: BoxDecoration(
                            color: AppTheme.bgCard,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: Colors.white.withOpacity(0.1)),
                          ),
                          child: Text(phrase, style: const TextStyle(color: AppTheme.textSecondary, fontSize: 13)),
                        ),
                      )).toList(),
                    ),
                  ],
                ),
              ),
            ),

            // Send button
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
              child: SizedBox(
                width: double.infinity, height: 60,
                child: ElevatedButton(
                  onPressed: _controller.text.trim().isNotEmpty ? _send : null,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _controller.text.trim().isNotEmpty ? AppTheme.emergencyRed : AppTheme.bgCard,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                  ),
                  child: const Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Icon(Icons.emergency_rounded, size: 22),
                    SizedBox(width: 10),
                    Text('Send Emergency Report', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                  ]),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
