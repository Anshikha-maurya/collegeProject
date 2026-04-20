import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import { bootstrapAdmin } from "./config/bootstrapAdmin.js";
import { migrateLegacyRoles } from "./config/migrateLegacyRoles.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await migrateLegacyRoles();
  await bootstrapAdmin();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start();
