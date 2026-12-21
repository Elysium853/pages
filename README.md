# Elysium853 GitHub Pages (`pages`)

Multi-site GitHub Pages hub hosted at **[https://elysium853.github.io/pages/](https://elysium853.github.io/pages/)**.

The repository root (`index.html`) serves a clean **Sites Directory** listing every hosted website, and each website lives in its own self-contained `<site-slug>/` subdirectory.

---

## Hosted Websites

| Site | Path | Live URL |
| :--- | :--- | :--- |
| **Maxi** | `maxi/` | https://elysium853.github.io/pages/maxi/ |
| **Elysium** | `ely/` | https://elysium853.github.io/pages/ely/ |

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
