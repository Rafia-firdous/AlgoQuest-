// dashboard.js

// Search functionality
document.getElementById("searchBar").addEventListener("keyup", function () {
  let input = this.value.toLowerCase();
  let chapters = document.querySelectorAll(".chapter-card");

  chapters.forEach((card) => {
    let text = card.innerText.toLowerCase();
    if (text.includes(input)) {
      card.style.display = "block"; // show if match
    } else {
      card.style.display = "none"; // hide if not match
    }
  });
});
