"""Fetch the public calendar and owned non-fork repository totals for the profile."""
import json
import os
import sys
import urllib.request

QUERY = """
query($login: String!, $after: String) {
  user(login: $login) {
    repositories(ownerAffiliations: [OWNER], isFork: false, privacy: PUBLIC, first: 100, after: $after) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes { stargazerCount forkCount }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionCount date } }
      }
    }
  }
}
"""


def fetch(login):
    repos, cursor = [], None
    while True:
        payload = {"query": QUERY, "variables": {"login": login, "after": cursor}}
        req = urllib.request.Request(
            "https://api.github.com/graphql",
            data=json.dumps(payload).encode(),
            headers={"Authorization": "Bearer " + os.environ["GITHUB_TOKEN"],
                     "Content-Type": "application/json", "User-Agent": "profile-city"})
        with urllib.request.urlopen(req, timeout=60) as response:
            result = json.load(response)
        if result.get("errors"):
            raise RuntimeError(result["errors"])
        user = result["data"]["user"]
        page = user["repositories"]
        repos.extend(page["nodes"])
        if not page["pageInfo"]["hasNextPage"]:
            break
        cursor = page["pageInfo"]["endCursor"]
    calendar = user["contributionsCollection"]["contributionCalendar"]
    days = [{"date": d["date"], "count": d["contributionCount"]}
            for w in calendar["weeks"] for d in w["contributionDays"]]
    if sum(d["count"] for d in days) != calendar["totalContributions"]:
        raise ValueError("Incomplete contribution calendar")
    if len(repos) != page["totalCount"]:
        raise ValueError("Incomplete repository list")
    return {"days": days, "repos": len(repos),
            "stars": sum(r["stargazerCount"] for r in repos),
            "forks": sum(r["forkCount"] for r in repos)}


if __name__ == "__main__":
    json.dump(fetch(sys.argv[1]), sys.stdout)
