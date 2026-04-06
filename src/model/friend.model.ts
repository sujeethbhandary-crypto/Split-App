import type { Row } from "../db/db.js";

export interface iFriend extends Row {
  id: string;
  name: string;
  email: string;
  phone: string;
  balance: number;
}
