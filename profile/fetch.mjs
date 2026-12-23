import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log("No GITHUB_TOKEN. Keeping the existing profile data.");
  process.exit(0);
}
const { user } = JSON.parse(readFileSync("profile/config.json"));
const query = `query($user:String!, $cursor:String, $pr:String!, $issues:String!) {
  user(login:$user) {
    followers { totalCount }
    contributionsCollection {
      totalCommitContributions
      contributionCalendar { weeks { contributionDays { date contributionCount contributionLevel } } }
    }
    repositories(first:50,after:$cursor,privacy:PUBLIC,isFork:false,ownerAffiliations:OWNER) {
      pageInfo { hasNextPage endCursor }
      nodes { stargazerCount languages(first:100) { edges { size node { name } } } }
    }
  }
  prs: search(type:ISSUE, query:$pr) { issueCount }
  issues: search(type:ISSUE, query:$issues) { issueCount }
}`;
const langs = {},
  stats = { Repos: 0, Stars: 0 };
let cursor = null,
  days;
do {
  const variables = {
    user,
    cursor,
    pr: `author:${user} is:pr is:public`,
    issues: `author:${user} is:issue is:public`,
  };
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw Error("GitHub HTTP " + response.status);
  const { data, errors } = await response.json();
  if (errors) throw Error(JSON.stringify(errors));
  const { repositories, contributionsCollection, followers } = data.user;
  Object.assign(stats, {
    Followers: followers.totalCount,
    PRs: data.prs.issueCount,
    Issues: data.issues.issueCount,
  });
  days = contributionsCollection.contributionCalendar.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: [
        "NONE",
        "FIRST_QUARTILE",
        "SECOND_QUARTILE",
        "THIRD_QUARTILE",
        "FOURTH_QUARTILE",
      ].indexOf(d.contributionLevel),
    })),
  );
  for (const repo of repositories.nodes) {
    stats.Repos++;
    stats.Stars += repo.stargazerCount;
    for (const { size, node } of repo.languages.edges)
      langs[node.name] = (langs[node.name] || 0) + size;
  }
  cursor = repositories.pageInfo.hasNextPage
    ? repositories.pageInfo.endCursor
    : null;
} while (cursor);
if (days.length < 365 || days.some((d) => d.level < 0))
  throw Error("Invalid calendar");
mkdirSync("profile/data", { recursive: true });
writeFileSync(
  "profile/data/github.json",
  JSON.stringify({ days, stats, langs }),
);
