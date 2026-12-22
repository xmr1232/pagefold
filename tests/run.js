/* Pagefold automated tests. Zero dependencies – runs on Windows Script Host:
 *   cscript //nologo tests\run.js
 * (JScript is ES3-only, which is why app.js stays ES5-compatible.) */
var fso = new ActiveXObject("Scripting.FileSystemObject");
var scriptDir = fso.GetParentFolderName(WScript.ScriptFullName);
var appPath = fso.BuildPath(fso.GetParentFolderName(scriptDir), "app.js");
var code = fso.OpenTextFile(appPath, 1, false).ReadAll();
if (typeof WSH !== "undefined" && WSH !== this) { /* noop */ }
/* Strip the Node export hook so WSH eval does not choke on `module`. */
code = code.replace(/if \(typeof module[^\0]*$/, "");
eval(code);

var P = Pagefold;
var pass = 0, fail = 0;

function ok(cond, name) {
  if (cond) { pass++; WScript.Echo("  PASS  " + name); }
  else { fail++; WScript.Echo("  FAIL  " + name); }
}
function throws(fn, name) {
  try { fn(); fail++; WScript.Echo("  FAIL  " + name + " (no error thrown)"); }
  catch (e) { pass++; WScript.Echo("  PASS  " + name + " (" + e.message + ")"); }
}
function eq(a, b, name) { ok(String(a) === String(b), name + " [" + a + " == " + b + "]"); }

/* --- parsePageRanges --- */
eq(P.parsePageRanges("2", 10).join(","), "2", "single page");
eq(P.parsePageRanges("1-3", 10).join(","), "1,2,3", "simple range");
eq(P.parsePageRanges("1-3, 5, 7-8", 10).join(","), "1,2,3,5,7,8", "mixed ranges");
try { P.parsePageRanges("3-1", 10); fail++; WScript.Echo("  FAIL  backwards range accepted"); }
catch (e) { pass++; WScript.Echo("  PASS  backwards range throws (" + e.message + ")"); }
eq(P.parsePageRanges("8-", 10).join(","), "8,9,10", "open-ended range");
eq(P.parsePageRanges("9-", 10).join(","), "9,10", "open-ended clamped");
eq(P.parsePageRanges("1,1,2,2", 10).join(","), "1,2", "duplicates removed");
eq(P.parsePageRanges("1-3,2", 10).join(","), "1,2,3", "overlapping ranges merge");
eq(P.parsePageRanges("  2 , 4 ", 10).join(","), "2,4", "whitespace tolerated");
eq(P.parsePageRanges("1-99", 5).join(","), "1,2,3,4,5", "end clamped to page count");
throws(function () { P.parsePageRanges("", 10); }, "empty spec throws");
throws(function () { P.parsePageRanges("abc", 10); }, "non-numeric throws");
throws(function () { P.parsePageRanges("0", 10); }, "page zero throws");
throws(function () { P.parsePageRanges("11", 10); }, "page beyond count throws");
throws(function () { P.parsePageRanges("1-3", 0); }, "zero-page file throws");
throws(function () { P.parsePageRanges("1--3", 10); }, "double dash throws");

/* --- compactRanges --- */
eq(P.compactRanges([1, 2, 3, 5, 7, 8]), "1-3, 5, 7-8", "compact mixed");
eq(P.compactRanges([4]), "4", "compact single");
eq(P.compactRanges([3, 1, 2]), "1-3", "compact unsorted input");
eq(P.compactRanges([]), "", "compact empty");

/* --- formatBytes --- */
eq(P.formatBytes(0), "0 B", "zero bytes");
eq(P.formatBytes(512), "512 B", "under 1KB");
eq(P.formatBytes(2048), "2 KB", "kilobytes");
eq(P.formatBytes(5 * 1024 * 1024), "5 MB", "megabytes");
eq(P.formatBytes(1536), "1.5 KB", "fractional KB");
eq(P.formatBytes(NaN), "?", "NaN handled");

/* --- deriveName --- */
eq(P.deriveName("report.pdf", "merged"), "report-merged.pdf", "name keeps stem");
eq(P.deriveName("REPORT.PDF", "split"), "REPORT-split.pdf", "case-insensitive ext");
eq(P.deriveName("weird:name?.pdf", "x"), "weird_name_-x.pdf", "unsafe chars replaced");
eq(P.deriveName("", "merged"), "document-merged.pdf", "empty name fallback");

WScript.Echo("--------------------------------------------------");
WScript.Echo(pass + " passed, " + fail + " failed");
WScript.Quit(fail > 0 ? 1 : 0);
