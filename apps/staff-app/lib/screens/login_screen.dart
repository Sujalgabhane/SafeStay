import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/staff_theme.dart';

class StaffLoginScreen extends ConsumerStatefulWidget {
  const StaffLoginScreen({super.key});
  @override
  ConsumerState<StaffLoginScreen> createState() => _StaffLoginScreenState();
}

class _StaffLoginScreenState extends ConsumerState<StaffLoginScreen> {
  final _emailCtrl = TextEditingController(text: 'sarah.mitchell@grandmeridian.com');
  final _passCtrl = TextEditingController(text: 'demo123');
  bool _loading = false;

  void _login() async {
    setState(() => _loading = true);
    await Future.delayed(const Duration(milliseconds: 1000));
    if (mounted) context.go('/incidents');
  }

  @override
  void dispose() { _emailCtrl.dispose(); _passCtrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: StaffTheme.bgPrimary,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(32),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  width: 80, height: 80,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(24),
                    gradient: const LinearGradient(colors: [Color(0xFF3B82F6), Color(0xFF1D4ED8)]),
                    boxShadow: [BoxShadow(color: const Color(0xFF3B82F6).withOpacity(0.4), blurRadius: 28)],
                  ),
                  child: const Icon(Icons.badge_outlined, color: Colors.white, size: 40),
                ),
                const SizedBox(height: 24),
                const Text('SafeStay Staff', style: TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w800)),
                const SizedBox(height: 6),
                Text('Incident Response Portal', style: TextStyle(color: StaffTheme.textSecondary, fontSize: 14)),
                const SizedBox(height: 48),

                _inputField(_emailCtrl, 'Email', Icons.email_outlined, TextInputType.emailAddress),
                const SizedBox(height: 14),
                _inputField(_passCtrl, 'Password', Icons.lock_outline_rounded, TextInputType.visiblePassword, obscure: true),
                const SizedBox(height: 32),

                SizedBox(
                  width: double.infinity, height: 58,
                  child: ElevatedButton(
                    onPressed: _loading ? null : _login,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: StaffTheme.primary,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    ),
                    child: _loading
                      ? const CircularProgressIndicator(color: Colors.white, strokeWidth: 2)
                      : const Text('Sign In', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: Colors.white)),
                  ),
                ),

                const SizedBox(height: 20),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(color: StaffTheme.bgCard, borderRadius: BorderRadius.circular(14), border: Border.all(color: Colors.white.withOpacity(0.06))),
                  child: Row(children: [
                    const Icon(Icons.info_outline_rounded, color: Color(0xFFF97316), size: 16),
                    const SizedBox(width: 10),
                    Expanded(child: Text('Demo: sarah.mitchell@grandmeridian.com', style: TextStyle(color: StaffTheme.textMuted, fontSize: 12))),
                  ]),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _inputField(TextEditingController ctrl, String label, IconData icon, TextInputType type, {bool obscure = false}) {
    return TextField(
      controller: ctrl, keyboardType: type, obscureText: obscure,
      style: const TextStyle(color: Colors.white, fontSize: 15),
      decoration: InputDecoration(
        labelText: label,
        labelStyle: TextStyle(color: StaffTheme.textMuted),
        prefixIcon: Icon(icon, color: StaffTheme.textMuted, size: 20),
        filled: true,
        fillColor: StaffTheme.bgCard,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide.none),
        enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: Colors.white.withOpacity(0.07))),
        focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: StaffTheme.primary, width: 1.5)),
      ),
    );
  }
}
