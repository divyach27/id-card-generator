# HH Goa 2026 — Design System

## Brand Colors, Fonts & Motifs

The visual identity of this project is derived from the **HH Goa** branding (hhgoa.com), leaning heavily into a premium, tropical, and builder-centric aesthetic.

### Typography
- **Fraunces**: A sophisticated, high-contrast serif font used for primary headers (e.g., "HH GOA 2026"). It provides an editorial, premium feel that elevates the standard tech-conference aesthetic.
- **Space Mono**: A geometric, monospace typeface used for data fields (Name, Role, Title) and small UI labels. This directly ties the beach aesthetic back to the "hacker" and "builder" identity of the event, reinforcing that this is a technical audience.

### Color Palette
- **Deep Ocean Green (`#0B4A38`)**: The primary background color. Unlike a generic black or gray dark mode, this rich, dark green feels organic and thematic while providing excellent contrast for light text.
- **Sun Yellow (`#F5D91B`)**: Used for the primary call-to-action buttons (Download PNG) and the primary "HH GOA 2026" header. It evokes sunshine and energy.
- **Hot Pink (`#E91E8C`)**: Used for high-contrast accents, specifically the "Builder Title" badge and the Squad Mode active state. It adds a vibrant, modern pop against the dark green.
- **Translucent Whites (`white/10` to `white/60`)**: Used for UI panel backgrounds, borders, and secondary text, creating a modern "glassmorphism" effect that keeps the interface feeling light and layered.

### Motifs & Elements
- **The Checkered Border**: A prominent frame option derived from modern streetwear and builder culture aesthetics, tying the tropical location to contemporary design trends.
- **Beach Charms**: Instead of generic emojis or tech logos, users customize their cards with "charms" (hibiscus flowers, conch shells, starfish). These motifs strictly enforce the Goa beach theme.
- **Subtle Line Art**: Palm trees and waves are drawn as faint vectors in the background of the ID card, ensuring the card feels cohesive even if the user adds zero stickers.

*Note: While primary colors and fonts were derived from the HH Goa brand kit, the specific glassmorphism UI treatments and the exact sticker assets were assumptions made to translate the brand into an interactive web experience.*

---

## Layout Reasoning

### The Solo ID Card (1200x1200px)
The output canvas is strictly square (1:1 aspect ratio). 
**Why?**
The primary distribution channel for this generator is Twitter/X. A 1200x1200px image is the ideal aspect ratio for a Twitter summary card (which crops to 1.91:1 but centers a square perfectly) and for standard timeline image uploads. 

By keeping it square, it feels less like a traditional corporate "lanyard badge" (which is usually portrait) and more like a digital "PFP" or social media token. The layout centers the photo to draw the eye, with the event branding anchored at the top and the user's specific credentials anchored at the bottom.

### The Squad Frame Mode
While the physical layout of the canvas remains a 1200x1200px square, the "Squad Mode" toggle solves a specific social problem: attendees often want to post pictures of their entire team, not just themselves. 
The Squad Mode toggle specifically changes the output metadata (the Share Caption) from singular ("I built my...") to plural ("We're going to..."). Because the image input accepts any photo (landscape or portrait) and uses a "cover-fit" crop, users can easily upload a wide group photo. The frame adapts perfectly, allowing the "ID Card" to serve double-duty as a "Team Announcement Frame."

---

## The Builder Title Selection

Instead of forcing users to select from a rigid, pre-defined dropdown list (e.g., "Developer", "Designer", "Founder"), the **Builder Title** (e.g., `FULL-STACK ARCHITECT`) is implemented as a free-form text input field.

**Why?**
In the Web3, AI, and startup ecosystems, titles are highly fluid. A rigid list would inevitably exclude niche but vital roles (e.g., "DeFi Strategist", "Prompt Engineer", "Zero-Knowledge Researcher"). 

By making it a free-form text field with a 35-character limit:
1. Users feel more ownership over their generated card.
2. The UI remains simple (no complex searchable dropdowns required on mobile).
3. The hot-pink badge on the card remains the focal point for personal expression. 

The placeholder text (`FULL-STACK ARCHITECT`) serves as a subtle guide for the expected format, encouraging users to use uppercase, punchy descriptors without forcing them into a box.
