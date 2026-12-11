---
name: arvica-motion-design
description: Plan or implement meaningful animation, transitions, scroll storytelling, or 3D on the ARVICA site. Use when motion is requested; skip for static layout and bug work unless motion is implicated.
---

# Motion design
Input: communication purpose, triggering interaction, supported devices, approved design, performance constraints.
1. Storyboard the state change and explain what motion communicates.
2. Prefer CSS and native browser APIs; add a library only for a demonstrated need in an approved stack.
3. Preserve keyboard access, stable layout, pause/stop where needed, and a meaningful static fallback.
4. Respect `prefers-reduced-motion`; never hijack scrolling or hide essential content behind animation.
5. Verify on mobile and desktop; inspect console, layout shift, and render cost. Report checks and gaps.
