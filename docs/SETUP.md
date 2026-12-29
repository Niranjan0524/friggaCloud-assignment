# Manual setup for Stockwell

For a quick review, run `npm ci` and `npm run demo` from the repository root. The demo runs a disposable MongoDB process with 12 sample items. It ignores your production database URI. The first run needs internet access to download MongoDB and can take several minutes.

## Keep data between runs

1. Install Node.js 24 or newer and run `npm ci` once.
2. From the root folder, copy `.env.example` to `.env`. In PowerShell, use `Copy-Item .env.example .env` if you have no existing file. On macOS or Linux, use `cp .env.example .env`.
3. Choose one database option below.
4. Optionally run `npm run seed` to populate an **empty** database. Skip this step to start with your own products.
5. Run `npm run dev` and visit [Stockwell](http://127.0.0.1:3000). For the compiled app, run `npm run build` followed by `npm start`.
6. Add an item, restart the server, then search for the SKU to confirm persistence.

### Local MongoDB

Start a local MongoDB server on port 27017. The sample configuration assumes a local development instance with no credentials.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/stockwell
PORT=3000
```

### MongoDB Atlas

1. Create or choose a cluster. Add your current public IP to the project access list. Create a dedicated **database user** with read and write access to the `stockwell` database. Use that user's password here. Your Atlas website sign-in is separate. See [Connect to an Atlas cluster](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/).
2. Copy the Node.js driver connection string for your cluster. Keep the actual hostname and its query options. Put `stockwell` between the final slash and the question mark.
3. Replace the placeholders in the example below locally. Percent-encode special characters in the username and password individually, such as `%40` for `@`. See [MongoDB connection string formats](https://www.mongodb.com/docs/manual/reference/connection-string-formats/).

```dotenv
MONGODB_URI="mongodb+srv://YOUR_DB_USER:YOUR_ENCODED_PASSWORD@YOUR_CLUSTER_HOST/stockwell?retryWrites=true&w=majority"
PORT=3000
```

The password goes inside `MONGODB_URI`. No separate password variable, browser key or Code0 account is required to run Stockwell. Keep the real URI in the ignored root `.env` file. Never put it in a screenshot, client code, a `VITE_` variable or a commit.

## Troubleshooting

- **Startup failed** · Check the URI, database user, encoded password, hostname and IP access list. Confirm that local MongoDB is running if using the local option. Restart after editing `.env`.
- **Port already in use** · Change `PORT` in `.env` for persistent runs. For the demo, set it in your shell instead, e.g. `$env:PORT="3001"` in PowerShell. Use the printed URL.
- **MongoDB download unavailable** · Demo and tests use `mongodb-memory-server-core`. Set `MONGOMS_SYSTEM_BINARY` in your shell to the full path of a compatible local `mongod` executable to reuse it.
- **Browser tests cannot find Chromium** · Run `npx playwright install chromium` or set `$env:BROWSER_CHANNEL="chrome"` in PowerShell if Chrome is installed. Free port 4173 before running the tests.
- **Unexpected missing data** · Check which database name is in the URI and whether you ran the temporary demo by mistake.
