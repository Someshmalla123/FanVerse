import "dotenv/config";
import app from "./src/app.js";
import { initDb } from "./src/config/initDb.js";

const PORT = process.env.PORT || 8000;

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Fanverse server started on port ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server:", error.message || error);
    process.exit(1);
  }
}

start();
