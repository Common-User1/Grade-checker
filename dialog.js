// Dialog script: a confirmation dialog that all pages can use

// Ask the user to confirm something. "onConfirm" runs only if the confirm button is clicked.
function confirmDialog(message, confirmText, onConfirm) {
  let dialog = document.createElement("dialog");
  dialog.className = "dialog";
  dialog.setAttribute("aria-label", "Confirm");

  let text = document.createElement("p");
  text.className = "dialog-message";
  text.textContent = message;

  let cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.textContent = "Cancel";

  let confirmBtn = document.createElement("button");
  confirmBtn.type = "button";
  confirmBtn.className = "dialog-confirm";
  confirmBtn.textContent = confirmText;

  let actions = document.createElement("div");
  actions.className = "dialog-actions";
  actions.appendChild(cancelBtn);
  actions.appendChild(confirmBtn);

  dialog.appendChild(text);
  dialog.appendChild(actions);
  document.body.appendChild(dialog);

  // Remove the dialog from the page when it closes
  dialog.addEventListener("close", function () {
    dialog.remove();
  });

  // Close when the dark area outside the dialog is clicked
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  cancelBtn.addEventListener("click", function () {
    dialog.close();
  });

  confirmBtn.addEventListener("click", function () {
    dialog.close();
    onConfirm();
  });

  dialog.showModal();
  cancelBtn.focus();
}