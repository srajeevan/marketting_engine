# 01 - UX & Design Specification

## Aesthetic: "Terminal-Neon"
The UI is inspired by high-density IDEs and cybernetic terminals. It prioritizes data over fluff.

### Visual Foundations
- **Primary Color**: `#00ff55` (Neon Green) - Global signal for "Active/Ready."
- **Secondary Color**: `#0066FF` (Accent Blue) - For links and technical callouts.
- **Base Background**: `#0c0c0d` (Space Black).
- **Surface Layer**: `#161618` (Gunmetal) with subtle 1px borders using `#273a2d`.

### Typography System
- **Headers (H1-H4)**: *Space Grotesk* (Bold, Italic, Uppercase). Negative tracking `-0.05em` for a compact, aggressive look.
- **Technical/Body**: *Space Grotesk* (Medium/Regular).
- **Code/Data Logs**: *JetBrains Mono*. Used for composer line numbers, system logs, and IDs.

### Component Details
1. **The Sidebar**: Fixed width (256px), glassmorphic border, status "Heartbeat" pulse at the bottom.
2. **The Scanline**: A CSS linear-gradient overlay (4px height) at 10% opacity across the entire viewport to simulate a CRT terminal.
3. **Content Pipeline (Pipeline Cards)**: High-density cards in a 7-column grid with platform-specific iconography (Material Symbols).
4. **IDE Composer**: Side-by-side view with line numbers and a bottom "AI Refinement" command bar.
5. **Presence Health Widget**: Recharts-driven donut chart indicating "Ready Nodes" vs. "Dead Space."