import { useState } from "react";
import {
  AppBar, Button, Card, Dialog, IconButton, List, ListItem, Menu, Navigation, Progress, RadioGroup, SearchField, SegmentedControl, Select, Sheet,
  Slider, Switch, TextField, Toaster, useToast,
} from "os-native-ui";
import { Basket, BasketFill, Book, BookFill, Gear, More, Pencil, Plus, Trash } from "../examples/icons.js";
import { AISLES, amount, newId, recipes, startItems, type Aisle, type Item, type Recipe } from "./data.js";
import "./demo.css";

type Tab = "list" | "recipes" | "settings";
type Filter = "all" | "todo" | "done";
type Draft = Pick<Item, "name" | "qty" | "aisle"> & { id?: number };
const BLANK: Draft = { name: "", qty: "", aisle: "Produce" };

const insert = (all: readonly Item[], at: number, item: Item) => [...all.slice(0, at), item, ...all.slice(at)];

/** 디자인을 묻는 코드가 한 줄도 없다. 네 플랫폼의 차이는 모두 라이브러리가 만든다 */
export default function App() {
  return (
    <Toaster label="Notifications" closeLabel="Close">
      <Groceries />
    </Toaster>
  );
}

function Groceries() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("list");
  const [items, setItems] = useState(startItems);
  const [byAisle, setByAisle] = useState(true);
  const [reminder, setReminder] = useState(true);
  const [people, setPeople] = useState(2);
  const [draft, setDraft] = useState<Draft>(BLANK);
  const [editing, setEditing] = useState(false);
  const left = items.filter((i) => !i.done).length;

  const edit = (next: Draft) => {
    setDraft(next);
    setEditing(true);
  };
  const save = () => {
    const { id, ...fields } = { ...draft, name: draft.name.trim() };
    setItems((all) => (id ? all.map((i) => (i.id === id ? { ...i, ...fields } : i)) : [...all, { ...fields, id: newId(), done: false }]));
    toast.show({ title: id ? `${fields.name} updated` : `${fields.name} added` });
  };
  const remove = (gone: Item) => {
    const at = items.indexOf(gone);
    setItems((all) => all.filter((i) => i.id !== gone.id));
    toast.show({ title: `${gone.name} deleted`, action: { label: "Undo", onSelect: () => setItems((all) => insert(all, at, gone)) } });
  };
  const cook = (recipe: Recipe) => {
    const missing = recipe.needs.filter((n) => !items.some((i) => i.name === n.name && !i.done));
    setItems((all) => [...all, ...missing.map((n) => ({ id: newId(), name: n.name, qty: amount(n.amount, people, n.unit), aisle: n.aisle, done: false }))]);
    toast.show({
      title: missing.length ? `${missing.length} added for ${recipe.name}` : "Everything is already on your list",
      action: { label: "View list", onSelect: () => setTab("list") },
    });
  };

  return (
    <Navigation
      label="Main"
      toggleLabel="Menu"
      skipLabel="Skip to content"
      value={tab}
      onValueChange={setTab}
      items={[
        { value: "list", label: "List", icon: <Basket />, selectedIcon: <BasketFill />, badge: left || undefined, badgeLabel: `${left} to buy` },
        { value: "recipes", label: "Recipes", icon: <Book />, selectedIcon: <BookFill /> },
        { value: "settings", label: "Settings", icon: <Gear /> },
      ]}
    >
      {tab === "list" && <Shopping items={items} setItems={setItems} byAisle={byAisle} edit={edit} remove={remove} />}
      {tab === "recipes" && <Recipes people={people} setPeople={setPeople} cook={cook} />}
      {tab === "settings" && (
        <Settings
          byAisle={byAisle} setByAisle={setByAisle} reminder={reminder} setReminder={setReminder}
          reset={() => {
            setItems(startItems());
            setPeople(2);
            toast.show({ title: "List restored" });
          }}
        />
      )}
      <Sheet
        open={editing}
        onOpenChange={setEditing}
        title={draft.id ? "Edit item" : "New item"}
        closeLabel="Cancel"
        confirm={{ label: draft.id ? "Save" : "Add", disabled: !draft.name.trim(), onSelect: save }}
        onSubmit={() => {}}
      >
        <div className="form">
          <TextField label="Item" value={draft.name} onValueChange={(name) => setDraft((d) => ({ ...d, name }))} autoComplete="off" />
          <TextField label="Amount" value={draft.qty} onValueChange={(qty) => setDraft((d) => ({ ...d, qty }))} autoComplete="off" />
          <Select label="Aisle" value={draft.aisle} options={AISLES.map((a) => ({ value: a, label: a }))} onValueChange={(aisle: Aisle) => setDraft((d) => ({ ...d, aisle }))} />
        </div>
      </Sheet>
    </Navigation>
  );
}

function Shopping({ items, setItems, byAisle, edit, remove }: {
  items: Item[]; setItems: React.Dispatch<React.SetStateAction<Item[]>>; byAisle: boolean; edit: (d: Draft) => void; remove: (i: Item) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [sorting, setSorting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const done = items.filter((i) => i.done).length;
  const shown = items.filter((i) => filter === "all" || i.done === (filter === "done"));

  const row = (i: Item) => (
    <ListItem
      key={i.id}
      label={i.name}
      value={i.qty}
      checked={i.done}
      onCheckedChange={(on) => setItems((all) => all.map((x) => (x.id === i.id ? { ...x, done: on } : x)))}
      swipe={{ end: { actions: [{ label: "Delete", icon: <Trash />, tone: "danger", onSelect: () => remove(i) }] } }}
      trailing={
        <Menu
          trigger={(p) => <IconButton {...p} label={`Actions for ${i.name}`}><More /></IconButton>}
          items={[{ label: "Edit", icon: <Pencil />, onSelect: () => edit(i) }, { label: "Delete", icon: <Trash />, tone: "danger", onSelect: () => remove(i) }]}
        />
      }
    />
  );

  return (
    <>
      <AppBar
        size="large"
        title="Groceries"
        trailing={
          <>
            <Button variant="plain" onClick={() => setSorting(!sorting)}>{sorting ? "Done" : "Reorder"}</Button>
            <IconButton label="Add item" onClick={() => edit(BLANK)}><Plus /></IconButton>
          </>
        }
      />
      <div className="page">
        {sorting ? (
          <List
            variant="secondary"
            description="Drag the handles to match the way you walk through the store."
            reorder={{
              onMove: (from, to) => setItems((all) => insert(all.filter((_, n) => n !== from), to, all[from]!)),
              labels: { handle: "Reorder", up: "Move up", down: "Move down", position: (n, count) => `${n} of ${count}` },
            }}
          >
            {items.map((i) => <ListItem key={i.id} label={i.name} value={i.qty} />)}
          </List>
        ) : (
          <>
            <div className="tally">
              <p>{done} of {items.length} in the cart</p>
              <Progress aria-label="In the cart" value={done} max={items.length || 1} />
            </div>
            <SegmentedControl
              label="Show"
              value={filter}
              onValueChange={setFilter}
              options={[{ value: "all", label: "All" }, { value: "todo", label: "To buy" }, { value: "done", label: "In cart" }]}
            />
            {!shown.length && (
              <div className="empty">
                <p>{filter === "done" ? "Nothing in the cart yet. Check off an item to put it here." : "Nothing left to buy."}</p>
                {filter !== "done" && <Button icon={<Plus />} onClick={() => edit(BLANK)}>Add item</Button>}
              </div>
            )}
            {byAisle
              ? AISLES.map((a) => {
                  const here = shown.filter((i) => i.aisle === a);
                  return here.length > 0 && <List key={a} variant="secondary" title={a}>{here.map(row)}</List>;
                })
              : shown.length > 0 && <List variant="secondary">{shown.map(row)}</List>}
            {done > 0 && <div><Button tone="danger" onClick={() => setClearing(true)}>Empty the cart</Button></div>}
          </>
        )}
      </div>
      <Dialog
        alert
        open={clearing}
        onOpenChange={setClearing}
        title="Empty the cart?"
        actions={[
          { role: "confirm", label: "Empty", tone: "danger", onSelect: () => setItems((all) => all.filter((i) => !i.done)) },
          { role: "cancel", label: "Cancel" },
        ]}
      >
        This removes {done} checked {done === 1 ? "item" : "items"} from your list.
      </Dialog>
    </>
  );
}

const Dish = ({ colors: [table, dish, top] }: Pick<Recipe, "colors">) => (
  <svg className="dish" viewBox="0 0 320 130" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="320" height="130" fill={table} />
    <circle cx="160" cy="70" r="54" fill="#0002" />
    <circle cx="160" cy="65" r="54" fill={dish} />
    <circle cx="160" cy="65" r="39" fill={top} />
    <circle cx="148" cy="56" r="7" fill="#fff8" /><circle cx="173" cy="72" r="5" fill="#fff6" /><circle cx="158" cy="80" r="3.5" fill="#fff6" />
    <path d="M238 28v74M232 28v18a6 6 0 0 0 12 0V28" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

function Recipes({ people, setPeople, cook }: { people: number; setPeople: (n: number) => void; cook: (r: Recipe) => void }) {
  const [query, setQuery] = useState("");
  const [recipe, setRecipe] = useState(recipes[0]!);
  const [open, setOpen] = useState(false);
  const found = recipes.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <AppBar size="large" title="Recipes" />
      <div className="page">
        <SearchField label="Search recipes" placeholder="Search recipes" clearLabel="Clear" cancelLabel="Cancel" value={query} onValueChange={setQuery} />
        {found.length ? (
          <div className="recipes">
            {found.map((r) => (
              <Card
                key={r.name}
                variant="raised"
                media={<Dish colors={r.colors} />}
                actions={<>
                  <Button size="small" onClick={() => cook(r)}>Add to list</Button>
                  <Button size="small" variant="plain" onClick={() => { setRecipe(r); setOpen(true); }}>Ingredients</Button>
                </>}
              >
                <strong>{r.name}</strong>
                <div className="minor">{r.minutes} min, {r.needs.length} ingredients</div>
              </Card>
            ))}
          </div>
        ) : <div className="empty"><p>No recipe matches “{query}”.</p></div>}
      </div>
      <Sheet open={open} onOpenChange={setOpen} title={recipe.name} closeLabel="Close" confirm={{ label: "Add to list", onSelect: () => cook(recipe) }}>
        <div className="form">
          <Slider label={people === 1 ? "For 1 person" : `For ${people} people`} min={1} max={8} value={people} onValueChange={setPeople} formatValue={(n) => `${n} people`} />
          <List variant="secondary">
            {recipe.needs.map((n) => <ListItem key={n.name} label={n.name} value={amount(n.amount, people, n.unit)} />)}
          </List>
        </div>
      </Sheet>
    </>
  );
}

function Settings({ byAisle, setByAisle, reminder, setReminder, reset }: {
  byAisle: boolean; setByAisle: (v: boolean) => void; reminder: boolean; setReminder: (v: boolean) => void; reset: () => void;
}) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <AppBar size="large" title="Settings" />
      <div className="page">
        <List variant="secondary" title="List">
          <ListItem label="Group by aisle" description="Turn off to use your own order" htmlFor="aisle" trailing={<Switch id="aisle" aria-label="Group by aisle" checked={byAisle} onCheckedChange={setByAisle} />} />
          <ListItem label="Weekly reminder" htmlFor="reminder" trailing={<Switch id="reminder" aria-label="Weekly reminder" checked={reminder} onCheckedChange={setReminder} />} />
        </List>
        {reminder && (
          <RadioGroup
            label="Remind me on"
            defaultValue="sat"
            options={[{ value: "fri", label: "Friday evening" }, { value: "sat", label: "Saturday morning" }, { value: "sun", label: "Sunday morning" }]}
          />
        )}
        <List variant="secondary" description="Brings back the sample list this demo started with.">
          <ListItem label="Start over" tone="danger" onClick={() => setAsking(true)} />
        </List>
      </div>
      <Dialog
        alert
        open={asking}
        onOpenChange={setAsking}
        title="Start over?"
        actions={[{ role: "confirm", label: "Start over", tone: "danger", onSelect: reset }, { role: "cancel", label: "Cancel" }]}
      >
        Your changes to the list will be lost.
      </Dialog>
    </>
  );
}
