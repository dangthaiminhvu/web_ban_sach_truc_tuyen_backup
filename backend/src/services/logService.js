import Log from "../models/Log.js";

const logService = {
  info: async (message, userId = null, meta = {}) => {
    await Log.create({ level: "info", message, userId, meta });
  },

  warn: async (message, userId = null, meta = {}) => {
    await Log.create({ level: "warn", message, userId, meta });
  },

  error: async (message, userId = null, meta = {}) => {
    await Log.create({ level: "error", message, userId, meta });
  },
};

export default logService;
