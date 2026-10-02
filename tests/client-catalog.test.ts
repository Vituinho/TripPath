import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { NextRequest } from "next/server";
import { GET } from "../src/app/api/catalog/cities/route";
test("client entry points never import the full rich global catalog", () => {
  const root = resolve("src"),
    files: string[] = [];
  const walk = (path: string) =>
    readdirSync(path, { withFileTypes: true }).forEach((e) =>
      e.isDirectory()
        ? e.name !== "generated" && walk(resolve(path, e.name))
        : /\.tsx?$/.test(e.name) && files.push(resolve(path, e.name)),
    );
  walk(root);
  const entries = files.filter((f) =>
    /^[\s]*["']use client["']/.test(readFileSync(f, "utf8")),
  );
  const visited = new Set<string>();
  const inspect = (file: string) => {
    if (visited.has(file)) return;
    visited.add(file);
    assert.notEqual(
      file,
      resolve(root, "data/travel.ts"),
      "Rich catalog leaked into a client dependency",
    );
    assert.notEqual(
      file,
      resolve(root, "data/seed-catalog.ts"),
      "Catalog seeds leaked into a client dependency",
    );
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(
      /(?:from\s+|import\s*)["']([^"']+)["']/g,
    )) {
      const spec = match[1];
      if (!spec.startsWith("@/") && !spec.startsWith(".")) continue;
      const base = spec.startsWith("@/")
        ? resolve(root, spec.slice(2))
        : resolve(dirname(file), spec);
      const target = [
        base + ".ts",
        base + ".tsx",
        resolve(base, "index.ts"),
        resolve(base, "index.tsx"),
      ].find(existsSync);
      if (target) inspect(target);
    }
  };
  entries.forEach(inspect);
  assert.ok(entries.length > 5);
});
test("rich catalog endpoint limits requests to currently visible city details", async () => {
  const response = await GET(
    new NextRequest("http://localhost/api/catalog/cities?ids=bangkok,hanoi"),
  );
  assert.equal(response.status, 200);
  return response.json().then(async (body) => {
    assert.equal(body.cities.length, 2);
    assert.ok(body.cities[0].description);
    assert.ok(body.cities[0].attractions.length >= 3);
    assert.equal(
      (
        await GET(
          new NextRequest("http://localhost/api/catalog/cities?ids=unknown"),
        )
      ).status,
      400,
    );
  });
});
