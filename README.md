# Aurora — Premium Animated Login Page

A modern login page built with pure HTML, CSS and JavaScript. It features a live night-sky background (aurora, stars, shooting stars, parallax mountains and drifting fog) behind a glassmorphism sign-in card.

## Features

- Live canvas background: aurora ribbons, twinkling stars, shooting stars, moon, layered mountains and fog
- Mouse parallax that shifts the background layers
- Glass card with an animated gradient border, 3D tilt and a cursor-following light
- Floating labels, live email and password validation, and show/hide password
- Remember me (saves the email in the browser)
- Button ripple, loading spinner and success tick animation
- Social sign-in buttons (Google, Apple, GitHub) as UI only
- Responsive layout and reduced-motion support
- No frameworks or build step

## Project Structure

```
├── index.html   # Page markup
├── style.css    # Styling and animations
├── script.js    # Background scene and form logic
└── README.md
```

## Getting Started

1. Download or clone the repository.
2. Keep all files in the same folder.
3. Open `index.html` in any modern browser.

## Connecting to a Backend

In `script.js`, find the block marked `replace this block with your real API call` inside the submit handler. Swap the placeholder delay for your own `fetch` request, then redirect on success.

## Customization

- **Colors:** edit the CSS variables at the top of `style.css` (`--mint`, `--violet`).
- **Background:** adjust star count, aurora bands, moon position and mountain layers in `script.js`.
- **Performance:** on slower devices, reduce the star count or aurora detail.

## Browser Support

Chrome, Edge, Firefox and Safari (latest versions). The animated gradient border uses `@property`, which falls back gracefully in older browsers.

## License

MIT — free to use and modify.

# show 
<img width="1916" height="912" alt="image" src="https://github.com/user-attachments/assets/7046166b-0928-4fa0-b9e3-bad584c10245" />


