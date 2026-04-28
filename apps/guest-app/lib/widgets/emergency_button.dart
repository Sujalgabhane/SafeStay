import 'package:flutter/material.dart';

class EmergencyButton extends StatelessWidget {
  const EmergencyButton({
    super.key,
    required this.pulseController,
    required this.pressed,
    required this.onTap,
  });

  final AnimationController pulseController;
  final bool pressed;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedBuilder(
        animation: pulseController,
        builder: (_, __) {
          final pulse = Curves.easeInOut.transform(
            (pulseController.value <= 0.5)
                ? pulseController.value * 2
                : (1 - pulseController.value) * 2,
          );
          return Stack(
            alignment: Alignment.center,
            children: [
              // Outer pulse ring 2
              Container(
                width: 220 + pulse * 40,
                height: 220 + pulse * 40,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: const Color(0xFFEF4444).withOpacity(0.06 * pulse),
                ),
              ),
              // Outer pulse ring 1
              Container(
                width: 196 + pulse * 20,
                height: 196 + pulse * 20,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: const Color(0xFFEF4444).withOpacity(0.12 * pulse),
                ),
              ),
              // Main button
              AnimatedContainer(
                duration: const Duration(milliseconds: 100),
                width: pressed ? 166 : 172,
                height: pressed ? 166 : 172,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: const RadialGradient(
                    colors: [Color(0xFFEF4444), Color(0xFFC41E1E)],
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFFEF4444).withOpacity(0.5 + pulse * 0.2),
                      blurRadius: 40 + pulse * 20,
                      spreadRadius: 4,
                    ),
                  ],
                ),
                child: const Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.warning_rounded, color: Colors.white, size: 40),
                      SizedBox(height: 8),
                      Text(
                        'SOS',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 32,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 4,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
