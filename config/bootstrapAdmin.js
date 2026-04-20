import bcrypt from "bcryptjs";
import User from "../models/User.js";

/**
 * Creates a single bootstrap admin when ADMIN_BOOTSTRAP_EMAIL + ADMIN_BOOTSTRAP_PASSWORD are set
 * and no user exists with that email. Never overwrites existing users.
 */
export const bootstrapAdmin = async () => {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "";
  if (!email || !password) return;

  const existing = await User.findOne({ email });
  if (existing) return;

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({
    name: "Admin",
    email,
    password: hashedPassword,
    role: "admin",
    tokenVersion: 0,
  });
  console.log(`Bootstrap admin created for ${email}`);
};
