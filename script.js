// Get the input and button elements
const urlInput = document.querySelector(".url-input");
const submitBtn = document.querySelector(".submit-btn");
const statusMessage = document.querySelector(".warning-message");
const copyBtn = document.querySelector(".copy-btn");
const resultCard = document.querySelector(".result-card");

// Get the div element that will display the shortened URL
const shortUrlContainer = document.querySelector(".short-url-container");

// Current shortened link (kept in sync with what's shown on screen)
let currentShortUrl = "";

// Show a status message with the given kind ("warning" | "success")
function showMessage(text, kind) {
  statusMessage.textContent = text;
  statusMessage.classList.remove("hidden", "warning", "success");
  statusMessage.classList.add(kind);
}

function hideMessage() {
  statusMessage.classList.add("hidden");
  statusMessage.classList.remove("warning", "success");
}

function hideResult() {
  resultCard.classList.add("hidden");
  shortUrlContainer.classList.add("hidden");
  copyBtn.classList.add("hidden");
  currentShortUrl = "";
}

// Reset everything back to the idle state
function resetOutput() {
  hideMessage();
  hideResult();
}

// Add an event listener to the submit button for the "click" event
submitBtn.addEventListener("click", async (e) => {
  // Prevent the default form submission behavior
  e.preventDefault();

  // Reset state of previous messages / results
  resetOutput();

  // Get the original URL from the input field
  const originalUrl = urlInput.value.trim();

  // Check if the URL is valid
  const urlPattern = new RegExp(
    "^(https?:\\/\\/)?" + // protocol
      "((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|" + // domain name
      "((\\d{1,3}\\.){3}\\d{1,3}))" + // OR ip (v4) address
      "(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*" + // port and path
      "(\\?[;&a-z\\d%_.~+=-]*)?" + // query string
      "(\\#[-a-z\\d_]*)?$",
    "i"
  ); // fragment locator
  if (!originalUrl || !urlPattern.test(originalUrl)) {
    showMessage("Please enter a valid URL", "warning");
    return;
  }

  // Loading state while we talk to the API
  submitBtn.classList.add("is-loading");
  const btnLabel = submitBtn.querySelector(".btn-label");
  const originalLabel = btnLabel.textContent;
  btnLabel.textContent = "SHRINKING…";

  try {
    // Send a POST request to the Bitly API to shorten the URL
    const response = await fetch(`https://api-ssl.bitly.com/v4/shorten`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer 21e36b0ae920b7d968e70e26073479e01ddc659d",
      },
      body: JSON.stringify({ long_url: originalUrl }),
    });

    // Parse the response as JSON
    const data = await response.json();

    if (!response.ok || !data.link) {
      showMessage(
        data && data.description
          ? `Bitly error: ${data.description}`
          : "Could not shorten that URL — please try again",
        "warning"
      );
      return;
    }

    // Get the shortened URL from the response data
    currentShortUrl = data.link;

    // Show the result card with the shortened link
    showMessage("Your shortened link is ready!", "success");
    shortUrlContainer.textContent = currentShortUrl;
    shortUrlContainer.classList.remove("hidden");
    copyBtn.classList.remove("hidden");
    copyBtn.textContent = "COPY";
    copyBtn.classList.remove("copied");
    resultCard.classList.remove("hidden");
  } catch (error) {
    console.error(error);
    showMessage("Network error — check your connection and try again", "warning");
  } finally {
    submitBtn.classList.remove("is-loading");
    btnLabel.textContent = originalLabel;
  }
});

// Copy handler — attached once, reads the current short URL
copyBtn.addEventListener("click", () => {
  if (!currentShortUrl) return;
  navigator.clipboard
    .writeText(currentShortUrl)
    .then(() => {
      copyBtn.textContent = "COPIED!";
      copyBtn.classList.add("copied");
      setTimeout(() => {
        copyBtn.textContent = "COPY";
        copyBtn.classList.remove("copied");
      }, 2000);
    })
    .catch((error) => {
      console.error(error);
      showMessage("Clipboard access denied — copy the link manually", "warning");
    });
});
