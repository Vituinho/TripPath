import { test } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { GET, POST } from "../src/app/api/trips/route";
import { DELETE } from "../src/app/api/trips/[id]/route";
import { templateTrip } from "../src/features/trip-builder/trip-factory";

test("database-free API validates writes and explicitly reports local persistence", async () => {
  const previous = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  try {
    const request = (body: unknown, origin = "http://localhost:3000") =>
      new NextRequest("http://0.0.0.0:3000/api/trips", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
    const list = await GET();
    assert.equal(list.status, 200);
    assert.deepEqual(await list.json(), { mode: "local", trips: [] });
    const trip = templateTrip("spanish-sun");
    const valid = await POST(request(trip));
    assert.equal(valid.status, 200);
    assert.deepEqual(await valid.json(), { mode: "local" });
    assert.equal((await POST(request({ ...trip, travelers: -1 }))).status, 400);
    assert.equal(
      (await POST(request(trip, "https://foreign.example"))).status,
      403,
    );
    const removed = await DELETE(
      new NextRequest(`http://0.0.0.0:3000/api/trips/${trip.id}`, {
        method: "DELETE",
        headers: { host: "localhost:3000", origin: "http://localhost:3000" },
      }),
      { params: Promise.resolve({ id: trip.id }) },
    );
    assert.equal(removed.status, 200);
  } finally {
    if (previous === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previous;
  }
});
