export type Row = {
  date: string;
  month: string;
  year: number;
  region: string;
  category: string;
  revenue: number;
  expenses: number;
  profit: number;
  employees: number;
  csat: number;
  marketing: number;
  orders: number;
  returns: number;
};

export const REGIONS = ["East", "North", "South", "West"];
export const CATEGORIES = ["Clothing", "Electronics", "Furniture", "Groceries"];

export const CATEGORY_COLORS: Record<string, string> = {
  Clothing: "#38bdf8",
  Electronics: "#a78bfa",
  Furniture: "#fbbf24",
  Groceries: "#34d399",
};

export const REGION_COLORS: Record<string, string> = {
  East: "#38bdf8",
  North: "#a78bfa",
  South: "#34d399",
  West: "#fbbf24",
};

export function toRow(raw: Record<string, string>): Row {
  return {
    date: raw.Date,
    month: raw.Month,
    year: Number(raw.Date.slice(0, 4)),
    region: raw.Region,
    category: raw.Product_Category,
    revenue: Number(raw.Revenue),
    expenses: Number(raw.Expenses),
    profit: Number(raw.Profit),
    employees: Number(raw.Employees),
    csat: Number(raw["Customer_Satisfaction (%)"]),
    marketing: Number(raw.Marketing_Spend),
    orders: Number(raw.Orders),
    returns: Number(raw["Return_Rate (%)"]),
  };
}

export const money = (value: number) =>
  `₹${Math.round(value).toLocaleString("en-IN")}`;

export const compact = (value: number) => {
  const absolute = Math.abs(value);
  if (absolute >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (absolute >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (absolute >= 1000) return `₹${Math.round(value / 1000)}k`;
  return `₹${Math.round(value)}`;
};

/** Quote-aware enough for this dataset, and safe for exported spreadsheets. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") field += char;
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  const header = rows.shift()?.map((name) => name.trim()) ?? [];
  return rows
    .filter((cells) => cells.length > 1)
    .map((cells) =>
      Object.fromEntries(header.map((name, index) => [name, (cells[index] ?? "").trim()])),
    );
}
