#!/usr/bin/env python3
"""Builds assets/stats.svg and the 'currently working on' list in the profile README."""
import collections, datetime as dt, json, os, re, urllib.request
from html import escape
from pathlib import Path

USER = "jalisa2106"
BOT = ("chore(tracker)", "chore(profile)")
START, END = "<!--ACTIVE_START-->", "<!--ACTIVE_END-->"

def gql(query, **variables):
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=json.dumps({"query": query, "variables": variables}).encode(),
        headers={"Authorization": f"Bearer {os.environ['GH_TOKEN']}", "User-Agent": USER})
    with urllib.request.urlopen(req, timeout=30) as r:
        body = json.load(r)
    if body.get("errors"):   # fail loudly rather than publish wrong numbers
        raise SystemExit(body["errors"])
    return body["data"]

REPOS = """query($login:String!,$after:String){ user(login:$login){ id
 repositories(first:50,after:$after,
   affiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER],
   ownerAffiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER]){
  pageInfo{hasNextPage endCursor}
  nodes{ id name url isPrivate isFork primaryLanguage{name}
   parent{ id name url isPrivate primaryLanguage{name} } }}}}"""

MERGED = """query($login:String!,$after:String){ user(login:$login){
 pullRequests(first:100,after:$after,states:MERGED){
  pageInfo{hasNextPage endCursor}
  nodes{ repository{ id name url isPrivate isFork primaryLanguage{name} }}}}}"""

HISTORY = """query($repo:ID!,$me:ID!,$after:String){ node(id:$repo){ ... on Repository{
 defaultBranchRef{ target{ ... on Commit{ history(first:100,after:$after,author:{id:$me}){
  pageInfo{hasNextPage endCursor} nodes{oid messageHeadline committedDate}}}}}}}}"""

def resolve_forks(repos):
    """Swap each fork for its parent, so only merged work is counted."""
    found = {}
    for r in repos:
        target = r.get("parent") if r.get("isFork") else r
        if target:
            found[target["id"]] = target
    return list(found.values())

def collect():
    repos, after = [], None
    while True:
        u = gql(REPOS, login=USER, after=after)["user"]
        repos += u["repositories"]["nodes"]
        page = u["repositories"]["pageInfo"]
        if not page["hasNextPage"]:
            break
        after = page["endCursor"]
    repos = resolve_forks(repos)
    # Upstream repos that merged your pull requests count too
    after = None
    while True:
        prs = gql(MERGED, login=USER, after=after)["user"]["pullRequests"]
        repos += [n["repository"] for n in prs["nodes"]]
        if not prs["pageInfo"]["hasNextPage"]:
            break
        after = prs["pageInfo"]["endCursor"]
    # Commits that exist only in a fork don't count on GitHub, so skip forks
    repos = list({r["id"]: r for r in repos if not r["isFork"]}.values())
    seen = set()
    for repo in repos:
        repo["dates"], after = [], None
        while True:
            ref = gql(HISTORY, repo=repo["id"], me=u["id"], after=after)["node"]["defaultBranchRef"]
            if not ref:
                break
            h = ref["target"]["history"]
            for c in h["nodes"]:
                if c["oid"] not in seen and not c["messageHeadline"].startswith(BOT):
                    seen.add(c["oid"])
                    repo["dates"].append(c["committedDate"][:10])
            if not h["pageInfo"]["hasNextPage"]:
                break
            after = h["pageInfo"]["endCursor"]
    return repos

def render(repos, today):
    def since(days):
        cut = (today - dt.timedelta(days=days)).isoformat()
        return sum(d >= cut for r in repos for d in r["dates"])
    mine = [r for r in repos if r["dates"]]
    langs = collections.Counter(r["primaryLanguage"]["name"] for r in mine if r["primaryLanguage"])
    cells = [("Total commits", sum(len(r["dates"]) for r in mine)),
             ("Last 30 days", since(30)), ("Last 7 days", since(7)),
             ("Repos contributed to", len(mine))]
    body = "".join(
        f'<text x="{75 + i*150}" y="68" class="n">{v}</text>'
        f'<text x="{75 + i*150}" y="92" class="l">{k}</text>' for i, (k, v) in enumerate(cells))
    top = escape(" · ".join(n for n, _ in langs.most_common(5)))
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="140" viewBox="0 0 600 140">'
           '<style>text{font-family:Segoe UI,Ubuntu,sans-serif;text-anchor:middle}'
           '.n{font-size:30px;font-weight:700;fill:#61dafb}.l{font-size:13px;fill:#c9d1d9}</style>'
           f'<rect width="600" height="140" rx="10" fill="#0d1117"/>{body}'
           f'<text x="300" y="122" class="l">{top}</text></svg>\n')
    cut = (today - dt.timedelta(days=14)).isoformat()
    # Private repo names are never printed
    active = sorted((r for r in mine if not r["isPrivate"] and r["name"] != USER
                     and max(r["dates"]) >= cut), key=lambda r: max(r["dates"]), reverse=True)[:5]
    lines = [f"- [{r['name']}]({r['url']}), last commit {max(r['dates'])}" for r in active]
    return svg, "\n".join(lines) or "- No public commits in the last 14 days."

def main():
    svg, active = render(collect(), dt.datetime.now(dt.timezone.utc).date())
    Path("assets").mkdir(exist_ok=True)
    Path("assets/stats.svg").write_text(svg, encoding="utf-8")
    readme = Path("README.md")
    text = readme.read_text(encoding="utf-8")
    block = f"{START}\n{active}\n{END}"
    readme.write_text(re.sub(f"{START}.*?{END}", lambda _: block, text, flags=re.S), encoding="utf-8")

if __name__ == "__main__":
    main()
