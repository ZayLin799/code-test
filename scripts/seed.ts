import dotenv from "dotenv";
import type { ProductDocument } from "../src/server/db";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ quiet: true });

const { closeDb, getDb, productsCollection, serializeProduct } = await import("../src/server/db");

const seedProducts = [
  { name: "Wireless Keyboard", price: 49.99, description: "Compact Bluetooth keyboard with rechargeable battery." },
  { name: "USB-C Hub", price: 34.5, description: "7-in-1 hub with HDMI, USB 3.0, and card reader." },
  { name: "Laptop Stand", price: 25, description: "Adjustable aluminium stand for 13-16 inch laptops." },
] as const satisfies readonly Pick<ProductDocument, "name" | "price" | "description">[];

try {
  const db = await getDb();
  const collection = productsCollection(db);
  const products = [];

  for (const seedProduct of seedProducts) {
    const result = await collection.findOneAndUpdate(
      { name: seedProduct.name },
      {
        $set: {
          name: seedProduct.name,
          price: seedProduct.price,
          description: seedProduct.description,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      {
        upsert: true,
        returnDocument: "after",
      }
    );

    if (result) {
      products.push(serializeProduct(result));
    }
  }

  console.table(products);
  console.log("Seed complete. Open the app to manage products.");
} finally {
  await closeDb();
}
