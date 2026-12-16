# Contributing to DeskGarden

Thank you for helping grow DeskGarden. Every contribution should keep the app calm, offline, lightweight, and visually cohesive.

## Design & Engineering Principles

1. **Offline & Private by Default:** Never introduce network requests, analytics, telemetry, remote fonts, or external asset CDNs.
2. **Botanical Paper Visual Style:**
   - Use only the warm paper palette in `src/styles/tokens.css` (`#F7F3EA`, `#FCF9F2`, `#244232`, `#7E9A82`, `#C86D51`, `#3A2E26`).
   - Avoid neon accents, purple/blue UI gradients, glassmorphism blur cards, and emoji icons.
3. **Species-Accurate Botanical SVG Art:**
   - Trees must look like real botanical illustrations of their species (distinct trunk/bark, natural branch asymmetry, species-accurate leaf shape, flowers/fruit).
   - Respect `prefers-reduced-motion: reduce` for all sway and ambient light animations.

## Adding a New Tree Species

The species catalog is designed to grow without rewriting core app logic:

1. Add the species metadata entry (unique `id`, Latin name, region, unlock minutes, botanical notes) in `src/trees/registry.ts`.
2. Add the matching `(species_id, unlock_seconds)` entry in `SPECIES_UNLOCKS` inside `src-tauri/src/db.rs` (kept in ascending unlock order).
3. Run `cargo test` in `src-tauri/` to verify uniqueness and monotonic unlock order.

## Local Checks Before Submitting a PR

```powershell
npm run typecheck
npm run build
Push-Location src-tauri; cargo test; Pop-Location
```

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
