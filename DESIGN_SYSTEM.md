# MASTER UI DESIGN SYSTEM — VISUAL STYLE & DESIGN LANGUAGE

## 1. COLOR PALETTE

Establish a consistent visual identity using deep navy blue, vibrant lime green, pure white and subtle cool grey tones.

### Primary Colors

- Deep Navy: `#071C3B` (Sidebar / Core Navy implementation: `#07162c`)
- Secondary Navy: `#0B2850`
- Dark Navy: `#061831`
- Primary Lime: `#A5E900` (Sidebar / Active Pill implementation: `#84cc16`, Validation CTA: `#a3e635`)
- Bright Lime: `#B2EF18`
- Soft Lime: `#EAF9C9` (Soft pill/icon badge tint: `#ecfccb`)
- Pure White: `#FFFFFF`

### Neutral Colors

- Main Background: `#F5F8FC`
- Secondary Background: `#F8FAFD`
- Light Blue-Grey: `#EDF3FA`
- Border: `#DCE5F1`
- Muted Text: `#71819D` (Sidebar inactive links/icons: `#94a3b8`)
- Primary Text: `#10264A`

### Color Application

- Use deep navy for major headings, important text, icons and structural elements.
- Use lime green for primary buttons, selected states, active indicators and visual accents.
- Use white as the dominant surface color.
- Use very light blue-grey for backgrounds and secondary surfaces.
- Use muted blue-grey for descriptions, placeholders and secondary information.
- Maintain strong contrast and avoid excessive use of saturated colors.

---

## 2. SHAPES & GEOMETRY

Use a modern combination of soft rounded geometry and confident geometric shapes.

### General Shape Language

- Prefer rounded rectangles over sharp rectangular containers.
- Use consistent corner radii throughout the interface.
- Main cards: 16–22px radius.
- Modal windows: 20–26px radius.
- Inputs: 10–14px radius.
- Buttons: 12–16px radius (pill buttons: `999px`).
- Small badges: fully rounded pill shapes.
- Icon containers: rounded squares or circles.

### Decorative Shapes

Use subtle organic shapes inspired by leaves and agricultural landscapes:

- Large curved navy shapes.
- Asymmetrical lime-green sections.
- Soft overlapping circular forms.
- Organic leaf silhouettes.
- Smooth curved transitions.
- Subtle abstract landscape curves.

These elements should be used sparingly, primarily in headers, background corners and decorative sections.

Avoid excessive geometric decoration or unnecessary visual complexity.

---

## 3. TYPOGRAPHY

Use a modern, clean sans-serif font.

Recommended fonts:
- Inter
- Plus Jakarta Sans
- Manrope

Typography characteristics:

- Strong, confident headings.
- Medium-weight section titles.
- Regular-weight descriptive text.
- Clearly distinguishable labels.
- Comfortable line heights.
- Consistent font sizing.
- Dark navy for primary text.
- Muted blue-grey for secondary text.

Avoid excessively thin typography, decorative fonts and inconsistent font weights.

---

## 4. SURFACES & CONTAINERS

### Main Surfaces

- Predominantly white backgrounds.
- Subtle cool-toned background surfaces.
- Very light blue-grey borders.
- Soft, realistic shadows.
- Consistent rounded corners.

### Cards

Cards should have:
- White backgrounds.
- Thin, subtle borders.
- 16–22px rounded corners.
- Soft shadows.
- Generous internal padding.
- Clear separation between content sections.

Avoid heavy shadows, thick borders and excessive nested containers.

### Modal Windows

Use:
- White or very light blue-grey surfaces.
- Large rounded corners.
- Deep navy titles.
- Subtle lime-green accents.
- Clear separation between header, content and footer.
- Soft shadows.
- A darkened, blurred backdrop.

Headers may incorporate a navy geometric section, a lime accent and subtle organic decorative shapes.

---

## 5. BUTTON STYLING

### Primary Buttons

- Bright lime background: `#A5E900` (or `#84cc16` / `#a3e635`).
- Deep navy text: `#071C3B` / `#07162c`.
- Medium-to-bold font weight.
- Rounded rectangular or pill shape.
- Smooth hover transition.
- Subtle shadow.
- Clearly recognizable icon placement.

### Secondary Buttons

- White background.
- Navy text.
- Thin navy or blue-grey border.
- Matching rounded corners.

### Destructive Buttons

- Use restrained red tones (`#ef4444` / `#fee2e2`).
- Maintain the same button geometry.
- Avoid introducing unnecessary visual styles.

---

## 6. INPUTS & FORM ELEMENTS

All inputs should share the same visual language:

- White background.
- Thin blue-grey border.
- Rounded corners.
- Navy text.
- Muted blue-grey placeholder.
- Comfortable internal spacing.
- Clear focus states.
- Smooth transitions.

Focus state:
- Navy or lime-accented border.
- Very subtle surrounding focus ring.

Dropdowns, date pickers, text areas and selection controls must follow the same styling.

---

## 7. ICONOGRAPHY

Use a consistent modern outline icon style.

Characteristics:
- Clean geometric outlines.
- Consistent stroke thickness.
- Simple recognizable shapes.
- Navy as the default icon color.
- Lime for selected or highlighted icons.

Icon containers may use:
- Soft lime circular backgrounds.
- Pale blue-grey rounded-square backgrounds.
- White backgrounds with subtle borders.

Avoid mixing filled, outlined, cartoonish and highly detailed icon styles.

---

## 8. SHADOWS & BORDERS

### Shadows

Use subtle layered shadows rather than strong dark shadows.

Examples:
- Cards: `0 4px 16px rgba(7, 28, 59, 0.05)`
- Modals: `0 16px 48px rgba(7, 28, 59, 0.16)`
- Buttons: `0 4px 12px rgba(165, 233, 0, 0.18)`

### Borders

- Use cool blue-grey borders.
- Keep borders thin and understated.
- Avoid black borders.
- Use lime borders only for meaningful active or selected states.

---

## 9. BACKGROUNDS & DECORATIVE DETAILS

Use a combination of:

- Clean white surfaces.
- Very light blue gradients.
- Subtle atmospheric blue tones.
- Soft lime-green highlights.
- Organic leaf-inspired silhouettes.
- Smooth curved background shapes.

Decorative elements should never interfere with readability or content hierarchy.

Do not use large illustrations as a replacement for functional interface elements.

---

## 10. SIDEBAR NAVIGATION, ORGANIC WAVES & COLOR IMPLEMENTATION

The sidebar (`frontend/src/components/Sidebar.jsx` & `frontend/src/layouts/MainLayout.css`) anchors the entire application with a deep navy surface, organic right-edge SVG wave divider, and high-contrast lime-green active states.

### Sidebar Color Palette

| Element | Token / Hex | Usage |
|---|---|---|
| Sidebar Background | `#07162c` | Main `240px` vertical container + SVG wave fill |
| Brand Title ("Gestion") | `#FFFFFF` | Bold `19px` primary brand text |
| Brand Subtitle ("Phytosanitaire") | `#84cc16` | Vibrant lime accent (`IconLogo` also uses `#84cc16`) |
| Brand Divider | `rgba(255, 255, 255, 0.08)` | Subtle `1px` bottom border separating brand from nav |
| Inactive Nav Link & Icon | `#94a3b8` | Muted cool grey for unselected items |
| Nav Link Hover | `rgba(255, 255, 255, 0.06)` + `#FFFFFF` text | Soft translucent highlight on hover |
| Active Nav Pill | `#84cc16` fill + `#07162c` text/icon | Full-pill (`999px`) active item with glow `0 4px 14px rgba(132, 204, 22, 0.3)` |
| Notification Badge (Inactive) | `#ef4444` fill + `#FFFFFF` text | Unread alerts counter pill |
| Notification Badge (Active) | `#07162c` fill + `#FFFFFF` text | High-contrast counter when Alertes is active |
| Eco-Responsible Card | `rgba(255, 255, 255, 0.04)` + `1px solid rgba(255, 255, 255, 0.08)` | Frosted glass (`backdrop-filter: blur(8px)`), `14px` radius |

### Organic Right-Edge Wave Divider

Instead of a flat vertical border, the sidebar flows into the main content area via an inline SVG (`className="sidebar-wave-divider"`) positioned at the right edge:

- **Positioning**: `position: absolute; top: 0; right: -49px; width: 50px; height: 100%; pointer-events: none; z-index: 15;`
- **Scaling**: `viewBox="0 0 50 1000"` with `preserveAspectRatio="none"` so the S-curve stretches smoothly across any viewport height.
- **Depth Shadow**: `filter: drop-shadow(3px 0 8px rgba(0, 0, 0, 0.12));`
- **3 Layered SVG Paths**:
  1. **Navy Extension Body** (`fill="#07162c"`):
     `M0,0 L24,0 C42,160 48,260 26,450 C8,620 22,780 44,1000 L0,1000 Z`
     Seamlessly extends the `#07162c` sidebar background into a gentle S-curve.
  2. **Vibrant Lime Edge Stroke** (`stroke="#84cc16"`, `strokeWidth="3.5"`, `strokeLinecap="round"`):
     `M24,0 C42,160 48,260 26,450 C8,620 22,780 44,1000`
     Traces the exact outer contour of the wave as a crisp lime-green rim.
  3. **Top Corner Lime Accent** (`fill="#84cc16"`):
     `M24,0 C32,30 40,45 48,0 Z`
     Adds an organic tapered lime-green wedge at the top-right junction.

---

## 11. CONSISTENCY RULES

Apply these visual rules consistently:

1. Use the same color palette throughout the entire interface.
2. Keep corner radii consistent between similar components.
3. Maintain uniform button heights and padding.
4. Use the same typography hierarchy everywhere.
5. Keep icon styles consistent.
6. Maintain subtle shadows and thin borders.
7. Use lime green strategically rather than everywhere.
8. Preserve generous whitespace.
9. Prioritize readability and visual hierarchy.
10. Avoid introducing unrelated colors, shapes or decorative styles.

## FINAL DESIGN DIRECTION

The overall aesthetic should be:

**Premium, modern, minimal, geometric, organic, elegant and enterprise-grade.**

The visual balance should combine the authority of deep navy, the energy of vibrant lime green, the cleanliness of white surfaces and the softness of organic curved shapes.

Every component should feel like part of one carefully designed visual system.
