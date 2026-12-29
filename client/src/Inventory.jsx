import { useState } from "react";
import {
  ArrowDownUp,
  ChevronDown,
  Ellipsis,
  Search,
  SlidersHorizontal,
  Tags,
} from "lucide-react";
import { categories, stockStatus } from "../../shared/inventory.js";
import { ItemArt, SummaryArt } from "./Illustrations.jsx";

const statuses = ["Total items", "In stock", "Low stock", "Out of stock"];
const colors = ["purple", "green", "yellow", "red"];

function Summary({ items, status, select }) {
  return (
    <div className="summary">
      {statuses.map((label, index) => (
        <button
          key={label}
          className={colors[index]}
          aria-pressed={label === status}
          onClick={() => select(status === label ? statuses[0] : label)}
        >
          <span>
            {label}
            <strong>
              {index === 0
                ? items.length
                : items.filter((item) => stockStatus(item) === label).length}
            </strong>
          </span>
          <SummaryArt index={index} />
        </button>
      ))}
    </div>
  );
}

function Dropdown({ label, icon: Icon, value, options, change }) {
  return (
    <label className="dropdown">
      <Icon size={16} />
      <select
        aria-label={label}
        value={value}
        onChange={(event) => change(event.target.value)}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <ChevronDown size={15} />
    </label>
  );
}

function Product({ item }) {
  return (
    <span className="product">
      <ItemArt category={item.category} />
      <span>
        {item.name}
        <small>{item.sku}</small>
      </span>
    </span>
  );
}

function StockRow({ item, open, reorder }) {
  const status = stockStatus(item);
  return (
    <tr>
      <td>
        <button
          className="plain"
          onClick={() => open({ item, mode: "details" })}
        >
          <Product item={item} />
        </button>
      </td>
      <td className="category">{item.category}</td>
      <td>
        <span className="mobile-label">On hand</span>
        <b>{item.quantity}</b> {item.unit}
      </td>
      <td>
        <span className="mobile-label">Reorder at</span>
        {item.minimum} {item.unit}
      </td>
      <td className="status">
        <span className={"badge " + colors[statuses.indexOf(status)]}>
          {status}
        </span>
      </td>
      <td>
        <div className="actions">
          {item.archived ? (
            <button onClick={() => open({ item, mode: "restore" })}>
              Restore
            </button>
          ) : (
            <button onClick={() => open({ item, mode: "adjust" })}>
              <SlidersHorizontal size={15} />
              {reorder ? "Receive" : "Adjust"}
            </button>
          )}
          <button
            className="plain more"
            aria-label={"Details for " + item.name}
            onClick={() => open({ item, mode: "details" })}
          >
            <Ellipsis size={19} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function StockTable({ items, open, reorder }) {
  return (
    <table>
      <thead>
        <tr>
          {[
            "Item",
            "Category",
            "On hand",
            "Reorder at",
            "Status",
            "Actions",
          ].map((title) => (
            <th key={title}>{title}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <StockRow key={item._id} item={item} open={open} reorder={reorder} />
        ))}
      </tbody>
    </table>
  );
}

const dateFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function Activity({ items }) {
  const movements = items
    .flatMap((item) =>
      item.history.map((entry, index) => ({ ...entry, item, index })),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.index - a.index);
  return (
    <ul className="activity">
      {movements.map(({ item, type, amount, note, date, index }) => (
        <li key={item._id + ":" + index}>
          <Product item={item} />
          <span>
            <b className={type}>
              {type === "used" ? "−" : "+"}
              {amount} {item.unit}
            </b>
            <small>
              {
                {
                  opening: "Opening balance",
                  received: "Received",
                  used: "Used",
                }[type]
              }
            </small>
          </span>
          <span>{note}</span>
          <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
        </li>
      ))}
    </ul>
  );
}

export default function Inventory({ page, items, open }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState(statuses[0]);
  const [sort, setSort] = useState("Newest first");
  const active = items.filter((item) => !item.archived);
  const visible = items
    .filter((item) => {
      if (page === "archive") return item.archived;
      if (page === "activity") return true;
      if (item.archived) return false;
      if (page === "reorder") return stockStatus(item) !== "In stock";
      return status === statuses[0] || status === stockStatus(item);
    })
    .filter((item) => {
      const matches = (item.name + " " + item.sku)
        .toLowerCase()
        .includes(query.trim().toLowerCase());
      return (
        matches && (category === "All categories" || item.category === category)
      );
    });
  if (sort === "Name A–Z") visible.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Lowest stock") visible.sort((a, b) => a.quantity - b.quantity);
  if (sort === "Recently updated")
    visible.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const filtered =
    query || status !== statuses[0] || category !== "All categories";
  function reset() {
    setQuery("");
    setCategory("All categories");
    setStatus(statuses[0]);
  }

  return (
    <>
      {page === "inventory" && (
        <Summary items={active} status={status} select={setStatus} />
      )}
      <section className="panel" aria-label="Stock records">
        <div className="toolbar">
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search items"
              placeholder="Search by name or SKU…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <Dropdown
            label="Category filter"
            icon={Tags}
            options={["All categories", ...categories]}
            value={category}
            change={setCategory}
          />
          {page !== "activity" && (
            <Dropdown
              label="Sort items"
              icon={ArrowDownUp}
              options={[
                "Newest first",
                "Name A–Z",
                "Lowest stock",
                "Recently updated",
              ]}
              value={sort}
              change={setSort}
            />
          )}
        </div>
        {!visible.length ? (
          <div className="empty">
            {filtered ? (
              <>
                No matching items.{" "}
                <button onClick={reset}>Clear filters</button>
              </>
            ) : (
              {
                archive: "No archived items.",
                activity: "No movements yet.",
                inventory: "Add your first item to start tracking stock.",
                reorder: "Nothing needs reordering.",
              }[page]
            )}
          </div>
        ) : page === "activity" ? (
          <Activity items={visible} />
        ) : (
          <StockTable
            items={visible}
            open={open}
            reorder={page === "reorder"}
          />
        )}
      </section>
    </>
  );
}
