import "dotenv/config";
import express from "express";

import requestLogger from "./src/middleware/requestLogger.js";
import config from "./src/helpers/config.js";

import connectToDB from "./src/database/db.js";
import router from "./src/routes/book.routes.js";

const app = express();

app.use(express.json());

app.use(requestLogger);

app.use("/api/books", router);

const PORT = config.PORT || 8000;

const start = async () => {
  try {
    await connectToDB();
    app.listen({ port: PORT, host: "0.0.0.0" });
    console.log(`server running at http://localhost:${PORT}`);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

start();
