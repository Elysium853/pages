# Elysium853 GitHub Pages (`pages`)

Multi-site GitHub Pages hub hosted at **[https://elysium853.github.io/pages/](https://elysium853.github.io/pages/)**.

The repository root (`index.html`) serves a clean **Sites Directory** listing every hosted website, and each website lives in its own self-contained `<site-slug>/` subdirectory.

---

## Hosted Websites

| Site | Path | Live URL |
| :--- | :--- | :--- |
| **Maxi** | `maxi/` | https://elysium853.github.io/pages/maxi/ |
| **Elysium** | `ely/` | https://elysium853.github.io/pages/ely/ |
| **The Rat Race** | `rat-race/` | https://elysium853.github.io/pages/rat-race/ |
| **Full Tilt** | `full-tilt/` | https://elysium853.github.io/pages/full-tilt/ |
| **Beacon** | `beacon/` | https://elysium853.github.io/pages/beacon/ |
| **Scarlett Velvet** | `scarlett/` | https://elysium853.github.io/pages/scarlett/ |

---

## Repository Structure

```text
pages/
├── .nojekyll               # Disables Jekyll processing for fast static delivery
├── index.html              # Root Sites Directory landing page
├── css/
│   └── directory.css       # Stylesheet for the root Sites Directory
├── maxi/                   # Self-contained Maxi website (/pages/maxi/)
│   ├── index.html
│   ├── assets/
│   │   ├── audio/
│   │   ├── stickers/
│   │   └── emojis/
│   ├── css/
│   │   └── maxi.css
│   └── js/
│       └── maxi.js
├── ely/                    # Self-contained Elysium website (/pages/ely/)
│   ├── index.html
│   ├── assets/
│   ├── css/
│   │   └── ely.css
│   └── js/
│       └── ely.js
├── rat-race/               # Self-contained The Rat Race comic reader (/pages/rat-race/)
│   ├── index.html
│   ├── assets/
│   │   ├── audio/
│   │   ├── panels/
│   │   └── og_banner.jpg
│   ├── css/
│   │   └── rat-race.css
│   └── js/
│       └── rat-race.js
├── full-tilt/              # Self-contained Full Tilt community showcase (/pages/full-tilt/)
│   ├── index.html
│   ├── assets/
│   │   ├── audio/
│   │   ├── emojis/
│   │   └── og_banner.jpg
│   ├── css/
│   │   └── full-tilt.css
│   └── js/
│       └── full-tilt.js
├── beacon/                 # Self-contained Beacon Discord games & lottery guide (/pages/beacon/)
│   ├── index.html
│   ├── assets/
│   │   ├── avatar.png
│   │   ├── avatar.webp
│   │   ├── banner.webp
│   │   ├── hero.webp
│   │   └── og_banner.jpg
│   ├── css/
│   │   └── beacon.css
│   └── js/
│       └── beacon.js
├── scarlett/               # Self-contained Scarlett Velvet bot showcase (/pages/scarlett/)
│   ├── index.html
│   ├── assets/
│   │   ├── avatar.png
│   │   ├── avatar.webp
│   │   ├── banner.webp
│   │   ├── hero.webp
│   │   └── og_banner.jpg
│   ├── css/
│   │   └── scarlett.css
│   └── js/
│       └── scarlett.js
└── README.md
```

---

## Adding a New Website

To publish a new standalone website at `https://elysium853.github.io/pages/<site-slug>/`:

1. **Create a self-contained subdirectory** at the repository root:
   ```text
   pages/
   └── <site-slug>/
       ├── index.html
       ├── assets/
       ├── css/
       └── js/
   ```
2. **Use relative asset paths** inside `<site-slug>/index.html` (e.g., `./css/style.css`, `./js/app.js`, `./assets/hero.webp`) so it works both locally and under `/pages/<site-slug>/`.
3. **Add a site card** in the root `index.html` linking to `./<site-slug>/` so it appears in the Sites Directory.
4. **Commit and push to `main`** — GitHub Pages automatically republishes within a minute.

---

## Local Preview

```bash
python -m http.server 8080
```

- Sites Directory: `http://localhost:8080/`
- Maxi: `http://localhost:8080/maxi/`
- Elysium: `http://localhost:8080/ely/`
- The Rat Race: `http://localhost:8080/rat-race/`
- Full Tilt: `http://localhost:8080/full-tilt/`
- Beacon: `http://localhost:8080/beacon/`
- Scarlett Velvet: `http://localhost:8080/scarlett/`
