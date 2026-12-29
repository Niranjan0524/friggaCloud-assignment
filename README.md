# Stockwell

Stockwell helps a café team answer two questions between shifts. What needs reordering, and where did the stock go? Staff can record a delivery or usage from a phone, then check the new balance and movement history at the counter.

![Inventory with stock counts, search, filters and item actions](docs/inventory.png)

## Run the demo

Use Node.js 24 or newer with npm. Development and browser tests were run on Windows with Node.js 26.15.1.

```sh
git clone https://github.com/Niranjan0524/friggaCloud-assignment.git
cd friggaCloud-assignment
npm ci
npm run demo
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The first run downloads MongoDB and can take several minutes. This demo uses a real temporary database, needs no password and resets when stopped.

**Try a delivery.** Open **Reorder list**, find Ceremonial Matcha and choose **Receive**. Enter 8 tins and save. Its reorder point is 4, so it leaves the list. Open **Activity** to check the receipt and reload **Inventory** to see the new balance.

For persistent storage, follow the [manual setup guide](docs/SETUP.md). Copy `.env.example` to `.env`, set `MONGODB_URI` for local MongoDB or Atlas and optionally change `PORT`. Run `npm run seed` once for samples in an empty database. Use `npm run dev` for development or `npm run build` followed by `npm start` for the compiled app.

## Features

- Add items with a unique SKU, category, unit, opening count and reorder point. Select an item to edit details or see its history.
- Search by name or SKU, filter with the status cards and category selector, and sort by name, balance, creation or update time.
- Record receipts and usage with notes. Preview the resulting balance before saving.
- Review items at or below their reorder point. Zero counts appear separately as out of stock.
- Archive and restore items while keeping their SKU and movement history.

<img src="docs/mobile.png" alt="Inventory on a phone" width="290"> <img src="docs/receive.png" alt="Recording a delivery with a balance preview" width="290">

## Architecture

React calls a same-origin Express API. Node.js serves the Vite middleware during development and the compiled client in production. The official MongoDB driver handles storage. The browser never receives database credentials.

| Directory | Responsibility |
| --- | --- |
| [client/src](client/src) | React views, dialog forms, request handling, responsive CSS and original SVG illustrations |
| [server](server) | Express routes, Zod validation, error responses, database connection and server startup |
| [shared](shared) | Units, categories, count limits and stock status rules |
| [scripts](scripts) | Temporary demo and opt-in sample data |
| [tests](tests) | Node integration tests with Supertest and Playwright browser workflows |

### Data and consistency

Each document in `items` holds one product, its balance and up to 50 recent stock entries. A unique index enforces normalized uppercase SKUs, including archived ones. Counts are whole numbers from 0 through 999,999. Item edits cannot overwrite the balance, change its unit or replace history.

A single conditional MongoDB update checks the balance and archive state, increments or decrements stock, and appends the movement. If two requests try to withdraw the last unit, only one succeeds. Keeping the log with the item makes this work on standalone MongoDB without a multi-document transaction.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/items` | Return active and archived items with recent history |
| POST | `/api/items` | Create an item with an opening balance |
| PUT | `/api/items/:id` | Replace name, SKU, category and reorder point |
| POST | `/api/items/:id/movements` | Record a positive amount of type `received` or `used`, with an optional note |
| PATCH | `/api/items/:id/archive` | Set `archived` to true or false |

Client errors return JSON with an `error` message. Invalid input returns 400, missing records 404, conflicting writes 409 and oversized bodies 413.

## Testing

```sh
npm test
npx playwright install chromium
npm run test:e2e -- inventory.spec.js
```

Both suites start isolated MongoDB processes. The browser suite builds the app and uses port 4173. The [setup guide](docs/SETUP.md) also covers using an installed Chrome browser.

- **Six API tests passed** covering duplicate SKUs, invalid requests, immutable stock fields, concurrent withdrawals, movement limits, history retention and archive/restore.
- **Four browser tests passed** covering search and filters, delivery on a phone-sized viewport, item creation through restoration, and an interrupted save. A simulated HTML gateway error leaves the form open and warns the user to refresh before retrying.
- The desktop and mobile screenshots came from the seeded app. To regenerate them in PowerShell, set `$env:CAPTURE_DEMO="1"` and run `npm run test:e2e -- screenshots.spec.js` separately.

## Code0 development experience

The [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) v2.3.9 was used during development. Its Git Tree, diff viewer and file history supported the reviews below. A chat request about concurrent stock changes failed because OpenRouter was disconnected. No design advice or generated code is attributed to that request.

| Activity | How Code0 helped | Independent verification and outcome |
| --- | --- | --- |
| Check the first commit | Git Tree showed the four files in [8ab58e3](https://github.com/Niranjan0524/friggaCloud-assignment/commit/8ab58e3) separately from the pending build files. | `git ls-files` and `git check-ignore` confirmed the example was tracked while the real environment file, dependencies and build output were excluded. |
| Review request validation | The staged diff of [validation.js](server/validation.js) made it possible to compare creation, editing and movement fields together. | Supertest confirmed that details cannot replace stock. Additional cases for an unknown movement type and a 161-character note both returned 400 in [ff2dddd](https://github.com/Niranjan0524/friggaCloud-assignment/commit/ff2dddd). |
| Trace an unsuccessful save | In the staged [request helper](client/src/api.js), the diff showed an unconditional JSON parse before the response check. An HTML gateway error could expose parser text in the form. | The helper now reports an unconfirmed save. A Playwright test injected a 502 page and verified the entered amount survived with exactly one request. |
| Verify the scope of the fix | Code0 file history linked the original helper in [8161e69](https://github.com/Niranjan0524/friggaCloud-assignment/commit/8161e69) to the follow-up in [214f422](https://github.com/Niranjan0524/friggaCloud-assignment/commit/214f422). | `git log -- client/src/api.js` and `git show --stat` confirmed that the fix and browser coverage were isolated from the database write logic. All four browser tests passed. |

## Known limitations

- This is a single-café application for local use. It binds to loopback and has no authentication or roles. Add access controls before exposing it to a network.
- The client loads the whole inventory and filters locally. Use refresh to see another session's changes. Large catalogs would benefit from server-side search and pagination.
- Quantities use whole units. History retains only the last 50 stock movements per item and displays current product names. It is unsuitable for permanent audit records.
- The reorder list flags items for staff review. It does not submit supplier orders.
