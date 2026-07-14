(function () {
  function cleanPortalText(value) {
    return value.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }

  function removeDuplicateIds(node) {
    node.querySelectorAll("[id]").forEach(function (element) {
      element.removeAttribute("id");
    });
  }

  function initVoucherEditor() {
    const root = document.body;
    if (!root) return;

    const portalInput = document.querySelector(root.dataset.portalInput || "#portalUrl");
    const imageInput = document.querySelector(root.dataset.imageInput || "#sceneImage");
    const previewImage = document.querySelector(root.dataset.previewImage || "#sceneImagePreview");
    const portalLink = document.querySelector(root.dataset.portalLink || "#portalLinkPreview");
    const printPages = document.querySelector(root.dataset.printPages || "#printPages");
    const cloneTarget = document.querySelector(root.dataset.cloneTarget || ".card");
    const printButtons = document.querySelectorAll(root.dataset.printButtons || "#printButton");
    const imageFallback = root.dataset.imageFallback || "image.png";
    const totalCards = Number(root.dataset.printTotal || 20);
    const cardsPerPage = Number(root.dataset.cardsPerPage || 10);

    if (!portalInput || !previewImage || !portalLink || !printPages || !cloneTarget) return;

    let imageObjectUrl = "";

    function clearImageObjectUrl() {
      if (!imageObjectUrl) return;
      URL.revokeObjectURL(imageObjectUrl);
      imageObjectUrl = "";
    }

    function renderPrintPreview() {
      printPages.innerHTML = "";

      for (let index = 0; index < totalCards; index += 1) {
        if (index % cardsPerPage === 0) {
          const page = document.createElement("div");
          const grid = document.createElement("div");
          page.className = "a4-page";
          grid.className = "print-grid";
          page.appendChild(grid);
          printPages.appendChild(page);
        }

        const currentGrid = printPages.lastElementChild.querySelector(".print-grid");
        const slot = document.createElement("div");
        const clone = cloneTarget.cloneNode(true);
        slot.className = "print-slot";
        removeDuplicateIds(clone);
        slot.appendChild(clone);
        currentGrid.appendChild(slot);
      }
    }

    function updatePortal() {
      const value = portalInput.value.trim() || "#";
      portalLink.href = value;
      portalLink.textContent = value === "#" ? "link-portal" : cleanPortalText(value);
      renderPrintPreview();
    }

    portalInput.addEventListener("input", updatePortal);

    if (imageInput) {
      imageInput.addEventListener("change", function () {
        const file = this.files && this.files[0];

        if (!file) {
          clearImageObjectUrl();
          previewImage.src = imageFallback;
          renderPrintPreview();
          return;
        }

        clearImageObjectUrl();
        imageObjectUrl = URL.createObjectURL(file);
        previewImage.src = imageObjectUrl;
        renderPrintPreview();
      });
    }

    printButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        renderPrintPreview();
        window.print();
      });
    });

    window.addEventListener("beforeunload", clearImageObjectUrl);

    updatePortal();
    renderPrintPreview();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVoucherEditor);
    return;
  }

  initVoucherEditor();
}());
