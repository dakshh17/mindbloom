<div align="center">

# 🌸 MindBloom

### *a quiet corner of the internet that actually cares*

**A mental wellness web app built for Gen Z & Gen Alpha — no fluff, no logins, no cost.**

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-FF8C7A?style=for-the-badge)](YOUR_LIVE_LINK)
[![GitHub](https://img.shields.io/badge/GitHub-2D2D3A?style=for-the-badge&logo=github)](YOUR_GITHUB_LINK)
![HTML](https://img.shields.io/badge/HTML-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

<img src="https://img.shields.io/badge/status-active-brightgreen?style=flat-square" />
<img src="https://img.shields.io/badge/chatbot-in%20development-orange?style=flat-square" />
<img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" />

</div>

---

## 💭 Why I Built This

How many times have you come home after a brutal day — exhausted, overwhelmed, maybe a little broken — and had absolutely no one to say *"hey, I'm not okay"* to?

This is one of the most unspoken crises of our generation. We're the most connected generation in human history, and yet so many of us sit alone at night with thoughts we don't know what to do with. We don't talk — not because we don't want to, but because we don't want to be a burden, or we don't know how to start, or there's simply no one around.

**MindBloom exists for those moments.**

Not a clinical tool. Not a corporate wellness platform. Just a calm, judgment-free space that's always there — at 11pm, on a Sunday, after a hard day that nobody else noticed.

---

## ✨ Features

### 📊 Daily Mental Health Check-In
A guided 5-step check-in that evaluates your mood, sleep, activity, stress, social connection, and self-reflection. Produces a **real mental health score out of 100**, a wellness tag (e.g. *🌟 Thriving*, *🌧️ Hanging In*), and **personalised suggestions** based on your results.

### 🤖 Talk to Aura *(AI Chatbot — in development 🚧)*
Aura is MindBloom's AI therapist companion — designed to listen, reflect, and support across four modes: **vent, reflect, advice, and crisis**. Built on the Anthropic Claude API. The chatbot feature is currently under active development; fallback responses are available without an API key.

### 📝 Bloom Journal
A private, beautiful journaling space with:
- Mood tagging per entry
- AI-powered writing prompts
- Past entries viewer with word count
- Tag system for themes (anxiety, gratitude, work, etc.)

### 🌱 Growth Insights
Your data, visualised. Tracks mood trends over 14 days, weekly breakdown by day, mental health score history, and generates **personalised pattern insights** and a weekly focus recommendation.

### 🎧 Calm Corner
A toolkit for when you need to feel better *right now*:
- **Breathwork timer** — Box Breathing, 4-7-8, and Calming Breath techniques with animated guidance
- **Affirmations** — categorised by self-worth, anxiety, and strength
- **5-4-3-2-1 Grounding** — interactive guided exercise
- **Mood Playlists** — curated Spotify links for every emotional state
- **Crisis Support** — Indian helplines (iCall, Vandrevala Foundation, AASRA, Snehi) always visible

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | Vanilla HTML5 |
| Styling | Vanilla CSS3 (CSS Variables, Grid, Flexbox, animations) |
| Logic | Vanilla JavaScript (ES6+) |
| Charts | [Chart.js 4.4](https://www.chartjs.org/) via CDN |
| Fonts | [Google Fonts](https://fonts.google.com/) — Fraunces, DM Sans, Caveat |
| AI (Aura) | [Anthropic Claude API](https://www.anthropic.com/) *(optional)* |
| Storage | Browser `localStorage` — no backend, no database |
| Deployment | Static — works on any hosting (Netlify, GitHub Pages, Vercel) |

**Zero dependencies to install. Zero build steps. Just open and go.**

---

## 🚀 Getting Started

### Option 1 — Run Locally
```bash
git clone https://github.com/YOUR_USERNAME/mindbloom.git
cd mindbloom
# open index.html in your browser — that's it
```

### Option 2 — Deploy to Netlify (Free, 30 seconds)
1. Fork this repo
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag and drop the `mindbloom` folder
4. ✅ Live in seconds

### Option 3 — GitHub Pages
1. Go to your repo → **Settings** → **Pages**
2. Set source to `main` branch, `/ (root)`
3. Save — GitHub will give you a live URL

---

## 🤖 Enabling Aura (AI Chatbot)

Aura works in two modes:

**Without API key** — Aura uses pre-written empathetic fallback responses across all four modes (vent, reflect, advice, crisis). Fully functional for demo and personal use.

**With API key** — Full AI-powered responses via Claude.

To enable:
1. Get a free API key at [console.anthropic.com](https://console.anthropic.com)
2. Open the **Talk to Aura** page
3. Paste your key in the setup field — it stays in your browser's `localStorage` only, never sent anywhere else

> ⚠️ **Note:** Direct browser API calls require the `anthropic-dangerous-direct-browser-access` header. This is fine for personal use. For production, route calls through a backend proxy to keep your key secure.

---

## 📁 Project Structure

```
mindbloom/
├── index.html          # Home / dashboard
├── checkin.html        # Daily mental health check-in
├── therapist.html      # Talk to Aura (AI chatbot)
├── journal.html        # Bloom Journal
├── insights.html       # Growth insights & charts
├── resources.html      # Calm Corner
├── css/
│   └── main.css        # All styles — one file, CSS variables throughout
└── js/
    ├── app.js          # Core logic: scoring engine, storage, utilities
    ├── home.js         # Home page
    ├── checkin.js      # Check-in flow & form logic
    ├── therapist.js    # Aura chatbot & API integration
    ├── journal.js      # Journal write & read logic
    ├── insights.js     # Chart rendering & analytics
    └── resources.js    # Breathwork, affirmations, grounding
```

---

## 🧠 Mental Health Score Engine

MindBloom's scoring algorithm evaluates check-in responses across 6 dimensions:

| Factor | Weight | Notes |
|--------|--------|-------|
| Mood | 35 pts | Core emotional state |
| Sleep | 20 pts | Hours slept last night |
| Physical activity | 15 pts | None → intense |
| Social connection | 10 pts | Quality of interactions |
| Stress level | 10 pts | Inverted scale (less stress = more points) |
| Reflection & gratitude | 10 pts | Journaling bonus for depth |

Score ranges map to wellness tags: *Thriving (80+), Growing (65+), Steady (50+), Hanging In (35+), Struggling (20+), Needs Care (<20)* — each with a tailored set of actionable suggestions.

---

## 🚧 Roadmap

- [x] Daily check-in with scoring engine
- [x] Private journaling with prompts
- [x] Growth insights & charts
- [x] Breathwork & grounding tools
- [x] Aura chatbot (fallback mode)
- [ ] Aura full AI integration (in progress 🚧)
- [ ] Weekly email summary (opt-in)
- [ ] Streak rewards & micro-celebrations
- [ ] Dark mode
- [ ] PWA / installable mobile app
- [ ] Community anonymous sharing (opt-in)

---

## 🫂 Crisis Resources

MindBloom always shows crisis helplines in the Calm Corner. If you or someone you know is struggling:

| Helpline | Number | Hours |
|----------|--------|-------|
| iCall (TISS) | 9152987821 | Mon–Sat, 8am–10pm |
| Vandrevala Foundation | 1860-2662-345 | 24/7 |
| Snehi | 044-24640050 | Daily, 8am–10pm |
| AASRA | 9820466627 | 24/7 |

---

## 🤝 Contributing

Contributions are very welcome — especially from anyone who cares about mental health, accessibility, or building things for good.

```bash
# Fork → clone → make your changes → open a PR
git checkout -b feature/your-feature-name
git commit -m "add: your feature description"
git push origin feature/your-feature-name
```

Please keep the aesthetic soft and intentional. Every addition should ask: *does this make someone feel safer or calmer?*

---

## 📄 License

MIT — free to use, modify, and build on. If you do use this for something, I'd genuinely love to know. 💛

---

<div align="center">

*built with intention by **Daksh** · if this helped you in any way, even a little — that's everything*

⭐ star the repo if you believe mental health tools should be free and accessible

</div>
