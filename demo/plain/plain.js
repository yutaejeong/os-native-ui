// Open with `npm run build` and any static file server at the root of the repository.
import {
  button, checkbox, configure, createOverlays, html, iconButton, list, listItem, mount, progress, searchField, segmentedControl, select, slider, switchControl, textField, update,
} from "../../dist/dom.js";

const app = document.querySelector("#app");
const params = new URLSearchParams(location.search);
if (params.has("design")) configure(document.documentElement, { design: params.get("design"), scheme: params.get("scheme") ?? "system" });

// The app owns the state. Every change ends with draw().
const state = {
  design: document.documentElement.dataset.nuiDesign, query: "", sort: "new", wifi: true, volume: 40,
  notes: ["Buy milk", "Call <b>Sam</b>", "Water the plants"].map((text, i) => ({ id: i + 1, text, done: i === 2 })), next: 4,
};
const more = html`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`;

function draw() {
  const notes = state.notes.filter((n) => n.text.toLowerCase().includes(state.query.toLowerCase()));
  if (state.sort === "name") notes.sort((a, b) => a.text.localeCompare(b.text));
  update(app, html`
    <h1>Notes</h1>
    ${segmentedControl({ label: "Design", name: "design", value: state.design, options: ["ios", "macos", "android", "windows"].map((value) => ({ value, label: value })) })}
    ${searchField({ id: "query", label: "Search", value: state.query, placeholder: "Search", clearLabel: "Clear" })}
    <div class="row">
      ${button({ label: "Add", variant: "primary", attrs: { "data-do": "add" } })}
      ${button({ label: "Delete done", disabled: !state.notes.some((n) => n.done), attrs: { "data-do": "clean" } })}
      ${button({ label: "Upload", variant: "plain", attrs: { "data-do": "upload" } })}
    </div>
    ${select({ id: "sort", label: "Sort by", value: state.sort, options: [{ value: "new", label: "Newest" }, { value: "name", label: "Name" }] })}
    ${list({
      title: `${notes.length} notes`, variant: "secondary",
      items: notes.map((n) => listItem({
        label: n.text, description: n.done ? "Done" : undefined, button: true, attrs: { "data-key": n.id }, actionAttrs: { "data-do": "edit", "data-id": n.id },
        trailing: iconButton({ label: `More about ${n.text}`, icon: more, attrs: { "data-do": "more", "data-id": n.id } }),
      })),
    })}
    ${list({ title: "Settings", variant: "secondary", items: [
      listItem({ label: "Wi-Fi", htmlFor: "wifi", trailing: switchControl({ id: "wifi", checked: state.wifi, attrs: { "aria-label": "Wi-Fi" } }) }),
    ] })}
    ${slider({ id: "volume", label: "Volume", value: state.volume })}
    ${progress({ value: state.volume, attrs: { "aria-label": "Volume" } })}
  `);
}

const ui = createOverlays({ history: true, toastLabel: "Notifications", closeLabel: "Close" });
const find = (id) => state.notes.find((n) => n.id === Number(id));

function edit(note) {
  const sheet = ui.sheet({
    title: note ? "Edit note" : "New note",
    confirm: { label: "Save", closes: false },
    content: html`<div class="form">${textField({ id: "text", label: "Text", value: note?.text ?? "" })}${checkbox({ id: "done", label: "Done", checked: note?.done ?? false })}</div>`,
    onSubmit: () => {
      const text = sheet.element.querySelector("#text").value.trim();
      const done = sheet.element.querySelector("#done").checked;
      if (!text) return sheet.update({ content: html`<div class="form">${textField({ id: "text", label: "Text", error: "Write something first" })}${checkbox({ id: "done", label: "Done", checked: done })}</div>` });
      if (note) Object.assign(note, { text, done });
      else state.notes.unshift({ id: state.next++, text, done });
      draw();
      sheet.close();
    },
  });
}

const rows = () => [...app.querySelectorAll("[data-do=edit]")];
function remove(ids) {
  const before = state.notes;
  const at = rows().findIndex((el) => ids.includes(Number(el.dataset.id)));
  state.notes = before.filter((n) => !ids.includes(n.id));
  draw();
  // The button that was used is gone or disabled now, so the focus needs a new place.
  (rows()[at] ?? rows().at(-1) ?? app.querySelector("[data-do=add]")).focus();
  ui.toast({ title: `${ids.length} deleted`, action: { label: "Undo", onSelect: () => { state.notes = before; draw(); } } });
}

const actions = {
  add: () => edit(),
  edit: (el) => edit(find(el.dataset.id)),
  async clean() {
    const done = state.notes.filter((n) => n.done).map((n) => n.id);
    if (await ui.confirm({ title: "Delete finished notes?", content: `${done.length} will be deleted.`, confirm: { label: "Delete", tone: "danger" }, cancel: { label: "Cancel" } })) remove(done);
  },
  more(el) {
    const note = find(el.dataset.id);
    ui.menu({ anchor: el, items: [
      { label: "Done", checked: note.done, onSelect: () => { note.done = !note.done; draw(); } },
      { label: "Move", items: [{ label: "To top", onSelect: () => { state.notes = [note, ...state.notes.filter((n) => n !== note)]; draw(); } }] },
      "separator",
      { label: "Delete", tone: "danger", onSelect: () => remove([note.id]) },
    ] });
  },
  upload() {
    let value = 0;
    const id = ui.toast({ key: "upload", title: "Uploading", progress: 0 });
    const timer = setInterval(() => {
      value += 0.25;
      ui.updateToast(id, value < 1 ? { progress: value } : { title: "Uploaded", progress: undefined });
      if (value >= 1) clearInterval(timer);
    }, 300);
  },
};

// One listener each is enough: what is drawn later is covered too.
app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-do]");
  if (el) actions[el.dataset.do](el);
});
app.addEventListener("input", (e) => {
  if (e.target.id === "query") state.query = e.target.value;
  else if (e.target.id === "volume") state.volume = Number(e.target.value);
  else return;
  draw();
});
app.addEventListener("change", (e) => {
  if (e.target.id === "wifi") state.wifi = e.target.checked;
  else if (e.target.id === "sort") state.sort = e.target.value;
  else if (e.target.name === "design") configure(document.documentElement, { design: (state.design = e.target.value) });
  else return;
  draw();
});
ui.contextMenu(app, {
  label: "Note",
  items: (target) => {
    const row = target.closest("[data-key]");
    return row && [{ label: "Edit", onSelect: () => edit(find(row.dataset.key)) }, { label: "Delete", tone: "danger", onSelect: () => remove([Number(row.dataset.key)]) }];
  },
});

draw();
mount();
