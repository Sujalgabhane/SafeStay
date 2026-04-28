import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_theme.dart';

class FeedbackScreen extends ConsumerStatefulWidget {
  const FeedbackScreen({super.key, required this.incidentId});
  final String incidentId;
  @override
  ConsumerState<FeedbackScreen> createState() => _FeedbackScreenState();
}

class _FeedbackScreenState extends ConsumerState<FeedbackScreen> {
  int _rating = 0;
  final _notesCtrl = TextEditingController();
  bool _submitted = false;

  @override
  void dispose() { _notesCtrl.dispose(); super.dispose(); }

  void _submit() {
    if (_rating == 0) return;
    setState(() => _submitted = true);
  }

  @override
  Widget build(BuildContext context) {
    if (_submitted) {
      return Scaffold(
        backgroundColor: AppTheme.bgPrimary,
        body: Center(
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            Container(
              width: 80, height: 80,
              decoration: BoxDecoration(shape: BoxShape.circle, color: AppTheme.safeGreen.withOpacity(0.15)),
              child: const Icon(Icons.check_circle_outline_rounded, color: AppTheme.safeGreen, size: 44),
            ),
            const SizedBox(height: 20),
            const Text('Thank You', style: TextStyle(color: Colors.white, fontSize: 26, fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            Text('Your feedback helps us improve', style: TextStyle(color: AppTheme.textMuted, fontSize: 14)),
            const SizedBox(height: 40),
            ElevatedButton(
              onPressed: () => context.go('/home'),
              child: const Text('Back to Home'),
            ),
          ]),
        ),
      );
    }

    return Scaffold(
      backgroundColor: AppTheme.bgPrimary,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text('Rate Your Experience', style: TextStyle(color: AppTheme.textPrimary, fontWeight: FontWeight.w600, fontSize: 17)),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: double.infinity, padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppTheme.safeGreen.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppTheme.safeGreen.withOpacity(0.2)),
                ),
                child: const Row(children: [
                  Icon(Icons.check_circle_rounded, color: AppTheme.safeGreen, size: 24),
                  SizedBox(width: 12),
                  Expanded(child: Text('Your incident has been resolved. We hope you are safe.', style: TextStyle(color: AppTheme.textSecondary, fontSize: 14, height: 1.4))),
                ]),
              ),

              const SizedBox(height: 36),
              const Text('How would you rate the response?', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w700)),
              const SizedBox(height: 20),

              // Star rating
              Row(mainAxisAlignment: MainAxisAlignment.center,
                children: List.generate(5, (i) {
                  final star = i + 1;
                  return GestureDetector(
                    onTap: () => setState(() => _rating = star),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 6),
                      child: Icon(
                        _rating >= star ? Icons.star_rounded : Icons.star_border_rounded,
                        color: _rating >= star ? const Color(0xFFFFBF00) : AppTheme.textMuted,
                        size: 48,
                      ),
                    ),
                  );
                }),
              ),

              if (_rating > 0) ...[
                const SizedBox(height: 8),
                Center(child: Text(
                  ['Poor', 'Fair', 'Good', 'Great', 'Excellent!'][_rating - 1],
                  style: TextStyle(
                    color: <int, Color>{
                      1: AppTheme.emergencyRed,
                      2: AppTheme.warningOrange,
                      3: AppTheme.infoBlue,
                      4: AppTheme.safeGreen,
                      5: AppTheme.safeGreen,
                    }[_rating] ?? AppTheme.textSecondary,
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                )),
              ],

              const SizedBox(height: 28),
              const Text('Additional comments (optional)', style: TextStyle(color: AppTheme.textSecondary, fontSize: 13)),
              const SizedBox(height: 10),
              Container(
                decoration: BoxDecoration(color: AppTheme.bgCard, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.white.withOpacity(0.08))),
                child: TextField(
                  controller: _notesCtrl,
                  maxLines: 4,
                  style: const TextStyle(color: AppTheme.textPrimary, fontSize: 15),
                  decoration: const InputDecoration(hintText: 'Tell us more...', hintStyle: TextStyle(color: AppTheme.textMuted), border: InputBorder.none, contentPadding: EdgeInsets.all(16)),
                ),
              ),

              const Spacer(),
              SizedBox(width: double.infinity, height: 60,
                child: ElevatedButton(
                  onPressed: _rating > 0 ? _submit : null,
                  style: ElevatedButton.styleFrom(backgroundColor: _rating > 0 ? AppTheme.safeGreen : AppTheme.bgCard, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18))),
                  child: const Text('Submit Feedback', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: Colors.white)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
