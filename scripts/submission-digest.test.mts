import assert from "node:assert/strict";
import test from "node:test";
import {
  digestMarker,
  formatDigest,
  hasDigest,
  isValidUtcDate,
  previousUtcDate,
  selectSubmissions,
  type SubmissionComment,
} from "./submission-digest.mts";

function comment(overrides: Partial<SubmissionComment> = {}): SubmissionComment {
  return {
    id: 1,
    createdAt: "2026-11-27T12:00:00.000Z",
    author: "example-user",
    authorType: "User",
    body: "A suggested title — https://example.com/title",
    url: "https://github.com/therebelrobot/dailies/issues/1#issuecomment-1",
    ...overrides,
  };
}

test("previousUtcDate crosses a month boundary", () => {
  assert.equal(previousUtcDate(new Date("2026-12-01T00:05:00.000Z")), "2026-11-30");
});

test("isValidUtcDate rejects malformed and impossible dates", () => {
  assert.equal(isValidUtcDate("2026-11-27"), true);
  assert.equal(isValidUtcDate("2026-02-30"), false);
  assert.equal(isValidUtcDate("27-11-2026"), false);
});

test("selectSubmissions keeps only human comments from the requested UTC day", () => {
  const comments = [
    comment({ id: 1 }),
    comment({ id: 2, createdAt: "2026-11-26T23:59:59.999Z" }),
    comment({ id: 3, createdAt: "2026-11-28T00:00:00.000Z" }),
    comment({ id: 4, authorType: "Bot" }),
  ];

  assert.deepEqual(selectSubmissions(comments, "2026-11-27").map((entry) => entry.id), [1]);
});

test("selectSubmissions excludes an existing digest for the same date", () => {
  const marker = digestMarker("2026-11-27");
  const comments = [comment({ id: 1, body: marker })];

  assert.deepEqual(selectSubmissions(comments, "2026-11-27"), []);
  assert.equal(hasDigest(comments, "2026-11-27"), true);
});

test("formatDigest includes attribution, the original body, and a source link", () => {
  const source = comment();
  const digest = formatDigest("2026-11-27", [source]);

  assert.match(digest, /Submissions received on 2026-11-27/);
  assert.match(digest, /Submitted by example-user/);
  assert.match(digest, /> A suggested title — https:\/\/example\.com\/title/);
  assert.match(digest, /View the original submission/);
  assert.equal(digest.includes(digestMarker("2026-11-27")), true);
});
