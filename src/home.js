// Home page (main.html): the logged-in user's dashboard.
// Fills four parts of the page with data from Firestore:
//   1. the "Welcome, <name>!" greeting
//   2. Your recent scans
//   3. Latest alerts (only the alert types the user turned on in Profile)
//   4. Your breach checks (each email listed once)
// Each part has its own function, called at the bottom of this file.

import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import {
  doc,
  getDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  where
} from "firebase/firestore";
// Shared with the Scan History page, so scans look the same on both pages
import { createScanItem } from "./scan-list.js";

// How many scans, alerts and breach checks to show under Recent Activity
const RECENT_SCAN_COUNT = 5;
const RECENT_ALERT_COUNT = 3;
const RECENT_BREACH_CHECK_COUNT = 5;
// Read extra alerts so there are still 3 to show after hiding the types a user turned off
const ALERT_FETCH_COUNT = 20;

// New users see both alert types until they change their settings
const DEFAULT_ALERT_PREFS = { scam: true, breach: true };

// Newest alerts from Firestore, and the user's current alert settings
let latestAlerts = [];
let alertPrefs = { ...DEFAULT_ALERT_PREFS };

// ---------- 1. Greeting ----------

// Read the logged-in user's name from the users collection and show it in the greeting
function showUserName() {
  // onAuthStateChanged waits until Firebase knows who is logged in, then runs the code
  onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    // The users document is created at sign-up and its id is the user's uid
    const userDoc = await getDoc(doc(db, "users", user.uid));
    // New documents store firstName/lastName; older ones store name or have no document yet
    const data = userDoc.exists() ? userDoc.data() : {};
    const name = data.firstName
      ? `${data.firstName} ${data.lastName}`.trim()
      : data.name || user.displayName;

    // Replace "user" in "Welcome, user!" with the real name
    if (name) {
      document.getElementById("userName").textContent = name;
    }
  });
}

// ---------- 2. Recent scans ----------

// Read the logged-in user's most recent scans and list them under Recent Activity
function showRecentScans() {
  const recentActivity = document.getElementById("recentActivity");

  onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    try {
      // Scans are saved under each user (users/{uid}/scans), so this only reads this user's scans.
      // Newest first, and only the first 5.
      const scansQuery = query(
        collection(db, "users", user.uid, "scans"),
        orderBy("scanDate", "desc"),
        limit(RECENT_SCAN_COUNT),
      );
      const snapshot = await getDocs(scansQuery);

      // Keep the "No recent activity yet." message if nothing has been scanned
      if (snapshot.empty) return;

      // Build a Bootstrap list with one row per scan
      const list = document.createElement("ul");
      list.className = "list-group";
      snapshot.forEach((scanDoc) =>
        list.append(createScanItem(scanDoc.data())),
      );

      // Swap the placeholder message for the finished list in one step
      recentActivity.replaceChildren(list);
    } catch (error) {
      console.error("Could not load recent scans:", error);
      recentActivity.innerHTML =
        "<p>Could not load your recent activity right now.</p>";
    }
  });
}

// ---------- 3. Latest alerts ----------

// Build one list row for an alert; the whole row links to the Alerts page
function createAlertItem(alert) {
  // An <a> element, so the whole row can be clicked
  const item = document.createElement("a");
  item.href = "./alerts.html";
  // Bootstrap list row; flexbox puts the text on the left and the badge on the right
  item.className =
    "list-group-item list-group-item-action d-flex justify-content-between align-items-start gap-3";

  const details = document.createElement("div");

  // textContent keeps alert text as plain text, never as HTML
  const title = document.createElement("div");
  title.className = "fw-semibold";
  title.textContent = alert.title;

  const summary = document.createElement("small");
  summary.className = "text-muted";
  summary.textContent = alert.summary;

  details.append(title, summary);

  // Red badge for breach alerts, yellow badge for scam alerts
  const isBreach = alert.type === "breach";
  const badge = document.createElement("span");
  badge.className =
    "badge rounded-pill " + (isBreach ? "text-bg-danger" : "text-bg-warning");
  badge.textContent = isBreach ? "Breach alert" : "Scam alert";

  item.append(details, badge);
  return item;
}

// List the newest alerts of the types the user has turned on
function renderRecentAlerts() {
  const recentAlerts = document.getElementById("recentAlerts");

  // Both alert types are switched off in Profile, so tell the user how to turn them back on
  if (!alertPrefs.scam && !alertPrefs.breach) {
    recentAlerts.innerHTML =
      "<p>You have turned off all alerts. You can turn them back on in Profile.</p>";
    return;
  }

  // Keep only the alert types that are on (e.g. alertPrefs.breach === false hides breach alerts),
  // then take the newest 3
  const shownAlerts = latestAlerts
    .filter((alert) => alertPrefs[alert.type] !== false)
    .slice(0, RECENT_ALERT_COUNT);

  if (shownAlerts.length === 0) {
    recentAlerts.innerHTML = "<p>No alerts right now.</p>";
    return;
  }

  const list = document.createElement("div");
  list.className = "list-group";
  shownAlerts.forEach((alert) => list.append(createAlertItem(alert)));

  recentAlerts.replaceChildren(list);
}

// Load the newest alerts and the user's alert settings, then list the alerts they turned on
function showRecentAlerts() {
  const recentAlerts = document.getElementById("recentAlerts");

  onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    try {
      // Newest alerts first (alerts are added by the team in the Firebase console)
      const alertsQuery = query(
        collection(db, "alerts"),
        orderBy("createdAt", "desc"),
        limit(ALERT_FETCH_COUNT),
      );
      // Promise.all runs both reads at the same time instead of one after the other
      const [alertsSnapshot, userDoc] = await Promise.all([
        getDocs(alertsQuery),
        getDoc(doc(db, "users", user.uid)),
      ]);

      latestAlerts = alertsSnapshot.docs.map((alertDoc) => alertDoc.data());
      // Use the saved settings from Profile; anything not saved yet stays at the default (on)
      const savedPrefs = userDoc.exists() ? userDoc.data().alertPrefs : null;
      alertPrefs = { ...DEFAULT_ALERT_PREFS, ...savedPrefs };
    } catch (error) {
      console.error("Could not load alerts or alert settings:", error);
      recentAlerts.innerHTML = "<p>Could not load alerts right now.</p>";
      return;
    }

    renderRecentAlerts();
  });
}

// ---------- 4. Breach checks ----------

// Build one list row for a breach check; the row links to the breach checker
function createBreachCheckItem(check) {
  const item = document.createElement("a");
  item.href = "./breaches.html";
  item.className = "list-group-item list-group-item-action d-flex justify-content-between align-items-start gap-3";

  const details = document.createElement("div");
  details.className = "text-break";

  // textContent keeps the email as plain text, never as HTML
  const email = document.createElement("div");
  email.className = "fw-semibold";
  email.textContent = check.email;

  // checkedAt is a Firestore timestamp: toDate() makes it a JavaScript date,
  // toLocaleString() formats it for the user's region.
  // Right after saving, the timestamp may not be filled in yet, so show "Checked just now".
  const date = document.createElement("small");
  date.className = "text-muted";
  date.textContent = check.checkedAt ? "Checked " + check.checkedAt.toDate().toLocaleString() : "Checked just now";

  details.append(email, date);

  // ?? uses breachCount if it exists; older records without it count their breaches list instead
  const count = check.breachCount ?? (check.breaches || []).length;
  // Red badge if the email was found in breaches, green if not.
  // "breach" for 1, "breaches" for any other number.
  const badge = document.createElement("span");
  badge.className = "badge rounded-pill " + (check.found ? "text-bg-danger" : "text-bg-success");
  badge.textContent = check.found ? `Found in ${count} breach${count === 1 ? "" : "es"}` : "No breaches found";

  item.append(details, badge);
  return item;
}

// Read the logged-in user's breach checks and list each email once, newest first
function showBreachChecks() {
  const recentBreachChecks = document.getElementById("recentBreachChecks");

  onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    try {
      // Only this user's documents (the security rules require the userId filter)
      const checksQuery = query(collection(db, "breachHistory"), where("userId", "==", user.uid));
      const snapshot = await getDocs(checksQuery);

      // Keep only the newest check for each email, so older saved copies never show twice.
      // A Map can hold each email (the key) only once.
      const newestByEmail = new Map();
      snapshot.forEach((checkDoc) => {
        const check = checkDoc.data();
        // Lowercase so TEST@example.com and test@example.com count as the same email
        const email = (check.email || "").toLowerCase();
        const saved = newestByEmail.get(email);
        if (!saved || checkTime(check) > checkTime(saved)) {
          newestByEmail.set(email, check);
        }
      });

      // Turn the Map into an array, sort newest first (b - a), and keep the first 5
      const checks = [...newestByEmail.values()]
        .sort((a, b) => checkTime(b) - checkTime(a))
        .slice(0, RECENT_BREACH_CHECK_COUNT);

      // Keep the "You have not checked an email yet." message if there are no checks
      if (checks.length === 0) return;

      const list = document.createElement("div");
      list.className = "list-group";
      checks.forEach((check) => list.append(createBreachCheckItem(check)));

      recentBreachChecks.replaceChildren(list);
    } catch (error) {
      console.error("Could not load breach checks:", error);
      recentBreachChecks.innerHTML = "<p>Could not load your breach checks right now.</p>";
    }
  });
}

// When a breach check happened, in milliseconds (0 if the time is still being saved).
// A number can be compared with > and subtracted for sorting.
function checkTime(check) {
  return check.checkedAt ? check.checkedAt.toMillis() : 0;
}

// Fill each part of the Home page
showUserName();
showRecentScans();
showRecentAlerts();
showBreachChecks();
