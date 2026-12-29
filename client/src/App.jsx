import { useEffect, useState } from "react";
import {
  Archive,
  Boxes,
  History,
  Plus,
  ShoppingBasket,
  Store,
  RefreshCw,
} from "lucide-react";
import { stockStatus } from "../../shared/inventory.js";
import { requestItems } from "./api.js";
import Inventory from "./Inventory.jsx";
import ItemDialog from "./ItemDialog.jsx";

const pages = [
  {
    id: "inventory",
    title: "Inventory",
    icon: Boxes,
    description: "Track stock levels and manage your café supplies.",
  },
  {
    id: "reorder",
    title: "Reorder list",
    icon: ShoppingBasket,
    description:
      "Items at or below their reorder point. Log a delivery when it arrives.",
  },
  {
    id: "activity",
    title: "Activity",
    icon: History,
    description:
      "The latest 50 stock movements per item, including archived items.",
  },
  {
    id: "archive",
    title: "Archive",
    icon: Archive,
    description: "Restore an item to return it to your active inventory.",
  },
];

function currentPage() {
  return pages.find((page) => page.id === location.hash.slice(1)) ?? pages[0];
}

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      setItems(await requestItems());
    } catch {
      setError(
        "Could not load inventory. Check the server and database connection.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    function navigate() {
      setPage(currentPage());
      setDialog(null);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function saved(updated, message) {
    setItems((previous) =>
      previous.some((item) => item._id === updated._id)
        ? previous.map((item) => (item._id === updated._id ? updated : item))
        : [updated, ...previous],
    );
    setDialog(null);
    setNotice(message);
  }

  const reorderCount = items.filter(
    (item) => !item.archived && stockStatus(item) !== "In stock",
  ).length;

  return (
    <>
      <header>
        <div className="wrap topbar">
          <a href="#inventory" className="brand">
            <img src="/mark.svg" alt="" />
            Stockwell
          </a>
          <nav aria-label="Main">
            {pages.map(({ id, title, icon: Icon }) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={page.id === id ? "page" : undefined}
              >
                <Icon size={17} />
                {title}
                {id === "reorder" && reorderCount > 0 && (
                  <span className="count">{reorderCount}</span>
                )}
              </a>
            ))}
          </nav>
          <span className="location">
            <Store size={17} />
            Juniper Café
          </span>
        </div>
      </header>
      <main className="wrap">
        <div className="heading">
          <div>
            <h1>{page.title}</h1>
            <p>{page.description}</p>
          </div>
          <div className="actions">
            <button
              onClick={load}
              aria-label="Refresh inventory"
              title="Refresh inventory"
              disabled={loading}
            >
              <RefreshCw size={17} />
            </button>
            {page.id === "inventory" && (
              <button
                className="primary"
                disabled={loading || !!error}
                onClick={() => setDialog({ mode: "add" })}
              >
                <Plus size={19} />
                Add item
              </button>
            )}
          </div>
        </div>
        {error ? (
          <p className="empty" role="alert">
            {error} <button onClick={load}>Try again</button>
          </p>
        ) : loading ? (
          <p className="empty" role="status">
            Loading inventory…
          </p>
        ) : (
          <Inventory
            key={page.id}
            page={page.id}
            items={items}
            open={setDialog}
          />
        )}
      </main>
      {dialog && (
        <ItemDialog {...dialog} close={() => setDialog(null)} saved={saved} />
      )}
      {notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
    </>
  );
}
