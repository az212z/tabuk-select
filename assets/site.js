"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const { id, name, wa } = document.body.dataset;
const cards = $$("article"),
  pictures = cards.map((el) => ({
    image: el.querySelector("img").getAttribute("src"),
    title: el.querySelector(".label").textContent,
    source: el.querySelector("a.origin").href,
    description: el.querySelector("p").textContent,
  }));
const menu = $("#hamburger"),
  nav = $("#nav");
function collapse(show = false) {
  nav.classList.toggle("is-open", show);
  menu.setAttribute("aria-expanded", String(show));
}
menu.onclick = () => collapse(!nav.classList.contains("is-open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) collapse();
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) collapse();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("is-open")) {
    collapse();
    menu.focus();
  }
});
$$("dialog").forEach((d) => {
  d.querySelector(".x").onclick = () => d.close();
  d.addEventListener("click", (e) => {
    if (e.target !== d) return;
    const { top, left, bottom, right } = d.getBoundingClientRect();
    if (
      e.clientY < top ||
      e.clientY > bottom ||
      e.clientX < left ||
      e.clientX > right
    )
      d.close();
  });
});
const viewer = $("#viewer"),
  toggle = $(".fav-filter"),
  key = "tabuk-select:" + id;
let position = 0,
  heroIndex = 0,
  chosen = null,
  filtered = false;
const saved = new Set();
try {
  const a = JSON.parse(localStorage.getItem(key) || "[]");
  if (Array.isArray(a))
    a.filter((i) => Number.isInteger(i) && pictures[i]).forEach((i) =>
      saved.add(i),
    );
} catch {}
function update() {
  toggle.setAttribute("aria-pressed", String(filtered));
  toggle.querySelector("b").textContent = saved.size;
  toggle.querySelector("span").textContent = filtered ? "عرض الكل" : "المفضلة";
  cards.forEach((card, i) => {
    card.hidden = filtered && !saved.has(i);
    const btn = card.querySelector(".save");
    btn.setAttribute("aria-pressed", saved.has(i));
    btn.setAttribute(
      "aria-label",
      (saved.has(i) ? "إلغاء حفظ " : "حفظ ") + pictures[i].title,
    );
  });
  $("#empty").hidden = !filtered || saved.size > 0;
  $("#like").setAttribute("aria-pressed", saved.has(position));
}
function save(i) {
  if (saved.has(i)) saved.delete(i);
  else saved.add(i);
  try {
    localStorage.setItem(key, JSON.stringify([...saved]));
  } catch {}
  update();
}
function show(index) {
  position = (index + pictures.length) % pictures.length;
  const p = pictures[position],
    img = $(".viewer-art img");
  img.src = p.image;
  img.alt = p.description;
  $("#piece").textContent = p.title;
  $(".viewer-body p").textContent = p.description;
  $(".viewer-body a").href = p.source;
  update();
  if (!viewer.open) viewer.showModal();
}
$$("[data-show]").forEach(
  (btn) => (btn.onclick = () => show(+btn.dataset.show)),
);
$$("[data-move]").forEach(
  (btn) => (btn.onclick = () => show(position + Number(btn.dataset.move))),
);
viewer.onkeydown = (e) => {
  if (e.key === "ArrowLeft") show(position + 1);
  if (e.key === "ArrowRight") show(position - 1);
};
let touchX = 0;
$(".viewer-art").addEventListener(
  "touchstart",
  (e) => {
    touchX = e.touches[0].clientX;
  },
  { passive: true },
);
$(".viewer-art").addEventListener(
  "touchend",
  (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 55) show(position + Math.sign(dx));
  },
  { passive: true },
);
$$("[data-shift]").forEach(
  (btn) =>
    (btn.onclick = () => {
      heroIndex =
        (heroIndex + Number(btn.dataset.shift) + pictures.length) %
        pictures.length;
      $$(".shot").forEach((el, i) => {
        const n = (heroIndex + i) % pictures.length;
        el.dataset.show = n;
        el.querySelector("img").src = pictures[n].image;
        el.setAttribute("aria-label", "تكبير صورة " + pictures[n].title);
      });
      $(".index b").textContent = String(heroIndex + 1).padStart(2, "0");
    }),
);
$$("[data-save]").forEach(
  (btn) => (btn.onclick = () => save(Number(btn.dataset.save))),
);
$("#like").onclick = () => save(position);
toggle.onclick = () => {
  filtered = !filtered;
  update();
};
$("#all").onclick = () => {
  filtered = false;
  update();
  toggle.focus();
};
update();
function choice(i) {
  chosen = i;
  $(".selected").hidden = i === null;
  if (chosen !== null) {
    $(".selected img").src = pictures[i].image;
    $(".selected strong").textContent = pictures[i].title;
  }
}
$("#pick").onclick = () => {
  choice(position);
  viewer.close();
  location.hash = "brief";
  $("#brief").scrollIntoView({ block: "start" });
  $("#remove").focus({ preventScroll: true });
};
$("#remove").onclick = () => choice(null);
const draft = $("#message");
$("#request").onsubmit = (e) => {
  e.preventDefault();
  const lines = ["السلام عليكم " + name + "، عندي استفسار."];
  if (chosen !== null) {
    const p = pictures[chosen];
    lines.push("اخترت من الصور «" + p.title + "»", p.source);
  }
  const data = new FormData(e.target);
  for (const [k, v] of data) {
    if (!v.trim()) continue;
    lines.push((k === "topic" ? "الطلب" : k) + " ـ " + v.trim());
  }
  if (lines.length === 1) lines.push("ممكن أعرف الخيارات المتوفرة والأسعار؟");
  else lines.push("هل ممكن أعرف التوفر والتكلفة؟");
  draft.value = lines.join("\n");
  $("#whatsapp").disabled = false;
  $("#review .status").textContent = "";
  $("#review").showModal();
};
draft.oninput = () => {
  $("#whatsapp").disabled = !draft.value.trim();
  $("#review .status").textContent = "";
};
$("#whatsapp").onclick = () =>
  window.open(
    wa + "?text=" + encodeURIComponent(draft.value.trim()),
    "_blank",
    "noopener,noreferrer",
  );
$$("[data-share]").forEach(
  (btn) =>
    (btn.onclick = () => {
      $("#share .status").textContent = "";
      $("#share").showModal();
    }),
);
$$("[data-copy]").forEach(
  (btn) =>
    (btn.onclick = async () => {
      const input = document.getElementById(btn.dataset.copy),
        status = btn.closest("dialog").querySelector(".status");
      try {
        await navigator.clipboard.writeText(input.value);
        status.textContent = "تم النسخ.";
      } catch {
        input.select();
        status.textContent = "النص محدّد الآن. اختر نسخ من جهازك.";
      }
    }),
);
