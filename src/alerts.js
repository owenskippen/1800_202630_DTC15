const alertCards = document.querySelectorAll(".alert-card");

for (const card of alertCards) {
  card.addEventListener("click", function () {
    const details = card.querySelector(".alert-details");
    details.hidden = !details.hidden;
  });
}
