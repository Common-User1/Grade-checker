// Forms script: shared helpers for showing errors on form fields

// Show an error under the form and mark the field that has the problem
function showFieldError(fieldId, message) {
  let result = document.getElementById("result");
  result.textContent = "Error: " + message;
  result.className = "failed";

  let field = document.getElementById(fieldId);
  field.setAttribute("aria-invalid", "true");
  field.focus();
}

// Remove the red marks from all fields
function clearFieldErrors() {
  let fields = document.querySelectorAll("[aria-invalid]");

  for (let i = 0; i < fields.length; i++) {
    fields[i].removeAttribute("aria-invalid");
  }
}