"""What the public pages say about each skill (audit Batch 5, 23 Dec 2026). Used by skill_pages.py and compose.py.
   SLUG   the address of the skill page: /learn/skills/<slug>/ (app.js has the same list for share links; check.js compares them)
   TRY    the card that can be answered on the skill page: an easy choice, check or output card with a short reason
   IV10   10 of the reviewed Interview Prep questions, easy ones first (concept and scenario questions; they need no code to make sense)
   NEXT   3 skills that fit well after or next to this one, and why. No promises about jobs or salaries."""
import json, pathlib, re, subprocess

S = pathlib.Path(__file__).parent
REPO = S.parent.parent
SITE = "https://kramavriddhi.com"

SLUG = {"py": "python", "az": "azure-data-engineering", "de": "data-engineering", "snow": "snowflake", "aws": "aws",
        "gcp": "google-cloud", "git": "git", "lx": "linux", "rh": "red-hat", "sql": "sql", "pbi": "power-bi",
        "dk": "docker", "k8s": "kubernetes", "ans": "ansible", "ops": "devops-ci-cd"}

TRY = {"py": "py.b.01.8", "az": "az.b.01.7", "de": "de.b.03.3", "snow": "snow.b.02.2", "aws": "aws.b.02.4", "gcp": "gcp.b.01.3",
       "git": "git.b.02.2", "lx": "lx.b.01.5", "rh": "rh.b.02.2", "sql": "sql.b.02.3", "pbi": "pbi.b.01.3", "dk": "dk.b.02.3",
       "k8s": "k8s.b.02.6", "ans": "ans.b.01.8", "ops": "ops.b.03.2"}

IV10 = {"py": "01 04 06 08 10 11 12 13 20 23", "sql": "01 03 06 07 11 12 13 14 19 20", "lx": "01 02 03 05 07 08 12 15 19 21",
        "az": "01 02 03 04 05 11 13 17 18 19", "aws": "01 02 03 06 08 10 11 12 16 22", "de": "01 02 04 05 06 11 13 14 19 23",
        "git": "01 02 03 05 08 11 13 14 19 20", "pbi": "01 02 03 04 07 11 12 13 14 22", "dk": "01 02 03 04 06 07 11 12 14 19",
        "k8s": "01 02 03 04 11 12 13 14 19 22", "ops": "01 02 04 06 08 12 14 19 20 21"}

NEXT = {
    "py": [("sql", "Read and combine the data your Python programs work with."), ("git", "Save every version of your code and share it."), ("lx", "Run your scripts on a server.")],
    "sql": [("pbi", "Turn query results into charts and dashboards."), ("py", "Clean and analyse data with code."), ("de", "Learn how data gets into the tables you query.")],
    "az": [("sql", "Check and shape the data your pipelines load."), ("de", "The ideas behind every data pipeline, on any cloud."), ("pbi", "Show your Azure data in reports.")],
    "de": [("sql", "The language used to work with tables."), ("py", "Write your own data pipelines."), ("az", "Build pipelines with Azure Data Factory and Databricks.")],
    "snow": [("sql", "SQL is the main language you use to work in Snowflake."), ("de", "See where a data warehouse fits in the bigger picture."), ("pbi", "Show Snowflake data in reports.")],
    "aws": [("lx", "Work on Linux servers in EC2."), ("dk", "Pack an app so that it runs the same everywhere."), ("ops", "Test and deploy your changes automatically.")],
    "gcp": [("sql", "BigQuery answers questions written in SQL."), ("k8s", "Google Kubernetes Engine is Google's managed Kubernetes service."), ("lx", "Work on Linux VMs in Compute Engine.")],
    "git": [("ops", "Let every push start your tests."), ("lx", "Get comfortable in the terminal."), ("py", "Write code that is worth saving in Git.")],
    "lx": [("git", "Keep your scripts and settings safe, version by version."), ("dk", "Containers use what you know about Linux."), ("ans", "Set up many Linux servers with one command.")],
    "rh": [("ans", "Automate your Red Hat servers."), ("lx", "Practise the everyday Linux commands."), ("k8s", "OpenShift is built on Kubernetes.")],
    "pbi": [("sql", "Pick exactly the data your report needs."), ("py", "Prepare messy files with code."), ("az", "See where big reports get their data from.")],
    "dk": [("k8s", "Run many containers on many machines."), ("lx", "Understand what happens inside a container."), ("ops", "Build and test your images automatically.")],
    "k8s": [("dk", "Learn to build the container images that Kubernetes runs."), ("lx", "Find problems inside a container faster."), ("ops", "Deploy to a cluster from a pipeline.")],
    "ans": [("lx", "Know the commands behind your playbooks."), ("rh", "Manage Red Hat servers with system roles."), ("ops", "Run playbooks from a pipeline.")],
    "ops": [("git", "Most pipelines start when code is pushed to Git."), ("dk", "Package what your pipeline builds."), ("k8s", "Deploy what your pipeline tests.")],
}


def load(*files):
    """window.* of Learn data files, as Python objects: load("tracks") -> {"KV_TRACKS": {...}}"""
    code = "global.window={};process.argv.slice(1).forEach(f=>require(f));process.stdout.write(JSON.stringify(window))"
    out = subprocess.run(["node", "-e", code] + [str(REPO / "learn/daily" / (f + ".js")) for f in files], capture_output=True, text=True, encoding="utf-8", check=True).stdout
    return json.loads(out)


def interview_skills():
    """the skills that have Interview Prep questions, read from app.js"""
    src = (REPO / "learn/daily/app.js").read_text(encoding="utf-8")
    return re.findall(r"'([a-z0-9]+)'", re.search(r"IV_SKILLS = \[([^\]]*)\]", src).group(1))


def crumbs(*trail):
    """breadcrumb markup for Google: (name, path) pairs, the last one is this page"""
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + p} for i, (n, p) in enumerate(trail)]}
