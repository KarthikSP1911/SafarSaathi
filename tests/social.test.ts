import { describe, expect, it } from "vitest";
import * as group from "@/app/api/groups/[groupId]/route";
import * as activities from "@/app/api/groups/[groupId]/activities/route";
import * as expenses from "@/app/api/groups/[groupId]/expenses/route";
import * as member from "@/app/api/groups/[groupId]/members/[memberId]/route";
import * as members from "@/app/api/groups/[groupId]/members/route";
import * as groups from "@/app/api/groups/route";
import * as messages from "@/app/api/messages/route";
import * as upload from "@/app/api/upload/route";
import { photoReward } from "@/lib/domain/points";
import { chunkText } from "@/lib/providers/sarvam";
import { call } from "./api";

describe("groups", () => {
  it("derives balances from expenses and cascades on delete", async () => {
    const created = await call(groups.POST, "/api/groups", { body: { name: "Goa", total_budget: 1000 } });
    const groupId = created.body.data.id;
    const params = { groupId };

    const early = await call(expenses.POST, "/", { params, body: { amount: 10, description: "x", paid_by: "y" } });
    expect(early.status).toBe(400);

    const a = await call(members.POST, "/", { params, body: { name: "A", personal_budget: 500 } });
    await call(members.POST, "/", { params, body: { name: "B", personal_budget: 500 } });
    await call(expenses.POST, "/", { params, body: { amount: 300, description: "Stay", paid_by: a.body.data.id } });
    await call(activities.POST, "/", {
      params,
      body: { name: "Surf", cost: 50, activity_type: "sport", participants: ["current_user"] },
    });

    const view = (await call(group.GET, "/", { params })).body.data;
    expect(view).toMatchObject({ total_spent: 300, remaining_budget: 700 });
    expect(view.members.map((m: { remaining_budget: number }) => m.remaining_budget)).toEqual([350, 350]);
    expect(view.members[0].activities).toHaveLength(1);

    const removed = await call(member.DELETE, "/", { params: { groupId, memberId: a.body.data.id }, method: "DELETE" });
    expect(removed.status).toBe(200);
    await call(group.DELETE, "/", { params, method: "DELETE" });
    expect((await call(group.GET, "/", { params })).status).toBe(404);
  });
});

describe("messages and memories", () => {
  it("stores an untranslated message when the languages match", async () => {
    await call(messages.POST, "/api/messages", {
      body: { message: "hello", originalLang: "en-IN", targetLang: "en-IN" },
    });
    expect((await call(messages.GET, "/api/messages")).body.messages[0].content).toBe("hello");
  });

  it("reports a missing translation key as 503", async () => {
    const res = await call(messages.POST, "/api/messages", { body: { message: "hi", targetLang: "hi-IN" } });
    expect(res.status).toBe(503);
  });

  it("rejects an upload without an image", async () => {
    const response = await upload.POST(new Request("http://test/api/upload", { method: "POST", body: new FormData() }), {
      params: Promise.resolve({}),
    });
    expect(response.status).toBe(400);
  });

  it("rewards distance from home", () => {
    const home = { lat: 12.97, lon: 77.59 };
    expect(photoReward(null, home).points).toBe(0);
    expect(photoReward({ lat: 12.971, lon: 77.591 }, home).locationName).toBe("Near Home");
    expect(photoReward({ lat: 28.61, lon: 77.23 }, home).points).toBe(15);
  });

  it("chunks long text on word boundaries", () => {
    expect(chunkText("aa bb cc", 5)).toEqual(["aa bb", "cc"]);
    expect(chunkText("abcdefg", 3)).toEqual(["abc", "def", "g"]);
  });
});
