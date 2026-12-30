// Unit tests for the teaching test. Database calls are stubbed.
const quizzes = require("../src/data/quizzes");
const SkillTest = require("../src/models/SkillTest");
const User = require("../src/models/User");
const LiveSession = require("../src/models/LiveSession");
const tests = require("../src/controllers/testController");
const live = require("../src/controllers/liveSessionController");

const userId = "a".repeat(24);
const respond = () => ({ status: jest.fn().mockReturnThis(), json: jest.fn() });
const fail = (e) => { throw e; };

afterEach(() => jest.restoreAllMocks());

test("every language has 15 well-formed questions", () => {
  for (const { questions } of Object.values(quizzes)) {
    expect(questions).toHaveLength(15);
    for (const q of questions) expect(new Set(q.slice(1)).size).toBe(4);
  }
});

test("shuffling keeps track of the correct answer", () => {
  const source = quizzes.python.questions;
  const { paper, key } = tests.buildAttempt(source);
  paper.forEach((q, i) => expect(q.options[key[i]]).toBe(source.find((s) => s[0] === q.text)[1]));
});

test.each([[8, true], [7, false]])("%i correct answers: passed = %s", async (right, passed) => {
  const attempt = {
    language: "python", key: Array(15).fill(0),
    expiresAt: new Date(Date.now() + 60000), save: jest.fn(),
  };
  jest.spyOn(SkillTest, "findOne").mockReturnValue({ select: () => Promise.resolve(attempt) });
  const update = jest.spyOn(User, "updateOne").mockResolvedValue({});
  jest.spyOn(User, "findById").mockResolvedValue({ toSafeJSON: () => ({}) });
  const answers = Array(15).fill(1).fill(0, 0, right);
  const res = respond();
  await tests.submitTest({ params: { attemptId: userId }, body: { answers }, user: { _id: userId } }, res, fail);
  expect(res.json.mock.calls[0][0]).toMatchObject({ score: right, passed });
  expect(update).toHaveBeenCalledTimes(passed ? 2 : 0);
});

test("cannot schedule a language without passing its test", async () => {
  jest.spyOn(User, "findById").mockResolvedValue({});
  const res = respond();
  await live.scheduleSession(
    { body: { studentId: "b".repeat(24), language: "python" }, user: { _id: userId, verifiedSkills: [] } },
    res, fail
  );
  expect(res.status).toHaveBeenCalledWith(403);
});

test("session and attempt documents pass schema validation", () => {
  const session = new LiveSession({
    instructor: userId, student: "b".repeat(24), language: "cpp", title: "t", scheduledStartTime: new Date(),
  });
  expect(session.validateSync()).toBeUndefined();
  expect(session.toJSON().skill.title).toBe("C++");
  const attempt = new SkillTest({ user: userId, language: "c", ...{ expiresAt: new Date() } });
  expect(attempt.validateSync()).toBeUndefined();
});
