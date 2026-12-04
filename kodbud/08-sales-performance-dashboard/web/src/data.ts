export type Sale = {
  order: string;
  line: number;
  quantity: number;
  price: number;
  sales: number;
  iso: string;
  month: string;
  year: number;
  status: string;
  productLine: string;
  customer: string;
  country: string;
  city: string;
  dealSize: string;
  msrp: number;
};

export const PRODUCT_COLORS: Record<string, string> = {
  Classic: "#f472b6",
  Motorcycles: "#fb923c",
  Planes: "#fbbf24",
  Ships: "#34d399",
  Trains: "#38bdf8",
  Trucks: "#a78bfa",
  Vintage: "#f87171",
};

export const DEAL_COLORS: Record<string, string> = {
  Small: "#fb7185",
  Medium: "#fb923c",
  Large: "#fbbf24",
};

export const PALETTE = ["#f472b6", "#fb923c", "#fbbf24", "#34d399", "#38bdf8", "#a78bfa"];

export function productColor(name: string, index: number) {
  return PRODUCT_COLORS[name] || PALETTE[index % PALETTE.length];
}

export const usd = (value: number) =>
  `$${Math.round(value).toLocaleString("en-US")}`;

export const compactUsd = (value: number) => {
  const absolute = Math.abs(value);
  if (absolute >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (absolute >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${Math.round(value)}`;
};

/** "2/24/2003 0:00" → "2003-02-24", "2003-02", 2003 */
export function parseDate(raw: string) {
  const [datePart] = raw.trim().split(" ");
  const [month, day, year] = datePart.split("/").map(Number);
  const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return { iso, month: iso.slice(0, 7), year };
}

export function toSale(raw: Record<string, string>): Sale {
  const parsed = parseDate(raw.ORDERDATE || "");
  return {
    order: raw.ORDERNUMBER,
    line: Number(raw.ORDERLINENUMBER) || 0,
    quantity: Number(raw.QUANTITYORDERED) || 0,
    price: Number(raw.PRICEEACH) || 0,
    sales: Number(raw.SALES) || 0,
    iso: parsed.iso,
    month: parsed.month,
    year: parsed.year,
    status: raw.STATUS || "Unknown",
    productLine: raw.PRODUCTLINE || "Unknown",
    customer: raw.CUSTOMERNAME || "Unknown",
    country: raw.COUNTRY || "Unknown",
    city: raw.CITY || "",
    dealSize: raw.DEALSIZE || "Unknown",
    msrp: Number(raw.MSRP) || 0,
  };
}

/** Quote-aware enough for this dataset; handles the latin1 accents without a server. */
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

export function pearson(pairs: [number, number][]) {
  const n = pairs.length;
  if (n < 2) return 0;
  const meanX = pairs.reduce((sum, [x]) => sum + x, 0) / n;
  const meanY = pairs.reduce((sum, [, y]) => sum + y, 0) / n;
  let cov = 0;
  let varX = 0;
  let varY = 0;
  for (const [x, y] of pairs) {
    cov += (x - meanX) * (y - meanY);
    varX += (x - meanX) ** 2;
    varY += (y - meanY) ** 2;
  }
  if (varX === 0 || varY === 0) return 0;
  return cov / Math.sqrt(varX * varY);
}

export function correlation(values: Record<string, number>[]) {
  const keys = Object.keys(values[0] || {});
  return keys.map((a) =>
    keys.map((b) => pearson(values.map((row) => [row[a] ?? 0, row[b] ?? 0]))),
  );
}

export function downloadCsv(rows: Sale[], name: string) {
  const header =
    "ORDERNUMBER,ORDERDATE,STATUS,PRODUCTLINE,CUSTOMERNAME,COUNTRY,DEALSIZE,QUANTITYORDERED,PRICEEACH,SALES";
  const body = rows.map((row) =>
    [
      row.order,
      row.iso,
      row.status,
      row.productLine,
      `"${row.customer.replace(/"/g, '""')}"`,
      row.country,
      row.dealSize,
      row.quantity,
      row.price,
      row.sales,
    ].join(","),
  );
  const blob = new Blob([[header, ...body].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
