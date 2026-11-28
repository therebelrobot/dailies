export interface SubmissionComment {
  id: number;
  createdAt: string;
  author: string;
  authorType: string;
  body: string;
  url: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function previousUtcDate(now = new Date()): string {
  const yesterday = new Date(now.getTime() - DAY_MS);
  return yesterday.toISOString().slice(0, 10);
}

export function isValidUtcDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function digestMarker(date: string): string {
  return `<!-- dailies-submission-digest:${date} -->`;
}

export function selectSubmissions(comments: SubmissionComment[], date: string): SubmissionComment[] {
  const start = Date.parse(`${date}T00:00:00.000Z`);
  const end = start + DAY_MS;
  const marker = digestMarker(date);

  return comments.filter((comment) => {
    const created = Date.parse(comment.createdAt);
    return (
      comment.authorType !== "Bot" &&
      created >= start &&
      created < end &&
      !comment.body.includes(marker)
    );
  });
}

export function hasDigest(comments: SubmissionComment[], date: string): boolean {
  const marker = digestMarker(date);
  return comments.some((comment) => comment.body.includes(marker));
}

export function formatDigest(date: string, comments: SubmissionComment[]): string {
  const count = comments.length;
  const sections = comments.map((comment) => {
    const quoted = comment.body
      .trim()
      .split(/\r?\n/)
      .map((line) => `> ${line}`)
      .join("\n");

    return [
      `### Submitted by ${comment.author}`,
      "",
      quoted || "> _No comment text._",
      "",
      `[View the original submission](${comment.url})`,
    ].join("\n");
  });

  return [
    digestMarker(date),
    `## Submissions received on ${date}`,
    "",
    `_${count} submission${count === 1 ? "" : "s"} collected from the previous UTC day._`,
    "",
    sections.join("\n\n---\n\n"),
  ].join("\n");
}
