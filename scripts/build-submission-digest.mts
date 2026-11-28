import {
  formatDigest,
  hasDigest,
  isValidUtcDate,
  previousUtcDate,
  selectSubmissions,
  type SubmissionComment,
} from "./submission-digest.mts";

interface ApiComment {
  id: number;
  created_at: string;
  body: string;
  html_url: string;
  user: {
    login: string;
    type: string;
  };
}

const SOURCE_ISSUES = [
  { number: 1, label: "movies" },
  { number: 2, label: "characters" },
] as const;

const token = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;
const apiUrl = (process.env.GITHUB_API_URL ?? "https://api.github.com").replace(/\/$/, "");
const dryRun = process.env.SUBMISSION_DIGEST_DRY_RUN === "1";
const requestedDate = process.env.SUBMISSION_DIGEST_DATE?.trim();
const digestDate = requestedDate || previousUtcDate(new Date());

if (!token) throw new Error("GITHUB_TOKEN is required to collect and comment on submissions.");
if (!repository || !repository.includes("/")) {
  throw new Error("GITHUB_REPOSITORY must be set to owner/repository.");
}
if (!isValidUtcDate(digestDate)) {
  throw new Error(`SUBMISSION_DIGEST_DATE must be a valid UTC date (YYYY-MM-DD); received ${digestDate || "empty"}.`);
}

const [owner, repo] = repository.split("/", 2);
const headers = {
  Accept: "application/vnd.github+json",
  Authorization: `Bearer ${token}`,
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "dailies-submission-digest",
};

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { ...headers, ...init?.headers } });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`GitHub API ${response.status} ${response.statusText}: ${detail.slice(0, 500)}`);
  }
  return (await response.json()) as T;
}

async function listIssueComments(issueNumber: number): Promise<ApiComment[]> {
  const comments: ApiComment[] = [];
  const pageSize = 100;

  for (let page = 1; ; page += 1) {
    const url = `${apiUrl}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues/${issueNumber}/comments?per_page=${pageSize}&page=${page}`;
    const pageComments = await apiRequest<ApiComment[]>(url);
    comments.push(...pageComments);
    if (pageComments.length < pageSize) return comments;
  }
}

function normalize(comment: ApiComment): SubmissionComment {
  return {
    id: comment.id,
    createdAt: comment.created_at,
    author: comment.user.login,
    authorType: comment.user.type,
    body: comment.body,
    url: comment.html_url,
  };
}

async function postComment(issueNumber: number, body: string): Promise<void> {
  await apiRequest(`${apiUrl}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues/${issueNumber}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body }),
  });
}

console.log(`Collecting ${digestDate} (UTC) from ${repository}.`);

for (const issue of SOURCE_ISSUES) {
  const comments = (await listIssueComments(issue.number)).map(normalize);

  if (hasDigest(comments, digestDate)) {
    console.log(`Issue #${issue.number}: digest for ${digestDate} already exists; skipping.`);
    continue;
  }

  const submissions = selectSubmissions(comments, digestDate);
  if (submissions.length === 0) {
    console.log(`Issue #${issue.number}: no ${issue.label} submitted on ${digestDate}; skipping.`);
    continue;
  }

  const digest = formatDigest(digestDate, submissions);
  if (digest.length > 65_000) {
    throw new Error(
      `Digest for issue #${issue.number} is ${digest.length} characters, above GitHub's 65,000-character comment limit.`,
    );
  }

  if (dryRun) {
    console.log(`Issue #${issue.number}: dry run; would post ${submissions.length} submission(s).`);
    console.log(digest);
    continue;
  }

  await postComment(issue.number, digest);
  console.log(`Issue #${issue.number}: posted ${submissions.length} ${issue.label} submission(s) for ${digestDate}.`);
}
