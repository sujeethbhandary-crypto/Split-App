import { Database, type Dataset, JsonAdapter } from "../db/db.js";
import { join } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import type { iFriend } from "../model/friend.model.js";
import fs from "fs";

interface AppData extends Dataset {
  friends: iFriend[];
}

// Get __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class AppDBManager {
  private constructor() {
    const dataFolder = join(__dirname, "../../data"); // safe folder inside project
    const dataFile = join(dataFolder, "data.json");

    // Ensure folder exists

    if (!fs.existsSync(dataFolder)) {
      fs.mkdirSync(dataFolder, { recursive: true });
    }

    this.db = new Database<AppData>(dataFile, JsonAdapter);
  }

  private static sharedInstance: AppDBManager | undefined = undefined;
  private db: Database<AppData>;

  static getInstance(): AppDBManager {
    if (!this.sharedInstance) {
      this.sharedInstance = new AppDBManager();
    }
    return this.sharedInstance;
  }

  getDB() {
    return this.db;
  }

  save() {
    this.db.save();
  }
}
