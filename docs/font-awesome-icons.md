# Font Awesome usage (replace with SVG later)

The full `all.min.css` CDN bundle is ~75 KB transferred. The app only uses these glyphs:

| Class | Where |
|-------|--------|
| `fa-solid fa-circle-info` | Product details (ring size / info tooltips) |
| `fa-solid fa-cloud-arrow-up` | Custom design upload |
| `fa-brands fa-whatsapp` | Custom design, footer, contact float, contact page |
| `fa-solid fa-arrow-up-right-from-square` | Footer |
| `fa-solid fa-calendar-days` | Footer hours |
| `fa-solid fa-gem` | Footer |
| `fa-brands fa-instagram` | Footer |
| `fa-brands fa-facebook-f` | Footer |
| `fa-solid fa-phone` | Contact float, contact page |
| `fa-solid fa-location-dot` | Contact page |

**Next step:** add a small `icons/` component with inline SVGs for these 10 icons, swap templates, remove the Font Awesome `<link>` from `index.html`.