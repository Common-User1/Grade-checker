// Toast script: small messages that appear in the corner and go away by themselves

// How long a toast stays on the screen (in milliseconds)
const TOAST_TIME = 4000;

// Show a small message. The type can be "success", "error", or "info".
function showToast(message, type) {
  let container = document.getElementById("toastContainer");

  if (container === null) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    container.setAttribute("role", "status");
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }

  let toast = document.createElement("div");
  toast.className = "toast toast-" + (type || "info");
  toast.textContent = message;

  container.appendChild(toast);

  // Remove the toast after a few seconds, or right away when it is clicked
  let timer = setTimeout(function () {
    toast.remove();
  }, TOAST_TIME);

  toast.addEventListener("click", function () {
    clearTimeout(timer);
    toast.remove();
  });
}