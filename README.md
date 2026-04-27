# MHB Arena Vision

Landing page premium pour présenter un projet de rénovation et d'évolution du stade du Montpellier Handball.

## Lancer en local

```bash
python3 -m http.server 8088
```

Puis ouvrir `http://127.0.0.1:8088`.

## Structure

- `index.html` : contenu visible en français et structure des sections.
- `styles.css` : direction artistique sombre, responsive et premium.
- `script.js` : vidéo hero `mhb-sphere-hero.mov` contrôlée par le scroll, fallback mobile et animations d'apparition.
- `assets/` : vidéos et rendus utilisés par la landing.

## Assets à placer dans `assets/`

- `logo-header-etoiles.png` : logo officiel du Montpellier Handball avec étoiles, utilisé dans le header et le hero.
- `mhb-sphere-hero.mov` : vidéo hero principale.
- `render-hero.jpg` : image de secours du hero.
- `render-led.jpg` : rendu intérieur avec sol LED.
- `render-premium.jpg` : rendu des loges et espaces premium.
- `render-future.jpg` : rendu de vision future.
- `vip-lounges.mp4` : vidéo secondaire des espaces VIP.

## Notes performance

- Le hero utilise HTML5 video avec `preload="metadata"`.
- Sur mobile, la vidéo hero est lue normalement en boucle silencieuse ; en réduction de mouvement, elle est remplacée par une image statique.
- GSAP ScrollTrigger est chargé depuis CDN si disponible ; un fallback JavaScript natif prend le relais sinon.
