# 🎓 Mini Slide Learning App

A **PowerPoint + Notion hybrid** web app for creating and viewing learning slides. Built with vanilla JavaScript, zero dependencies, fully modular architecture.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Tech](https://img.shields.io/badge/stack-Vanilla%20JS-orange.svg)

## ✨ Features

- 📊 **Slide Viewer** — Fullscreen presentation mode with keyboard navigation
- 📝 **Lesson Editor** — Create lessons with JSON, save to localStorage or export
- 🖼️ **Image Support** — Embed images via URL or base64 with captions
- 🌓 **Dark/Light Mode** — Toggle theme instantly
- 🎯 **Focus Mode** — Distraction-free learning
- 📱 **Responsive** — Works on desktop and tablet
- 💾 **Offline First** — All data stored in browser localStorage

## 🚀 Live Demo

👉 **[View Live Demo](https://YOUR_USERNAME.github.io/mini-slide-app)** (after GitHub Pages setup)

## 📁 Project Structure

```
mini-slide-app/
├── index.html              # Entry point
├── app.js                  # Bootstrap
├── styles.css              # Premium UI + Dark mode
├── modules/
│   ├── store.js            # Global state (single source of truth)
│   ├── storage.js          # localStorage persistence
│   ├── library_loader.js   # Load & merge static + local lessons
│   ├── slide_engine.js     # Slide state management
│   ├── navigation.js       # Prev/Next/GoTo logic
│   └── renderer.js         # Pure render functions (title/bullet/code/image)
├── ui/
│   ├── ui_layout.js        # Grid layout + theme
│   ├── ui_sidebar.js       # Library sidebar + theme toggle
│   ├── ui_viewer.js        # Slide viewer + keyboard shortcuts
│   └── ui_editor.js        # Lesson editor + export
└── data/
    └── library.json        # Default lesson library
```

## 🛠️ Local Development

Because this project uses **ES Modules**, you must serve it through a local server (not `file://`).

### Option 1: VS Code Live Server (Recommended)
1. Install the **Live Server** extension by Ritwick Dey
2. Right-click `index.html` → **Open with Live Server**
3. App opens at `http://127.0.0.1:5500`

### Option 2: Python
```bash
cd mini-slide-app
python -m http.server 5500
# Open http://localhost:5500
```

### Option 3: Node.js
```bash
cd mini-slide-app
npx serve .
# or
npx http-server -p 5500
```

## 🌐 Deploy to GitHub Pages

Follow these steps to host your app for free:

### Step 1: Create a GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. Name it `mini-slide-app`
3. Make it **Public**
4. Click **Create repository**

### Step 2: Push Your Code
```bash
cd mini-slide-app
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mini-slide-app.git
git push -u origin main
```

### Step 3: Enable GitHub Pages
1. Go to your repo on GitHub
2. Click **Settings** → **Pages** (left sidebar)
3. Under **Source**, select **Deploy from a branch**
4. Select **Branch: main** and **Folder: / (root)**
5. Click **Save**
6. Wait 1-2 minutes, then visit:
   ```
   https://YOUR_USERNAME.github.io/mini-slide-app
   ```

> 💡 **Tip:** If your images don't load, make sure they use `https://` URLs. GitHub Pages blocks mixed content (http images on https sites).

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `←` / `→` or `Space` | Navigate slides |
| `F` | Toggle Focus Mode |
| `N` | Open Editor |
| `Esc` | Exit Focus Mode / Close Editor |
| Click dots | Jump to specific slide |

## 📝 Slide JSON Format

```json
[
  { "type": "title", "content": "Hello World" },
  { "type": "bullet", "content": ["Point 1", "Point 2"] },
  { "type": "code", "content": "console.log('hi');" },
  { "type": "image", "content": "https://example.com/img.png" },
  { "type": "image", "content": { "src": "https://example.com/img.png", "caption": "My caption", "alt": "Description" } }
]
```

## 📄 License

MIT License — free to use, modify, and distribute.
