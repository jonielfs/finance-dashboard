export type Page =
  | "login"
  | "register"
  | "dashboard"
  | "invoices"
  | "purchases"
  | "cards"
  | "goal";
export interface Navigation {
  page: Page;
  setPage: (page: Page) => void;
  onLogout: () => void;
}
export interface Card {
  id: number;
  name: string;
  userId: number;
}
export interface Invoice {
  id: number;
  cardId: number;
  referenceDate: string;
  totalAmount: number;
  status: "OPEN" | "CLOSED" | "PAID";
}
export interface Purchase {
  id: number;
  cardId: number;
  description: string;
  totalAmount: number;
  startMonth: string;
  installments: number;
  installmentsList: {
    amount: number;
    number: number;
    dueDate: string;
    paid: boolean;
  }[];
}
export interface HistoryData {
  months: string[];
  totals: number[];
  commitments: number[];
  goals: number[];
  openCommitments: number;
  avg: number[];
  currentMonthKey: string;
  activeMonthKey: string | null;
}
export interface ChartPoint {
  month: string;
  totals: number | null;
  commitments: number;
  goals: number;
  avg: number | null;
}
export interface Reads {
  "/cards": Card[];
  "/goal": { value: number } | null;
  "/invoices": Invoice[];
  "/purchases": Purchase[];
  "/dashboard/history": HistoryData;
  "/protected": { message: string; userId: number };
}
