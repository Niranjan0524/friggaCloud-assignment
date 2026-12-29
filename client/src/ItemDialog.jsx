import { useEffect, useRef, useState } from "react";
import { Archive, Pencil, X } from "lucide-react";
import { categories, maxQuantity, units } from "../../shared/inventory.js";
import { requestItems } from "./api.js";
import { Activity } from "./Inventory.jsx";

const titles = {
  add: "Add item",
  edit: "Edit item",
  adjust: "Adjust stock",
  archive: "Archive item",
  restore: "Restore item",
  details: "Item details",
};
const outcomes = {
  add: "Item added",
  edit: "Details saved",
  adjust: "Stock updated",
  archive: "Item archived",
  restore: "Item restored",
};

function ItemFields({ item }) {
  return (
    <>
      <label>
        Item name
        <input
          name="name"
          defaultValue={item?.name}
          required
          maxLength={70}
          placeholder="e.g. House Blend Espresso"
        />
      </label>
      <div className="pair">
        <label>
          SKU
          <input
            name="sku"
            defaultValue={item?.sku}
            required
            maxLength={20}
            placeholder="COF-001"
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={item?.category}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="pair">
        {!item && (
          <label>
            Opening stock
            <input
              type="number"
              name="quantity"
              required
              min="0"
              max={maxQuantity}
              defaultValue="0"
            />
          </label>
        )}
        <label>
          Unit
          <select name="unit" defaultValue={item?.unit} disabled={!!item}>
            {units.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <label>
          Reorder at
          <input
            type="number"
            name="minimum"
            required
            min="0"
            max={maxQuantity}
            defaultValue={item?.minimum ?? 0}
          />
        </label>
      </div>
      <p className="hint">
        An item appears on the reorder list when its balance reaches this number
        or falls below it.
      </p>
    </>
  );
}

function Adjustment({ item }) {
  const [type, setType] = useState("received");
  const [amount, setAmount] = useState("1");
  const balance =
    item.quantity + (type === "used" ? -Number(amount) : Number(amount));
  const invalid = balance < 0 || balance > maxQuantity;
  return (
    <>
      <div className="pair">
        <label>
          Movement
          <select
            name="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="received">Received</option>
            <option value="used">Used</option>
          </select>
        </label>
        <label>
          Amount ({item.unit})
          <input
            type="number"
            name="amount"
            min="1"
            max={maxQuantity}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
      </div>
      <label>
        Note (optional)
        <input
          name="note"
          maxLength={160}
          placeholder="e.g. Morning delivery"
        />
      </label>
      <p className={invalid ? "error" : "balance"}>
        {invalid
          ? "Balance must stay between 0 and " + maxQuantity + "."
          : "New balance: " + balance + " " + item.unit}
      </p>
    </>
  );
}

function save(mode, item, data) {
  const path = item ? "/" + item._id : "";
  if (mode === "archive" || mode === "restore") {
    return requestItems(path + "/archive", "PATCH", {
      archived: mode === "archive",
    });
  }
  if (mode === "adjust") {
    return requestItems(path + "/movements", "POST", {
      ...data,
      amount: Number(data.amount),
    });
  }
  const fields = { ...data, minimum: Number(data.minimum) };
  if (mode === "add") fields.quantity = Number(data.quantity);
  return requestItems(path, item ? "PUT" : "POST", fields);
}

export default function ItemDialog({ mode: initialMode, item, close, saved }) {
  const [mode, setMode] = useState(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef(null);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const updated = await save(mode, item, data);
      saved(updated, outcomes[mode]);
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="dialog-title">
        <h2 id="dialog-title">{titles[mode]}</h2>
        <button
          className="plain"
          aria-label="Close"
          disabled={busy}
          onClick={close}
        >
          <X size={21} />
        </button>
      </div>
      {item && (
        <p className="item-ref">
          <strong>{item.name}</strong> · {item.quantity} {item.unit}
        </p>
      )}
      {mode === "details" ? (
        <>
          <div className="actions">
            {item.archived ? (
              <button onClick={() => setMode("restore")}>Restore item</button>
            ) : (
              <>
                <button onClick={() => setMode("edit")}>
                  <Pencil size={15} />
                  Edit item
                </button>
                <button onClick={() => setMode("archive")}>
                  <Archive size={15} />
                  Archive
                </button>
              </>
            )}
          </div>
          <h3>Stock history</h3>
          <Activity items={[item]} />
        </>
      ) : (
        <form onSubmit={submit}>
          {(mode === "add" || mode === "edit") && <ItemFields item={item} />}
          {mode === "adjust" && <Adjustment item={item} />}
          {mode === "archive" && (
            <p>
              This hides the item from inventory and the reorder list. You can
              restore it with its history from Archive.
            </p>
          )}
          {mode === "restore" && (
            <p>
              Return this item to inventory with its current balance and
              history?
            </p>
          )}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="actions">
            <button type="button" disabled={busy} onClick={close}>
              Cancel
            </button>
            <button className="primary" disabled={busy}>
              {busy
                ? "Saving…"
                : mode === "edit" || mode === "adjust"
                  ? "Save changes"
                  : titles[mode]}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
