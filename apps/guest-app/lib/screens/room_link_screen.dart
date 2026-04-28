import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_theme.dart';

class RoomLinkScreen extends ConsumerStatefulWidget {
  const RoomLinkScreen({super.key});
  @override
  ConsumerState<RoomLinkScreen> createState() => _RoomLinkScreenState();
}

class _RoomLinkScreenState extends ConsumerState<RoomLinkScreen> {
  final _codeCtrl = TextEditingController();
  bool _loading = false;

  void _link() async {
    if (_codeCtrl.text.length < 4) return;
    setState(() => _loading = true);
    await Future.delayed(const Duration(milliseconds: 1000));
    if (mounted) context.go('/home');
  }

  @override
  void dispose() { _codeCtrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.bgPrimary,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(28),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 24),
              Container(
                width: 56, height: 56,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(16),
                  gradient: const LinearGradient(colors: [AppTheme.emergencyRed, AppTheme.emergencyRedDark]),
                ),
                child: const Icon(Icons.hotel_class_rounded, color: Colors.white, size: 28),
              ),
              const SizedBox(height: 24),
              const Text('Link Your Room', style: TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w800)),
              const SizedBox(height: 8),
              Text('Enter the code found on your room TV or key card', style: TextStyle(color: AppTheme.textSecondary, fontSize: 15, height: 1.5)),
              const SizedBox(height: 40),

              // Code input
              TextField(
                controller: _codeCtrl,
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w700, letterSpacing: 12),
                keyboardType: TextInputType.number,
                maxLength: 6,
                decoration: InputDecoration(
                  hintText: '000000',
                  hintStyle: TextStyle(color: AppTheme.textMuted, fontSize: 32, letterSpacing: 12),
                  counterText: '',
                  filled: true,
                  fillColor: AppTheme.bgCard,
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(20), borderSide: BorderSide.none),
                  enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(20), borderSide: BorderSide(color: Colors.white.withOpacity(0.08))),
                  focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(20), borderSide: const BorderSide(color: AppTheme.emergencyRed, width: 2)),
                  contentPadding: const EdgeInsets.symmetric(vertical: 24),
                ),
                onChanged: (_) => setState(() {}),
              ),

              const SizedBox(height: 16),
              const Spacer(),

              SizedBox(
                width: double.infinity, height: 60,
                child: ElevatedButton(
                  onPressed: _codeCtrl.text.length >= 4 ? _link : null,
                  child: _loading
                    ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                    : const Text('Link Room & Continue', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
