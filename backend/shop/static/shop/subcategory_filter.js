(function () {
  function initFilter() {
    var categoryField = document.getElementById("id_category");
    var subCategoryField = document.getElementById("id_subcategory");
    if (!categoryField || !subCategoryField) return;

    var allOptions = Array.prototype.slice.call(subCategoryField.options).map(function (opt) {
      return { value: opt.value, text: opt.text, category: opt.getAttribute("data-category") };
    });

    // Fallback: without data-category attrs (default Django render), just leave as-is.
    function filterOptions() {
      var selectedCategory = categoryField.value;
      if (!allOptions.some(function (o) { return o.category; })) return;
      var currentValue = subCategoryField.value;
      subCategoryField.innerHTML = "";
      allOptions.forEach(function (opt) {
        if (!opt.category || opt.category === selectedCategory || opt.value === "") {
          var el = document.createElement("option");
          el.value = opt.value;
          el.text = opt.text;
          subCategoryField.appendChild(el);
        }
      });
      subCategoryField.value = currentValue;
    }

    categoryField.addEventListener("change", filterOptions);
  }

  if (document.readyState !== "loading") {
    initFilter();
  } else {
    document.addEventListener("DOMContentLoaded", initFilter);
  }
})();
