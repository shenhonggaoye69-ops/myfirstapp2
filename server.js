import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth.js";

const prisma = new PrismaClient();
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Better Auth handler
app.all("/api/auth/*", toNodeHandler(auth));

// Home - list dishes
app.get("/", async (req, res) => {
  const dishes = await prisma.dish.findMany({ include: { comments: true }, orderBy: { createdAt: "desc" } });
  res.render("index", { dishes });
});

// Maker pages
app.get("/maker", (req, res) => {
  res.render("maker");
});

app.post("/maker", async (req, res) => {
  const { createdAt, name, ingredients, comment } = req.body;
  await prisma.dish.create({
    data: {
      createdAt: createdAt ? new Date(createdAt) : undefined,
      name,
      ingredients,
      comment,
    },
  });
  res.redirect("/");
});

// Dish detail & eater page
app.get("/dish/:id", async (req, res) => {
  const id = Number(req.params.id);
  const dish = await prisma.dish.findUnique({ where: { id }, include: { comments: true } });
  if (!dish) return res.status(404).send("Dish not found");
  res.render("dish", { dish });
});

app.post("/dish/:id/comments", async (req, res) => {
  const id = Number(req.params.id);
  const { rating, comment } = req.body;
  await prisma.eaterComment.create({ data: { dishId: id, rating: Number(rating), comment } });
  res.redirect(`/dish/${id}`);
});

// Simple JSON APIs
app.get("/api/dishes", async (req, res) => {
  const dishes = await prisma.dish.findMany({ include: { comments: true } });
  res.json(dishes);
});

app.get("/api/dishes/:id", async (req, res) => {
  const id = Number(req.params.id);
  const dish = await prisma.dish.findUnique({ where: { id }, include: { comments: true } });
  res.json(dish);
});

// Export API for ChatGPT ingestion
app.get('/api/export', async (req, res) => {
  const dishes = await prisma.dish.findMany({ include: { comments: true }, orderBy: { createdAt: 'desc' } });
  // Structure data for easy ingestion
  const exportData = dishes.map(d => ({
    id: d.id,
    createdAt: d.createdAt,
    name: d.name,
    ingredients: d.ingredients,
    makerComment: d.comment,
    eaterComments: d.comments.map(c => ({ rating: c.rating, comment: c.comment, createdAt: c.createdAt }))
  }));
  res.json({ exportedAt: new Date(), dishes: exportData });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
