/* Standard SAP transaction codes for MM, WM, SD, FI and basic support work, with search helpers.
   Only standard SAP codes are listed; no company-specific (Z) transactions. */
(function (root) {
  "use strict";

  var MODULES = ["MM", "WM", "SD", "FI", "Support"];

  // [code, module, what it does, extra search words, note]
  var RAW = [
    ["MM01", "MM", "Create material master", "material master new"],
    ["MM02", "MM", "Change material master", "material master edit"],
    ["MM03", "MM", "Display material master", "material master view"],
    ["MMBE", "MM", "Stock overview for one material", "stock quantity plant storage location"],
    ["MB52", "MM", "List warehouse stocks on hand", "stock report plant"],
    ["MB51", "MM", "Material document list", "goods movement history audit"],
    ["MB03", "MM", "Display material document", "goods movement view"],
    ["MIGO", "MM", "Goods movement: receipt, issue, transfer, reversal", "goods receipt issue transfer posting gr gi"],
    ["MB1A", "MM", "Goods issue (older transaction)", "goods issue", "Replaced by MIGO in S/4HANA."],
    ["ME51N", "MM", "Create purchase requisition", "pr request buy"],
    ["ME53N", "MM", "Display purchase requisition", "pr view"],
    ["ME21N", "MM", "Create purchase order", "po buy vendor supplier"],
    ["ME22N", "MM", "Change purchase order", "po edit"],
    ["ME23N", "MM", "Display purchase order", "po view"],
    ["ME2M", "MM", "Purchase orders by material", "po list report"],
    ["ME2L", "MM", "Purchase orders by vendor", "po list supplier report"],
    ["ME11", "MM", "Create purchasing info record", "price vendor material"],
    ["ME01", "MM", "Maintain source list", "approved vendor supplier"],
    ["MIRO", "MM", "Enter incoming invoice (logistics invoice verification)", "invoice vendor three way match"],
    ["MD04", "MM", "Stock/requirements list", "mrp planning shortage"],
    ["MI01", "MM", "Create physical inventory document", "stock take count cycle"],
    ["MI04", "MM", "Enter physical inventory count", "stock take count"],
    ["MI07", "MM", "Post inventory differences", "stock take count variance difference"],
    ["MI20", "MM", "List of inventory differences", "stock take count variance"],
    ["LS01N", "WM", "Create storage bin", "bin location"],
    ["LS03N", "WM", "Display storage bin", "bin location"],
    ["LS24", "WM", "Bin stock for one material", "where is stock bin quant"],
    ["LX02", "WM", "Stock list for a warehouse", "quant bin report"],
    ["LX03", "WM", "Bin status report", "empty bins occupied"],
    ["LB10", "WM", "Transfer requirements for a storage type", "tr open"],
    ["LT01", "WM", "Create transfer order", "to move bin"],
    ["LT03", "WM", "Create transfer order for a delivery", "to picking outbound"],
    ["LT10", "WM", "Stock transfer between bins from a list", "move bin to bin"],
    ["LT12", "WM", "Confirm transfer order", "to confirm"],
    ["LT21", "WM", "Display transfer order", "to view"],
    ["LT22", "WM", "Transfer orders for a storage type", "to list open"],
    ["LT24", "WM", "Transfer orders for a material", "to list"],
    ["LI01N", "WM", "Create system inventory record", "stock take count bin"],
    ["LI11N", "WM", "Enter inventory count in WM", "stock take count bin"],
    ["LI20", "WM", "Clear inventory differences in WM", "stock take variance interim"],
    ["VA01", "SD", "Create sales order", "so customer order"],
    ["VA02", "SD", "Change sales order", "so edit"],
    ["VA03", "SD", "Display sales order", "so view"],
    ["VA05", "SD", "List of sales orders", "so report"],
    ["VL01N", "SD", "Create outbound delivery", "delivery shipping dispatch"],
    ["VL02N", "SD", "Change outbound delivery, post goods issue", "delivery pgi goods issue"],
    ["VL03N", "SD", "Display outbound delivery", "delivery view"],
    ["VF01", "SD", "Create billing document", "invoice customer billing"],
    ["VF03", "SD", "Display billing document", "invoice view"],
    ["BP", "Support", "Maintain business partner (customer or vendor)", "customer vendor supplier master", "Replaces XK01, XD01 and similar in S/4HANA."],
    ["FB50", "FI", "Enter G/L account document", "journal entry gl posting"],
    ["FB60", "FI", "Enter vendor invoice (finance)", "invoice supplier ap"],
    ["FB70", "FI", "Enter customer invoice (finance)", "invoice ar"],
    ["F-53", "FI", "Post outgoing payment to vendor", "pay supplier ap"],
    ["FBL1N", "FI", "Vendor line items", "ap open items supplier"],
    ["FBL3N", "FI", "G/L account line items", "gl report"],
    ["FBL5N", "FI", "Customer line items", "ar open items"],
    ["FB03", "FI", "Display accounting document", "journal view"],
    ["SU53", "Support", "Show the last failed authorisation check", "authorization access denied not authorised role"],
    ["SU01", "Support", "User maintenance", "user lock unlock password role"],
    ["SM37", "Support", "Background job overview", "batch job failed schedule"],
    ["SM35", "Support", "Batch input sessions", "bdc upload session"],
    ["ST22", "Support", "ABAP runtime errors (short dumps)", "dump crash error"],
    ["SM12", "Support", "Display and delete lock entries", "locked by user enqueue"],
    ["SE16N", "Support", "Display table contents", "table data browser"],
    ["SPRO", "Support", "Customizing (IMG)", "configuration settings"],
    ["SQ01", "Support", "SAP Query", "report query"]
  ];

  var TCODES = RAW.map(function (r) {
    return { code: r[0], module: r[1], text: r[2], words: r[3] || "", note: r[4] || "" };
  });

  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9/ -]/g, " ").replace(/\s+/g, " ").trim(); }

  /** Score how well one entry matches a query. 0 means no match. */
  function score(t, query) {
    var q = norm(query);
    if (!q) return 1;
    var code = t.code.toLowerCase();
    if (code === q) return 100;
    if (code.indexOf(q) === 0) return 80;
    var hay = norm(t.text + " " + t.words + " " + t.note);
    var terms = q.split(" ");
    var hits = 0;
    for (var i = 0; i < terms.length; i++) {
      var w = terms[i];
      if (code.indexOf(w) >= 0) hits += 2;
      else if (new RegExp("(^| )" + w.replace(/[-/]/g, "\\$&")).test(hay)) hits += 1;
      else return 0; // every word must match somewhere
    }
    return 10 + hits;
  }

  /** Search entries, optionally limited to one module. Best match first, then by code. */
  function search(query, module) {
    return TCODES
      .filter(function (t) { return !module || module === "All" || t.module === module; })
      .map(function (t) { return { t: t, s: score(t, query) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s || a.t.code.localeCompare(b.t.code); })
      .map(function (x) { return x.t; });
  }

  /** A quiz question: the description of one code plus four choices from the same module. */
  function quiz(rand) {
    rand = rand || Math.random;
    var answer = TCODES[Math.floor(rand() * TCODES.length)];
    var pool = TCODES.filter(function (t) { return t.module === answer.module && t.code !== answer.code; });
    var choices = [answer];
    while (choices.length < 4 && pool.length) choices.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
    for (var i = choices.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var tmp = choices[i]; choices[i] = choices[j]; choices[j] = tmp; }
    return { answer: answer, choices: choices };
  }

  var api = { MODULES: MODULES, TCODES: TCODES, search: search, score: score, quiz: quiz };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.TC = api;
})(typeof window !== "undefined" ? window : this);
