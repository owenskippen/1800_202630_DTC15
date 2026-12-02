import { auth, db } from "./firebase.js";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

const emailCheckForm = document.getElementById("emailCheckForm");
const emailInput = document.getElementById("emailInput");
const emailCheckMessage = document.getElementById("emailCheckMessage");
const emailResults = document.getElementById("emailResults");

// One document per user + email (e.g. "abc123_jane%40example.com"),
// so checking the same email again updates it instead of making a copy.
// The email is lowercased so different capitals count as the same email,
// and encodeURIComponent turns characters like "@" into ones that are safe in a document id.
function breachHistoryId(uid, email) {
  return uid + "_" + encodeURIComponent(email.toLowerCase());
}

// Save a breach check result to the user's breach history (shown on the Home page)
async function saveBreachResult(email, data) {
  // Wait for Firebase to finish restoring the login, or a quick submit isn't saved
  await auth.authStateReady();
  const user = auth.currentUser;
  // Only logged-in users have a breach history
  if (!user) {
    return;
  }
  const breaches = data.breaches || [];
  // setDoc with a fixed id: creates the document the first time, overwrites it after that.
  // (addDoc would make a new document with a random id every time, which caused copies.)
  await setDoc(doc(db, "breachHistory", breachHistoryId(user.uid, email)), {
    userId: user.uid,
    email: email.toLowerCase(),
    found: data.found,
    breaches: breaches,
    breachCount: breaches.length,
    checkedAt: serverTimestamp(),
  });
}

emailCheckForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = emailInput.value.trim();

  emailCheckMessage.textContent = "Checking email...";
  emailResults.innerHTML = "";

  // API used is XposedOrNot, no API key is needed, just backend server.
  try {
    const response = await fetch(
      `/api/check-email?email=${encodeURIComponent(email)}`,
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Email check failed.");
    }
    try {
      await saveBreachResult(email, data);
    } catch (error) {
      console.error("Error saving breach history:", error);
    }

    if (data.found) {
      emailCheckMessage.textContent =
        "Your email was found in known data breaches.";

      data.breaches.forEach(function (breach) {
        const breachCard = document.createElement("div");
        breachCard.className = "card p-3 mb-2";

        const breachTitle = document.createElement("h5");
        breachTitle.textContent = breach;

        breachCard.appendChild(breachTitle);
        emailResults.appendChild(breachCard);
      });
    } else {
      emailCheckMessage.textContent = "No matching breaches were found.";
    }
  } catch (error) {
    emailCheckMessage.textContent = error.message;
  }
});
