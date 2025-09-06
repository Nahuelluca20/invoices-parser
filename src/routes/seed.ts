import { Hono } from "hono";
import type { D1Database } from "@cloudflare/workers-types";
import { createDb } from "../db/connection";
import { seedAll } from "../db/seed";

type Bindings = {
  DB: D1Database;
};

const seed = new Hono<{ Bindings: Bindings }>();

seed.post("/seed", async (c) => {
  try {
    const db = createDb(c.env.DB);
    await seedAll(db);
    
    return c.json({ 
      success: true, 
      message: "Database seeded successfully" 
    });
  } catch (error) {
    console.error("Seeding error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    }, 500);
  }
});

export default seed;