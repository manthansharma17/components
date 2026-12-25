<div align="center">

# COMPONENTS

### Motion. Interaction. Creative Frontend.

A collection of creative web components, experimental UI interactions, and motion-driven experiences for modern websites.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black)

[Explore Components](#component-gallery) · [Get Started](#getting-started) · [Text Animations](#scroll-driven-typography) · [Contribute](#contributing)

**30 card & interaction demos · 4 button effects · 104 text animations**

</div>

---

## About

**Components** is a creative frontend playground by Manthan Sharma, exploring how animation, visual effects, and micro-interactions can make digital experiences more expressive.

From liquid glass buttons and magnetic cursors to immersive scroll experiences, each experiment is organized into its own folder so developers can explore the source, understand the effect, and adapt the techniques to their own projects.

## Component Gallery

### Animated Buttons

| Component | Effect | Source |
| :--- | :--- | :--- |
| Firework Button | Firework-inspired interaction | [View](buttons/fire-work/) |
| Hell Fire Button | Fiery visual effect | [View](buttons/hell-fire-button/) |
| Mirror Reflect Button | Reflective mirror finish | [View](buttons/mirror-reflect-button/) |
| Rainbow Glass Confetti | Iridescent glass and celebratory confetti | [View](buttons/rainbow-glass-confetti-button/) |

### Cards & 3D Interactions

| Component | Source |
| :--- | :--- |
| 3D Flip Gallery | [View](card-animations/3D-Flip-Gallery/) |
| 3D Horizontal Card Flip | [View](card-animations/3D-Horizontal-card-flip/) |
| 3D Following Card | [View](card-animations/3D-card-following/) |
| 3D Card Gallery | [View](card-animations/3D-cardgallery/) |
| 3D Carousel | [View](card-animations/3D-carousal/) |
| 3D Panorama Card | [View](card-animations/3D-panorma-card/) |
| 3D Stack Card | [View](card-animations/3D-stackcard/) |
| Card Flip | [View](card-animations/card-flip/) |
| Expandable Card | [View](card-animations/expandable-card/) |
| Magnetic 3D Tilt | [View](card-animations/magnetic-3D-tilt/) |
| Stack Card Animation | [View](card-animations/stackcard-animation/) |

### Glass, Liquid & Cursor Effects

| Component | Source |
| :--- | :--- |
| Button Liquid Cursor Reveal | [View](card-animations/Button-liquid-cursor-reveal/) |
| Cursor Reveal Image Cards | [View](card-animations/Cursor-reveal-image-cards/) |
| Distortion Card | [View](card-animations/Distortion-card/) |
| Liquid Distortion Image Cards | [View](card-animations/Liquid-Distortion-Image-Cards/) |
| Magnetic Text Distortion | [View](card-animations/Magnetic-Text-Distortion/) |
| Glassmorphism | [View](card-animations/glassmorphism/) |
| Image Reveal Card | [View](card-animations/image-revealcard/) |
| Liquid Blob Navigation | [View](card-animations/liquid-blob-nav/) |
| Liquid Glass Card | [View](card-animations/liquid-glass-card/) |
| Magnetic Cursor | [View](card-animations/magnetic-cursor/) |
| Neon Border Card | [View](card-animations/neon-bordercard/) |
| Splash Cursor | [View](card-animations/splash-cursor/) |
| Spotlight Card | [View](card-animations/spotlight-card/) |

### Scroll & Motion Components

| Component | Source |
| :--- | :--- |
| Curved Arc Scroll | [View](card-animations/Curved-Arc-Scroll/) |
| Horizontal Scroll | [View](card-animations/horizontal-scroll/) |
| Marquee Card | [View](card-animations/marquee-card/) |
| Scroll-Driven Horizontal Ribbon Cards | [View](card-animations/scroll-driven-horizontal-ribbon-cards/) |
| Scroll-Driven Stacking Cards | [View](card-animations/scroll-driven-stacking-cards/) |
| Wrapped-Style Card | [View](card-animations/spotify-wrap-card/) |

## Scroll-Driven Typography

A dedicated collection of **104 text animation experiments** powered by GSAP and ScrollTrigger, organized into 11 batches for easier browsing.

Explore word and character reveals, 3D typography, text distortion, particle-inspired effects, magnetic interactions, glitch effects, and more.

- [Browse the typography gallery source](textscroll/)
- [Read the complete animation index and integration guide](textscroll/readme.md)
- [Open the live typography gallery (if GitHub Pages is enabled)](https://manthansharma17.github.io/components/textscroll/)

## Immersive Web Experiences

| Experience | Description | Source |
| :--- | :--- | :--- |
| Cinematic Intro | Motion-driven cinematic landing experience | [Explore](cinematic-intro/) |
| Dream State | Experimental storytelling and scroll animation | [Explore](dream-state/) |
| Sticky Scroll | Sticky visual storytelling and scrolling content | [Explore](stickyscroll/) |
| Window | Immersive window-themed scroll experience | [Explore](window/) |

## Technologies

- **HTML5** — Component structure and markup.
- **CSS3** — Transforms, transitions, gradients, filters, and visual styling.
- **JavaScript** — Interactive and procedural animation logic.
- **GSAP & ScrollTrigger** — Timeline and scroll-driven animations in selected demos.
- **Lenis** — Smooth scrolling in selected experiences.
- **Tailwind CSS** — Utility-based styling in selected demos.

The repository contains standalone frontend experiments rather than an npm component package. Dependencies vary by demo.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/manthansharma17/components.git
cd components
```

### 2. Run a demo

Open an individual component's `index.html` with VS Code Live Server, or start a local HTTP server from the repository root:

```bash
python -m http.server 8000
```

Visit one of the following URLs:

- `http://localhost:8000/buttons/rainbow-glass-confetti-button/`
- `http://localhost:8000/card-animations/liquid-glass-card/`
- `http://localhost:8000/textscroll/`
- `http://localhost:8000/cinematic-intro/`

No global build step is required. Some demos use external CDN scripts, fonts, or images and may need an internet connection.

### 3. Customize a component

1. Choose a component from the gallery.
2. Review its HTML, CSS, JavaScript, and any accompanying assets.
3. Copy the relevant markup, styles, and behavior into your project.
4. Preserve any dependencies or asset paths used by the component.
5. Customize colors, dimensions, animation timing, and interaction behavior.

When integrating into React, Vue, or another framework, adapt DOM event listeners and animation initialization to the framework's lifecycle. Clean up listeners and timelines when the component unmounts.

## Repository Structure

```text
components/
├── buttons/
│   ├── fire-work/
│   ├── hell-fire-button/
│   ├── mirror-reflect-button/
│   └── rainbow-glass-confetti-button/
├── card-animations/
│   ├── 3D-Flip-Gallery/
│   ├── liquid-glass-card/
│   ├── magnetic-3D-tilt/
│   ├── splash-cursor/
│   └── ... additional demos
├── textscroll/
│   ├── batches/
│   ├── shared/
│   ├── vendor/
│   ├── index.html
│   └── readme.md
├── cinematic-intro/
├── dream-state/
├── stickyscroll/
└── window/
```

Most individual demos contain an HTML entry point, a stylesheet, and a JavaScript file.

## Design & Development Notes

- Test motion-heavy effects on mobile and lower-powered devices.
- Provide keyboard and touch alternatives to hover-only interactions.
- Respect the user's `prefers-reduced-motion` setting when incorporating animations into production websites.
- Review performance, accessibility, and third-party asset permissions before deploying a demo commercially.

## Contributing

Ideas, bug reports, improvements, and creative component contributions are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/new-component`
3. Add or improve a component in an appropriate folder.
4. Commit your changes: `git commit -m "Add new component"`
5. Push your branch and open a pull request.

Please include a brief description, any required dependencies, and a screenshot or recording of new visual effects where possible.

## License & Credits

No repository-wide license is currently specified. Contact the repository owner before redistributing the source or using it beyond permissions already granted. Third-party libraries and assets retain their respective licenses.

## Author

**Manthan Sharma** — Creative Frontend Developer

[GitHub Profile](https://github.com/manthansharma17) · [Repository](https://github.com/manthansharma17/components) · [Report an Issue](https://github.com/manthansharma17/components/issues)

---

<div align="center">

**Build experiences, not just interfaces.**

If you find this collection useful, consider giving the repository a star.

</div>
