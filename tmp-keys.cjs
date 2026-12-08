const fs = require("fs");
const keys = ["no_payroll_history", "no_payroll_history_hint", "pf_employee", "attendance_deduction", "overtime", "bonus", "arrears"];
for (const lang of ["en", "ar"]) {
  const sp = `src/global/i18n/locales/${lang}/employees.json`;
  const sj = JSON.parse(fs.readFileSync(sp, "utf8"));
  const aj = JSON.parse(fs.readFileSync(`../admin/src/global/i18n/locales/${lang}/employees.json`, "utf8"));
  const added = [];
  for (const k of keys) {
    if (k in sj) continue;
    if (aj[k] === undefined) { console.log("NO VALUE", lang, k); continue; }
    sj[k] = aj[k];
    added.push(k);
  }
  fs.writeFileSync(sp, JSON.stringify(sj, null, 2) + "\n");
  console.log(lang, added.join(","));
}
