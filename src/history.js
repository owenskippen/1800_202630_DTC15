// Scan History page (history.html): lists every link the logged-in user has scanned.

import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import { collection, query, orderBy, getDocs } from "firebase/firestore";
// The same row builder as the Home page, so scans look the same on both pages
import { createScanItem } from "./scan-list.js";

// Read every scan the logged-in user has saved and list them, newest first
function showScanHistory() {
  const scanHistory = document.getElementById("scanHistory");

  // Wait until Firebase knows who is logged in
  onAuthStateChanged(auth, async (user) => {
    // Logged out: there is no history to show, so link to the login page
    if (!user) {
      scanHistory.innerHTML = '<p>Please <a href="./login.html">log in</a> to see your scan history.</p>';
      return;
    }

    try {
      // All of this user's scans (users/{uid}/scans), newest first. No limit, unlike the Home page.
      const scansQuery = query(
        collection(db, "users", user.uid, "scans"),
        orderBy("scanDate", "desc")
      );
      const snapshot = await getDocs(scansQuery);

      if (snapshot.empty) {
        scanHistory.innerHTML = "<p>You have not scanned any links yet.</p>";
        return;
      }

      // One row per scan, built with the shared createScanItem function
      const list = document.createElement("ul");
      list.className = "list-group";
      snapshot.forEach((scanDoc) => list.append(createScanItem(scanDoc.data())));

      // Swap the loading message for the finished list
      scanHistory.replaceChildren(list);
    } catch (error) {
      console.error("Could not load scan history:", error);
      scanHistory.innerHTML = "<p>Could not load your scan history right now.</p>";
    }
  });
}

showScanHistory();
