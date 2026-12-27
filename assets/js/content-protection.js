(function () {
  "use strict";

  function blockEvent(event) {
    event.preventDefault();
    event.stopPropagation();
  }

  document.addEventListener("contextmenu", blockEvent, true);
  document.addEventListener("selectstart", blockEvent, true);
  document.addEventListener("dragstart", blockEvent, true);
  document.addEventListener("drop", blockEvent, true);
  document.addEventListener("copy", blockEvent, true);
  document.addEventListener("cut", blockEvent, true);
  document.addEventListener("paste", blockEvent, true);

  document.addEventListener(
    "keydown",
    function (event) {
      var key = event.key ? event.key.toLowerCase() : "";
      var devToolsShortcut =
        key === "f12" ||
        ((event.ctrlKey || event.metaKey) &&
          event.shiftKey &&
          ["i", "j", "c", "k", "e", "r"].includes(key)) ||
        ((event.ctrlKey || event.metaKey) &&
          ["u", "s", "p"].includes(key));

      if (devToolsShortcut) {
        blockEvent(event);
        return;
      }

      if (
        event.ctrlKey &&
        (key === "a" ||
          key === "c" ||
          key === "x" ||
          key === "v")
      ) {
        blockEvent(event);
      }
    },
    true,
  );

  document.addEventListener("mousedown", function (event) {
    if (event.button === 2) {
      blockEvent(event);
    }
  }, true);
})();
