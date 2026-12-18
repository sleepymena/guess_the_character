<div align="center">
  <img src="./assets/user-mascot-final.png" width="130" alt="Hand-drawn purple mascot" />

  # Guess the Character

  A little pop-culture guessing game for friends, from childhood cartoons to anime, movies and video games.

  **[Play online](https://sleepymena.github.io/guess_the_character/)** · [How to play](#how-to-play)

  ![HTML](https://img.shields.io/badge/HTML-5-E34F26?logo=html5&logoColor=white)
  ![CSS](https://img.shields.io/badge/CSS-3-1572B6?logo=css3&logoColor=white)
  ![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
  ![Hosting](https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-7254A8?logo=github&logoColor=white)
</div>

---

## How to play

1. Pick a character pool and select the player whose turn it is.
2. Read the clues, type a character name, and press **Guess** (or Enter).
3. Correct typed guesses earn **one point** automatically. Incorrect guesses can be retried.
4. Prefer to guess aloud? Select **Reveal** and mark the answer correct or incorrect.
5. Click the other player whenever you're ready to switch turns.

## What makes it fun

| Feature | What it does |
| --- | --- |
| **Two-player or solo play** | Rename players, switch turns manually and track scores. |
| **Mena's special** | A curated selection of familiar pop-culture characters. |
| **Type a guess** | Check character names and accepted aliases, or reveal the answer to play aloud. |
| **Clue only** | Hide the extra hints for a more challenging round. |
| **Custom pools** | Filter by medium, franchise, role or gender. |
| **No repeats** | Skip characters you've already seen. |
| **Fresh games** | Reset scores and history with the option to keep previously seen characters excluded. |

No sign-up, no backend, and no installation needed. Scores and round history stay in your browser.

## Run locally

Open `index.html` in a modern browser, or serve the files locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project structure

```text
guess_the_character/
├── index.html       # Game interface
├── style.css        # Layout, colors and typography
├── game.js          # Game logic, scoring and history
├── characters.js    # Character data and clues
└── assets/          # Mascot and locally hosted fonts
```

Built with vanilla HTML, CSS and JavaScript, and hosted on GitHub Pages.

See [LICENSE](LICENSE) for the repository's license.
