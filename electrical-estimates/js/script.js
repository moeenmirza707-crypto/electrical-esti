"use strict";

document.querySelectorAll("[data-year]").forEach(function (element) {
  element.textContent = String(new Date().getFullYear());
});

var menuButton = document.querySelector(".menu-toggle");
var navigation = document.querySelector(".primary-nav");

if (menuButton && navigation) {
  function closeMenu() {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
  }

  menuButton.addEventListener("click", function () {
    var isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", function (event) {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 760) closeMenu();
  });
}

var inquiryForm = document.getElementById("project-inquiry");

if (inquiryForm) {
  var fileInput = document.getElementById("project-files");
  var fileError = document.getElementById("upload-error");
  var fileList = document.getElementById("selected-files");
  var formStatus = document.getElementById("form-status");
  var maxFileSize = 20 * 1024 * 1024;
  var allowedExtensions = ["pdf", "dwg", "dxf", "jpg", "jpeg", "png"];

  function clearFieldErrors() {
    inquiryForm.querySelectorAll(".field-error[data-error-for]").forEach(function (element) {
      element.textContent = "";
    });
  }

  function showFieldError(field, message) {
    var error = inquiryForm.querySelector('[data-error-for="' + field.name + '"]');
    if (error) error.textContent = message;
  }

  function validateFiles() {
    fileError.textContent = "";
    fileList.textContent = "";
    fileInput.setCustomValidity("");

    if (!fileInput.files || fileInput.files.length === 0) return true;

    var invalidFiles = [];
    Array.prototype.forEach.call(fileInput.files, function (file) {
      var extension = file.name.split(".").pop().toLowerCase();
      if (allowedExtensions.indexOf(extension) === -1) {
        invalidFiles.push(file.name + ": use PDF, DWG, DXF, JPG, or PNG.");
      } else if (file.size > maxFileSize) {
        invalidFiles.push(file.name + ": file exceeds the 20 MB limit.");
      }
    });

    if (invalidFiles.length > 0) {
      fileError.textContent = invalidFiles.join(" ");
      fileInput.setCustomValidity("Check the selected drawing files.");
      return false;
    }

    fileInput.setCustomValidity("");
    fileList.textContent = Array.prototype.map.call(fileInput.files, function (file) {
      return file.name + " (" + (file.size / (1024 * 1024)).toFixed(2) + " MB)";
    }).join(", ");
    return true;
  }

  fileInput.addEventListener("change", function () {
    validateFiles();
    formStatus.textContent = "";
  });

  inquiryForm.addEventListener("input", function (event) {
    if (event.target.matches("input, select, textarea")) {
      event.target.setCustomValidity("");
      var error = inquiryForm.querySelector('[data-error-for="' + event.target.name + '"]');
      if (error) error.textContent = "";
      formStatus.textContent = "";
    }
  });

  inquiryForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearFieldErrors();
    formStatus.textContent = "";
    var isValid = true;

    inquiryForm.querySelectorAll("[required]").forEach(function (field) {
      field.setCustomValidity("");
      if (field.checkValidity()) return;

      isValid = false;
      var message = "Please complete this required field.";
      if (field.validity.typeMismatch) message = "Enter a valid email address.";
      if (field.validity.tooShort) message = "Please provide a little more detail.";
      showFieldError(field, message);
    });

    if (!validateFiles()) isValid = false;

    if (!isValid) {
      formStatus.textContent = "Please correct the highlighted fields before continuing.";
      inquiryForm.reportValidity();
      return;
    }

    if (inquiryForm.elements.website.value.trim() !== "") {
      formStatus.textContent = "This inquiry could not be processed.";
      return;
    }

    formStatus.textContent = "Your details have not been sent. This site has no email or backend integration yet.";
  });
}
