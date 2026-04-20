import User from "../models/User.js";

/**
 * One-time safe migration: historical `user` role -> `guest`.
 */
export const migrateLegacyRoles = async () => {
  const result = await User.updateMany({ role: "user" }, { $set: { role: "guest" } });
  if (result.modifiedCount > 0) {
    console.log(`Migrated ${result.modifiedCount} user(s) from 'user' to 'guest'`);
  }
};
