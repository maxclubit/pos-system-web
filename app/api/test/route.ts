// app/api/test/route.ts
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const productslist = await db.select().from(products);
    return NextResponse.json({ products: productslist });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
