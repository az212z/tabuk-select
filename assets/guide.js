const tabs = document.querySelectorAll("[data-group]"),
  search = document.querySelector("input"),
  entries = document.querySelectorAll("article");
let category = "";
function normalize(v) {
  return v
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/[ة]/g, "ه")
    .replace(/[ڤ]/g, "ف")
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[^\u0621-\u064A0-9a-z]/g, "");
}
function filter() {
  let found = 0;
  const text = normalize(search.value);
  for (const entry of entries) {
    entry.hidden =
      !!(category && category !== entry.dataset.cat) ||
      !normalize(entry.dataset.text).includes(text);
    if (!entry.hidden) found++;
  }
  document.querySelector("#empty").hidden = found > 0;
  document.querySelector("#count").textContent =
    found === 1
      ? "موقع واحد"
      : found === 2
        ? "موقعان"
        : found.toLocaleString("ar-SA-u-nu-arab") + " مواقع";
}
for (const btn of tabs)
  btn.onclick = () => {
    category = btn.dataset.group;
    for (const tab of tabs) tab.setAttribute("aria-pressed", tab === btn);
    filter();
  };
search.oninput = filter;
document.querySelector("#empty button").onclick = () => {
  search.value = "";
  tabs[0].click();
  tabs[0].focus();
};
document.querySelector(".filters").hidden = false;
filter();
