// Unit tests: no database or LiveKit server needed.
const LiveSession = require("../src/models/LiveSession");
const controller = require("../src/controllers/liveSessionController");
const { moderateContent } = require("../src/utils/contentModeration");

const host = "a".repeat(24);
const guest = "b".repeat(24);

const run = async (handler, session, userId) => {
  jest.spyOn(LiveSession, "findById").mockReturnValue(
    Object.assign(Promise.resolve(session), { populate: () => Promise.resolve(session) })
  );
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  await handler({ params: { sessionId: "s1" }, user: { _id: userId, name: "U" }, body: {} }, res, (e) => { throw e; });
  return res.status.mock.calls[0][0];
};

// populated documents, whose toString() is not the id
const populated = (id) => ({ _id: id, toString: () => "[object]" });
const session = () => ({ instructor: populated(host), student: populated(guest), status: "completed" });

test("both participants can open a populated session", async () => {
  expect(await run(controller.getSession, session(), host)).toBe(200);
  expect(await run(controller.getSession, session(), guest)).toBe(200);
});

test("outsiders are rejected", async () => {
  expect(await run(controller.getSession, session(), "c".repeat(24))).toBe(403);
});

test("no token for a finished session", async () => {
  expect(await run(controller.getSessionToken, session(), guest)).toBe(409);
});

test("moderation handles censored words without crashing", () => {
  expect(moderateContent("hello there").isViolation).toBe(false);
  expect(moderateContent("how do I kill a process").isViolation).toBe(false);
  expect(moderateContent("you f**k").isViolation).toBe(true);
  expect(moderateContent("you f**k").shouldBlock).toBe(false);
});
