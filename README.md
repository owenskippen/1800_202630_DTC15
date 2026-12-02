# DTC15 — Older and Wiser: Online Safety Made Simple

## Overview
DTC15 is a mobile-friendly web app that helps older adults (and anyone new to the internet) recognize and avoid online scams. Users can check whether a link is safe, find out if their email address has appeared in a data breach, report scams to warn others, and learn from short safety tips, all in plain language with large, easy-to-tap controls.

Developed for COMP 1800 at BCIT using User-Centred Design and agile sprints planned on Trello. The app uses Firebase for authentication, the Cloud Firestore database, and hosting.

- **Live site:** https://dtc15-project.web.app
- **Repository:** https://github.com/owenskippen/1800_202630_DTC15

---


## Theme Connection: "Older and Wiser"
Our user survey showed the problem clearly: **75%** of people said they were very confident at spotting scams, yet **50%** had been scammed before, and **50%** take no action when they receive a suspicious message. Our persona, **John**, is a senior who has clicked a suspicious link before and wants simple, trustworthy help. The app helps users like John become the *wiser* ones online, not the targets:

1. **Suspicious link scanner** – John pastes a link from a text or email and gets a clear *Suspicious* or *Looks safe* result before he clicks it.
2. **Email breach checker** – John finds out whether his email was exposed in a data breach, so he knows when to change his passwords. Every email he checks is saved once and shown on his Home page.
3. **Safety tips and scam reports** – John learns the warning signs from short tips, and can report a scam or share his own tip to help keep his friends safe.

---


## Features
- **Link scanner** – checks a link with VirusTotal and shows a colour-coded result and a status light while the scan runs. Every scan is saved to the user's history.
- **Email breach checker** – checks an email with the XposedOrNot breach database. Each user + email pair is stored once, so re-checking an email updates the record instead of making a copy.
- **Home dashboard** – personal greeting, the user's 5 most recent scans, their breach checks, and the newest scam and breach alerts.
- **Alerts and alert settings** – scam and breach alerts in one place. On the Profile page, users can turn each alert type on or off, and Home only shows the types they want.
- **Scam reports** – a form to report a suspicious link or message, saved to Firestore.
- **Safety tips** – official tips plus tips written by users. Users can add their own tips and delete only the tips they wrote.
- **Scan history** – every link the user has scanned, newest first.
- **How to Use guide** – a step-by-step tutorial for first-time users.
- **Accounts** – sign up, log in, and log out with Firebase Authentication. A back button and a shared navbar make it easy to move between pages.

---


## Pages
| Page | File | Purpose |
|------|------|---------|
| Landing | `index.html` | Introduces the app |
| How to Use | `how-to-use.html` | Step-by-step guide for new users |
| Login / Sign up | `login.html` | Firebase Authentication |
| Home | `main.html` | Dashboard: recent scans, breach checks, and latest alerts |
| Scanner | `scanner.html` | Check a link with VirusTotal (needs the local server) |
| Breach Check | `breaches.html` | Check an email for known data breaches (needs the local server) |
| Report | `report.html` | Report-a-scam form |
| Alerts | `alerts.html` | Scam alerts and breach alerts |
| Tips & Help | `tips.html` | Official and user-written safety tips |
| Scan History | `history.html` | Every link you have scanned, newest first |
| Profile | `profile.html` | Alert settings: turn scam and breach alerts on or off |

---


## Firestore Database
| Collection | Key fields | Purpose |
|------------|------------|---------|
| `users/{uid}` | `firstName`, `lastName`, `email`, `createdAt`, `alertPrefs` (`scam`, `breach`) | One document per user, created at sign-up. Stores the greeting name and the alert settings. |
| `users/{uid}/scans` | `url`, `scanDate`, `malicious`, `suspicious`, `harmless`, `undetected`, `analysisID` | Each link the user scanned. Kept under the user so it is private and easy to query for Home and Scan History. |
| `breachHistory/{uid}_{email}` | `userId`, `email`, `found`, `breaches`, `breachCount`, `checkedAt` | One document per user + email. The document id is built from both, so checking the same email again overwrites it instead of creating a duplicate. |
| `reports` | `userID`, `userEmail`, `reportedURL`, `reportType`, `description`, `status`, `dateSubmitted` | Scam reports submitted by users, created with `status: "pending"`. |
| `tips` | `title`, `description`, `userId`, `createdAt` | Official tips (no `userId`) and user-written tips. |
| `alerts` | `title`, `type` (`scam` or `breach`), `summary`, `details`, `createdAt` | Scam and breach alerts, added by the team in the Firebase console. |

**Security rules** (`firestore.rules`): users can only read and write their own `users` document, scans, and breach checks; reports can only be created, as `pending` and under the user's own id; anyone can read tips, but only a tip's author can edit or delete it; logged-in users can read alerts, and nobody can write them from the app. Everything else is blocked.

---


## Technologies Used
- **Frontend:** HTML, CSS, JavaScript (ES modules), Bootstrap 5, Bootstrap Icons
- **Build tool:** Vite (multi-page build)
- **Backend:** Firebase Authentication, Cloud Firestore, Firebase Hosting
- **API server:** Node.js + Express (keeps the VirusTotal API key private)
- **External APIs:** VirusTotal (link scanning), XposedOrNot (email breach checks)
- **Design and planning:** Figma (wireframes), FigJam, Trello, GitHub (branches and pull requests)

---


## Setup
1. **Clone** the repository and run `npm install`.
2. **Create a `.env` file** in the project root with the Firebase web app keys and a VirusTotal API key:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_APP_ID=...
   VIRUSTOTAL_API_KEY=...
   ```
3. **Start the API server** (needed for the link scanner and the breach checker): `node server/server.js` (runs on port 3000).
4. **Start the website** in a second terminal: `npm run dev`, then open the address shown (usually `http://localhost:5173`). Vite forwards `/api` requests to the server.

**Build and deploy**
- Build: `npm run build`
- Deploy the site: `firebase deploy --only hosting`
- Deploy the security rules after changing `firestore.rules`: `firebase deploy --only firestore:rules`
- To add a new alert, create a document in the `alerts` collection in the Firebase console (the app can only read alerts).

---


## Project Structure
```
1800_202630_DTC15/
├── server/
│   └── server.js          # Express API: VirusTotal link scans and XposedOrNot breach checks
├── src/
│   ├── firebase.js        # Firebase setup; exports auth and db
│   ├── main.js            # Shared imports (Bootstrap, styles) used by every page
│   ├── site-navbar.js     # Shared navbar component
│   ├── site-footer.js     # Shared footer component
│   ├── back-button.js     # Shared back button component
│   ├── auth-guard.js      # Sends logged-out users to the login page
│   ├── login.js           # Sign up, log in, and create the users document
│   ├── home.js            # Home dashboard: greeting, scans, breach checks, alerts
│   ├── scan-list.js       # Builds a scan row (shared by Home and Scan History)
│   ├── scanner.js         # Link scanner
│   ├── history.js         # Scan History page
│   ├── breaches.js        # Email breach checker
│   ├── report.js          # Report-a-scam form
│   ├── alerts.js          # Alerts page
│   ├── tips.js            # Safety tips: read, add, and delete
│   └── profile.js         # Profile page: alert settings
├── styles/
│   ├── style.css
│   └── tips.css
├── images/
│   ├── logo.jpg
│   └── Stop-Scamming.png
├── index.html
├── how-to-use.html
├── login.html
├── main.html
├── scanner.html
├── breaches.html
├── report.html
├── alerts.html
├── tips.html
├── history.html
├── profile.html
├── firebase.json          # Firebase Hosting and rules config
├── .firebaserc            # Firebase project (dtc15-project)
├── firestore.rules        # Firestore security rules
├── vite.config.js         # Lists every page for the build; /api proxy for local development
├── package.json
└── README.md
```

---


## Contributors
- **Owen** – BCIT CST student with a passion for outdoor adventures and user-friendly applications. Fun fact: loves solving Rubik's Cubes in under a minute.
  Built the page structure and multi-page build, shared navbar and footer, Home dashboard (greeting, recent scans, latest alerts, breach checks), Scan History, the scanner status light, the users collection, alert settings, the Firestore security rules, the breach history storage, and Firebase Hosting deployment.
- **Alessio** – BCIT CST student, front-end enthusiast with a knack for creative design. Fun fact: has 20 cats.
  Built the landing page, Firebase login and sign-up, VirusTotal link scanning and the API server, the breach checker page, user-written tips in Firestore, the back button, and the Sprint 5 UI redesign.
- **Verosika** – BCIT CST student who enjoys many genres of music and loves taking care of her cat and dog.
  Built the safety tips page, the report-a-scam form and saving reports, the Alerts page, saving breach results, the Profile page, and the How to Use guide.

---


## Acknowledgments and Citations
- **Research:** scam examples and tips are based on our team's user survey and are for educational purposes only.
- **Firebase** (Authentication, Cloud Firestore, Hosting) – https://firebase.google.com/docs
- **Bootstrap 5** – https://getbootstrap.com/
- **Bootstrap Icons** (loaded from the jsDelivr CDN) – https://icons.getbootstrap.com/
- **Vite** – https://vitejs.dev/
- **Express** – https://expressjs.com/ and **dotenv** – https://github.com/motdotla/dotenv
- **VirusTotal API v3** (link scanning) – https://docs.virustotal.com/reference/overview
- **XposedOrNot API** (email breach checks) – https://xposedornot.com/api_doc
- **Icons8** (delete icon on the Tips page) – https://icons8.com/
- **Images:** `images/Stop-Scamming.png` and `images/logo.jpg` – *source: [add source]*
- **References:** code patterns were adapted from [MDN Web Docs](https://developer.mozilla.org/), [Stack Overflow](https://stackoverflow.com/), and the COMP 1800 lecture demos.

---


## Limitations and Future Work
### Limitations
- The Express API server is not deployed, so the link scanner and the breach checker only work when running the app locally with `node server/server.js`. All other features work on the live site.
- The free VirusTotal API allows only a few requests per minute, and no scanner can catch every scam.
- Alerts are added by the team in the Firebase console; there is no admin page for them yet. The Alerts page still shows fixed example alerts; only the Home page reads the `alerts` collection.
- Submitted reports are saved but are not yet shown back to users.
- The app gives guidance only and is not a replacement for antivirus software or official security advice.

### Future Work
- Deploy the API server (for example, with Cloud Functions) so scanning and breach checks work on the live site.
- Show approved scam reports as community alerts.
- Add short video tips (75% of our survey respondents preferred video).
- Track scam attempts over time and show trends.
- Improve accessibility further (text size options, screen reader testing).

---


## License
This project is licensed under the MIT License.
