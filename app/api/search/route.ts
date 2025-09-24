import { NextResponse } from "next/server";

const MOCK_DATA = [
  "Apple",
  "Banana",
  "Cherry",
  "Durian",
  "Elderberry",
  "Fig",
  "Grape",
  "Honeydew",
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.toLowerCase() || "";

  // Симуляция задержки 300–1000 мс
  const delay = Math.floor(Math.random() * 700) + 300;
  await new Promise((res) => setTimeout(res, delay));

  const results = MOCK_DATA.filter((item) => item.toLowerCase().includes(q));

  return NextResponse.json({ results });
}
