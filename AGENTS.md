<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# UI Design Consistency Rules

All UI implementations in this project must strictly adhere to the design specifications defined in [DESIGN.md](file:///c:/Users/Rakesh%20Maurya/Desktop/HR_Automation_System/hr-dashboard/DESIGN.md):
- **Core Canvas**: Pure white (`#ffffff`) background canvas with near-black ink (`#171717`) for body and display typography.
- **Brand Color Palette**: 
  - Primary CTA background: `#000000` (hover: `#1a1a1a`) with `#ffffff` text.
  - Primary blue accent: `#0d74ce` (inline links, text buttons, and active tags).
  - Semantic colors: `#eb8e90` for error, `#16a34a` for success, `#ab6400` for warning.
- **Borders & Shadows**: Components, tables, and buttons should use clean outline styling with `border-2 border-black` and strong visual shadows (e.g., `shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`) where relevant to preserve the mockup aesthetic.
- **Typography & Font weights**: Use `'Inter'` system UI sans-serif fonts for regular text. Use monospace fonts like `'JetBrains Mono'` for identifiers or code contexts.

