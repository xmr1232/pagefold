/* Pagefold – pure helpers.
 * Kept ES3/ES5-compatible so the automated tests can run on Windows Script
 * Host (cscript) with zero installs. Do not use arrow functions, let/const,
 * or template literals here. */
var Pagefold = (function () {
  "use strict";

  /* Parse a page-range string like "1-3, 5, 8-" into a sorted list of unique
   * 1-based page indexes clamped to pageCount. Throws Error with a friendly
   * message on malformed input. */
  function parsePageRanges(spec, pageCount) {
    if (typeof spec !== "string" || !spec.replace(/\s/g, "")) {
      throw new Error("Enter page numbers, e.g. 1-3, 5");
    }
    pageCount = Math.floor(pageCount);
    if (!pageCount || pageCount < 1) {
      throw new Error("This file has no pages to select");
    }
    var out = [];
    var seen = {};
    var parts = spec.split(/[,\s]+/);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!p) continue;
      var m = /^(\d+)(-?)(\d*)$/.exec(p);
      if (!m) {
        throw new Error('Invalid page range: "' + p + '"');
      }
      var start = parseInt(m[1], 10);
      var hasDash = m[2] === "-";
      var end;
      if (hasDash && m[3] === "") {
        end = pageCount;            // open-ended, e.g. "8-"
      } else if (hasDash) {
        end = parseInt(m[3], 10);
      } else {
        end = start;
      }
      if (hasDash && end < start) {
        throw new Error('Backwards range: "' + p + '"');
      }
      if (start < 1 || start > pageCount) {
        throw new Error("Page " + start + " does not exist (file has " + pageCount + " pages)");
      }
      if (end > pageCount) end = pageCount;
      for (var n = start; n <= end; n++) {
        if (!seen[n]) {
          seen[n] = true;
          out.push(n);
        }
      }
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  /* Inverse of parsePageRanges: sorted unique indexes -> compact spec "1-3, 7". */
  function compactRanges(indexes) {
    if (!indexes || !indexes.length) return "";
    var sorted = indexes.slice().sort(function (a, b) { return a - b; });
    var parts = [];
    var runStart = sorted[0];
    var prev = sorted[0];
    for (var i = 1; i <= sorted.length; i++) {
      var cur = sorted[i];
      if (cur !== prev + 1) {
        parts.push(runStart === prev ? String(runStart) : runStart + "-" + prev);
        runStart = cur;
      }
      prev = cur;
    }
    return parts.join(", ");
  }

  function formatBytes(n) {
    if (typeof n !== "number" || n < 0 || !isFinite(n)) return "?";
    if (n < 1024) return n + " B";
    var units = ["KB", "MB", "GB"];
    var u = 0;
    var v = n / 1024;
    while (v >= 1024 && u < units.length - 1) { v /= 1024; u++; }
    return (v >= 100 ? Math.round(v) : v >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100) + " " + units[u];
  }

  /* "report" + "merged" -> "report-merged.pdf" (keeps original stem). */
  function deriveName(fileName, suffix) {
    var base = String(fileName || "document").replace(/\.pdf$/i, "");
    base = base.replace(/[\\/:*?"<>|]/g, "_").slice(0, 120) || "document";
    return base + "-" + suffix + ".pdf";
  }

  return {
    parsePageRanges: parsePageRanges,
    compactRanges: compactRanges,
    formatBytes: formatBytes,
    deriveName: deriveName
  };
})();

/* Node/WSH export hooks (browser ignores this). */
if (typeof module !== "undefined" && module.exports) { module.exports = Pagefold; }
