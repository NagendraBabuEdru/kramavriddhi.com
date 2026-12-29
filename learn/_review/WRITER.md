# Kramavriddhi Learn — Card writer brief

> **Owner decision (30 Nov 2026): English first.** New cards are English only; no Telugu translation of new lesson cards. Telugu only for fun content (memes, games, Chiku).

Read `REVIEWER.md` (same folder) section 2 for the product and section 3 for the quality bar: an expert reviewer checks every card you write against it.

## Output
ONE file (path given in your task):
```js
module.exports = {
  'aws.b.01': [ /* cards */ ],
  ...
};
```
Plain JavaScript object literals; double quotes for strings that contain a single quote. No other code.

A whole new unit in a skill that is live already (audit Batch 6): `'sql.b.05': { title: 'IN, BETWEEN and LIKE', level: 'b', after: 'sql.b.04', link: ['PostgreSQL', 'Pattern matching', 'https://...'], cards: [ /* cards */ ] }`. The id takes the next free number of the skill, `after` is the unit it follows in the path, `link` is its official page (the name says what stands at the top of that page). Use only commands that earlier units have taught, or explain them on the card.

## Each unit (in this order inside its array)
1. Exactly **one `learn` card first** (the units are new and empty).
2. Practice cards so the unit has **6 to 8 non-checkpoint cards in total** (aim for 7), using at least 3 different types.
3. Exactly **2 `check` cards last** covering the whole unit.
4. Each skill needs **at least two mini games** (`pipe` or `indent`) across its units.

## Card formats
- `{ t: 'learn', title, body, code?, lang? }` — body 2–3 short sentences, `backticks` for commands/code, **bold** for key words; code 1–5 lines.
- `{ t: 'choice', q, a, w: [3 wrong], why }`
- `{ t: 'output', q?, code, lang, a, w, why }` — only when the output is certain (SQL that runs the same in SQLite, or shown in official docs). `q` shows above the code: use it for table rows or a special condition, and leave it out when it would only say "What does this print?".
- `{ t: 'bug', q, code: [lines], lang, bad: 0-based index, why, fix: "corrected line" }` — exactly one wrong line; question says what goes wrong.
- `{ t: 'order', q, items: [3–5 items in the CORRECT order], why }`
- `{ t: 'pipe', q, steps: [[GLYPH, name], ...] (3–5; glyph max 4 capital letters; first step may add 'src' as 3rd item), extra: [[GLYPH, name]] (exactly 1 block that does not belong), why }`
- `{ t: 'indent', step: 2, q, lang: 'yaml' | 'k8s' | 'ci' | 'compose', lines: [[spaces, text], ...] (the CORRECT indentation), why }`
- `{ t: 'check', q, a, w, why }` or with `code` + `lang`.

`lang`: `'shell'` (aws / gcloud / bq / dnf / systemctl / firewall-cmd / oc / podman commands), `'sql'` (Snowflake, BigQuery, generic SQL), `'yaml'`, `'k8s'` (Kubernetes / OpenShift manifests), `'python'`.

## Rules
- `a` not in `w`; the 3 `w` different, believable beginner mistakes, none "also right". All 4 options look alike: the answer is never the only one in `backticks`, or the only one without them. The screen hides the backticks: `code` inside a sentence gets a light box (none if the box would point at one option), a whole command is plain. If the backticks are part of the code itself (a quoted SQL name), add `raw: 1` to the card.
- **Code width:** at most 33 signs in a line, 27 in a `bug` or `indent` card (the spaces in front count), so nobody has to scroll sideways on a 360 px phone. A table is one comment line per row: `-- students: name, marks` / `-- Asha, 80` / `-- Ravi, NULL`.
- When a card with several outputs or a `cmd` card has more than one right order, the question must fix the order. In `cmd` cards the app accepts option groups in any order after the first option.
- `why`: 1–2 short sentences that teach (and name the common mistake).
- Simple English. Indian context welcome (Asha, Ravi, Lakshmi; Guntur, Pune; ₹).
- **Facts exactly as in the official docs.** Put `src: "official page URL"` on every card that states a checkable fact (the reviewer opens them). No made-up flags or output. **No prices, quotas, free-tier amounts or limits** (they change). No preview features.
- Safety: never real secrets; mention stopping unused resources where natural.
- **SQL that is plain/portable** (SELECT, WHERE, GROUP BY, JOIN…): add `verify: { setup: "CREATE TABLE …; INSERT …;", query: "…", rows: [[…]] }` so we can run it in SQLite. Snowflake/BigQuery-only statements (COPY INTO, CREATE WAREHOUSE, UNDROP, Time Travel AT/BEFORE…) are concept cards with `src`.
- Every YAML (learn code, indent lines, bug code after `fix`) must be valid YAML.

## Check a draft before the reviewer sees it (tools in `learn/_src/draft/`, 27 Dec 2026)
1. `node learn/_src/draft/lint.js <drafts.js>`: the format rules above.
2. `python learn/_src/draft/run.py <drafts.js>`: runs the SQL cards in SQLite and the shell cards in bash; the answer on the card must be the real result, and no wrong option may be. What to write into `verify` stands at the top of that file. It also reads every YAML and shell text (PyYAML, `bash -n`). Then `python learn/_src/draft/srcs.py <drafts.js>` opens every official page that the draft names.
3. Copy `learn/` and `assets/` to a scratch folder, merge the draft there with `merge_cards.js`, run `stamp.py`, then `node learn/_src/draft/pics.js <that folder> <pictures> 360 light en 1` and `sheet.py`: look at every card once, answered, in light and dark.
4. Send whole cards (all fields) to the content reviewer. After the last fix run 1 and 2 again, give each unit `since` (the day it goes live), merge for real, add the lines to `learn/daily/links.js`, and run `link_check.py`, `stamp.py`, `check.js` and `newunits_test.js`.

## Units (Basic level) and what to teach
**Data Engineering (`de`, vendor-neutral)**
- de.b.01 What a data engineer does — moves data from sources to where people use it; pipelines; sources (apps, files, APIs); consumers (analysts, dashboards, ML); data engineer vs data analyst vs data scientist.
- de.b.02 ETL vs ELT — extract, transform, load; ELT loads raw first and transforms inside the warehouse; when each fits.
- de.b.03 Batch vs streaming — scheduled chunks vs continuous events; latency; examples (nightly sales vs card fraud alerts).
- de.b.04 Warehouse, lake and lakehouse — structured tables for analytics vs raw files of any type vs lake files with table features (e.g. Delta, Iceberg); schema-on-write vs schema-on-read.
- de.b.05 Data modelling: star schema — fact table (events, numbers) and dimension tables (who/what/where/when); keys; why stars make reports simple and fast.
- de.b.06 Pipelines and scheduling — steps with dependencies (a DAG), schedules, retries, idempotent re-runs, alerts on failure; Apache Airflow as a common scheduler.

**Snowflake (`snow`)**
- snow.b.01 What Snowflake is — cloud data platform; storage and compute are separate; runs on AWS, Azure or Google Cloud; SQL.
- snow.b.02 Virtual warehouses — compute clusters that run queries; sizes; auto-suspend and auto-resume save cost; a warehouse is not where data is stored.
- snow.b.03 Databases, schemas and tables — object hierarchy `database.schema.table`; `CREATE DATABASE/SCHEMA/TABLE`; `USE`.
- snow.b.04 Loading data: stages and COPY INTO — internal/external stages, `PUT` (to an internal stage, from SnowSQL), `COPY INTO table FROM @stage`, file formats (CSV, JSON, Parquet).
- snow.b.05 Querying with SQL — SELECT, WHERE, ORDER BY, LIMIT, GROUP BY on Snowflake tables; fully qualified names; result cache idea (keep simple).
- snow.b.06 Time Travel and cloning — query past data with `AT`/`BEFORE`, `UNDROP TABLE`, zero-copy `CLONE` (no data copied at first).

**AWS (`aws`)**
- aws.b.01 Cloud, regions and Availability Zones — on-demand resources, pay for use; Regions contain multiple isolated AZs; choose a Region near users (e.g. Mumbai `ap-south-1`); some services are global (IAM).
- aws.b.02 IAM: users, groups and roles — root user (protect with MFA, don't use daily); users, groups, policies; roles for services/apps (temporary credentials); least privilege.
- aws.b.03 EC2: virtual servers — instances, AMI, instance type, key pair, security group (virtual firewall), stop vs terminate.
- aws.b.04 S3: storage — buckets and objects, keys, globally unique bucket names, Block Public Access, storage classes idea, `aws s3 cp`, `aws s3 ls`.
- aws.b.05 VPC: networking basics — VPC, subnets (public/private), internet gateway, route tables, security groups vs network ACLs (stateful vs stateless).
- aws.b.06 Billing and Free Tier safety — pay-as-you-go, AWS Budgets and billing alerts, stop/terminate unused resources, tags for cost; never share access keys; no amounts.

**Google Cloud (`gcp`)**
- gcp.b.01 Projects, regions and zones — everything lives in a project (ID, number, billing account); regions and zones; resource hierarchy (organization, folders, projects).
- gcp.b.02 IAM roles — principals, roles (basic, predefined, custom), grant on a resource; least privilege; service accounts.
- gcp.b.03 Compute Engine VMs — instances, machine types, images, zones, stop vs delete, firewall rules allow traffic; `gcloud compute instances create/list`.
- gcp.b.04 Cloud Storage buckets — buckets and objects, globally unique names, locations, storage classes idea, `gcloud storage cp` / `gcloud storage ls`, public access prevention.
- gcp.b.05 BigQuery basics — serverless data warehouse; datasets and tables `project.dataset.table`; standard SQL; pay attention to data scanned (select only needed columns; preview instead of SELECT *).
- gcp.b.06 Billing and budgets — billing account linked to projects, budgets and alerts, delete/stop unused resources, shut down a project.

**Red Hat (`rh`)**
- rh.b.01 RHEL and other Linux — RHEL is an enterprise Linux with subscription and support; related: Fedora (upstream), CentOS Stream; same Linux basics apply; `cat /etc/redhat-release` / `/etc/os-release`.
- rh.b.02 Packages with dnf — `dnf install/remove/update/search/info`, repositories, `dnf list installed`, why `sudo`; yum is the older name.
- rh.b.03 Services with systemctl — `systemctl start/stop/restart/status/enable/disable`, `enable --now`, units.
- rh.b.04 Firewall with firewalld — `firewall-cmd --state`, zones, `--add-service=http`, `--add-port=8080/tcp`, `--permanent` + `--reload`, `--list-all`.
- rh.b.05 SELinux basics — modes enforcing/permissive/disabled, `getenforce`, `setenforce 0` is temporary, labels/contexts `ls -Z`, don't disable it to "fix" problems; `restorecon`.
- rh.b.06 OpenShift: what it is — Red Hat's Kubernetes platform; projects (namespaces with more), `oc` CLI (`oc login`, `oc new-project`, `oc get pods`), web console, Routes expose apps.

## Units (Intermediate `i` and Advanced `a` levels): AWS and Google Cloud
Learners finished all Basic units of the same skill first; build on them. Intermediate = can do real tasks; Advanced = designs and production habits. Same card rules; `shell` for `aws` / `gcloud` / `bq` / `kubectl` / `terraform` commands, `yaml` for CloudFormation YAML, `k8s` for Kubernetes manifests, `text` for HCL (Terraform) or JSON policies.

**AWS (`aws`)**
- aws.i.07 RDS databases — managed relational DB (MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Aurora); AWS handles patching/backups; Multi-AZ (standby for failover) vs read replicas (scale reads); automated backups and snapshots; keep it in a private subnet; endpoint to connect.
- aws.i.08 Lambda (serverless) — run code without servers; triggers/events (S3 upload, API Gateway, schedule via EventBridge); handler function; pay per request and duration (no amounts); timeout and memory settings; execution role for permissions; stateless.
- aws.i.09 CloudWatch monitoring — metrics, alarms (alarm → SNS email), logs (log groups, log streams), dashboards; Lambda writes logs to CloudWatch Logs; CloudTrail records API calls (who did what) vs CloudWatch (how it performs).
- aws.i.10 Load balancers and Auto Scaling — Elastic Load Balancing: Application Load Balancer (HTTP/HTTPS, path rules) vs Network Load Balancer (TCP/UDP); target groups and health checks; Auto Scaling group (min/desired/max, launch template, scale out/in); spread across AZs.
- aws.i.11 AWS CLI — `aws configure` (profile, Region), `aws sts get-caller-identity`, `aws ec2 describe-instances`, `aws s3 sync`, `--region`, `--profile`, `--output table/json`, `--query`; never paste access keys in code; prefer roles / IAM Identity Center.
- aws.i.12 Data on AWS: Glue, Athena, Redshift — S3 as a data lake; Glue Data Catalog and crawlers, Glue ETL jobs; Athena runs SQL on files in S3 (pay per data scanned, partitions and columnar Parquet scan less); Redshift data warehouse; Kinesis for streams (one card).
- aws.a.13 CloudFormation — infrastructure as code; template (YAML/JSON), `Resources` (required), `Parameters`, `Outputs`; stack; change sets to preview; drift detection; delete the stack to remove all resources; `!Ref`, `!GetAtt`.
- aws.a.14 EKS (Kubernetes on AWS) — managed Kubernetes control plane; node groups / Fargate; `aws eks update-kubeconfig`, `kubectl get nodes`; ECR for images; IAM roles for service accounts / Pod Identity (one card); delete clusters after practice.
- aws.a.15 Security best practices — least privilege policies (JSON: Effect, Action, Resource), MFA, no long-term keys, roles; encryption with KMS; S3 Block Public Access; CloudTrail on; GuardDuty threat detection; Security Hub; Secrets Manager for secrets; shared responsibility model.
- aws.a.16 Well-Architected Framework — the six pillars: operational excellence, security, reliability, performance efficiency, cost optimization, sustainability; Well-Architected Tool reviews; examples per pillar.

**Google Cloud (`gcp`)**
- gcp.i.07 VPC networks and firewall rules — global VPC, regional subnets, auto vs custom mode, firewall rules (direction, priority, targets via network tags or service accounts, implied deny ingress / allow egress), Cloud NAT for private VMs, `gcloud compute firewall-rules create`.
- gcp.i.08 Cloud Run — run containers serverless; services vs jobs; `gcloud run deploy --source .` or `--image`; scales to zero; revisions and traffic split; `--allow-unauthenticated` makes it public (warn); container must listen on `PORT`.
- gcp.i.09 Cloud SQL — managed MySQL, PostgreSQL, SQL Server; high availability (regional) vs read replicas; automated backups; private IP; Cloud SQL Auth Proxy / connectors; stop instance when not in use.
- gcp.i.10 Pub/Sub — topics, subscriptions, publishers, subscribers; pull vs push; ack; at-least-once delivery (handle duplicates); decouple services; `gcloud pubsub topics create`, `subscriptions create`.
- gcp.i.11 Dataflow — managed Apache Beam; batch and streaming pipelines; PCollections and transforms; templates; autoscaling workers; typical flow Pub/Sub → Dataflow → BigQuery; stop/drain jobs.
- gcp.i.12 gcloud CLI — `gcloud init`, `gcloud auth login`, `gcloud config set project`, `gcloud config list`, configurations, `--format`, `--filter`, `gcloud services enable`, `gcloud components`; `bq` and `gcloud storage` siblings; Cloud Shell.
- gcp.a.13 GKE (Kubernetes on Google Cloud) — Autopilot vs Standard; `gcloud container clusters create-auto`, `get-credentials`; `kubectl apply`; Artifact Registry for images; Workload Identity Federation for GKE; delete clusters after practice.
- gcp.a.14 Terraform on Google Cloud — HCL, `provider "google"`, `resource`, `terraform init/plan/apply/destroy`, state file (store remotely in a Cloud Storage bucket, never commit), variables; plan before apply.
- gcp.a.15 Security and organization policies — resource hierarchy inheritance of IAM; organization policy constraints (e.g. restrict public IPs, domain-restricted sharing); avoid service account keys; Secret Manager; Cloud Audit Logs; VPC Service Controls (one card); Security Command Center.

## Units (Intermediate `i` level): Data Engineering, Snowflake, Red Hat
Learners finished all Basic units of the same skill. Same card rules. Data Engineering: `sql` for SQL, `python` for PySpark/Airflow Python, `yaml` only for YAML. Snowflake: `sql`. Red Hat: `shell`, `k8s` for OpenShift manifests.

**Data Engineering (`de`)** — tool-neutral concepts first, tools named where standard (cite airflow.apache.org, spark.apache.org, parquet.apache.org, iceberg/delta docs only when needed)
- de.i.07 Data quality checks — not-null, unique, accepted values, referential (foreign key) checks, row counts vs source, freshness; fail the pipeline or quarantine bad rows; check early (before loading the warehouse). SQL checks with `verify`.
- de.i.08 Incremental loads and CDC — full vs incremental load; watermark column (e.g. `updated_at`) and saving the last value; upsert/MERGE; change data capture reads the database log (inserts, updates, deletes); deletes are missed by a simple watermark; idempotent reruns.
- de.i.09 Partitioning and file formats — CSV vs JSON vs Parquet (columnar, compressed, schema) vs Avro (row, good for streams); partition by date folders (`dt=2026-11-24/`); partition pruning reads less; too many small files is slow; pick a column queries filter on.
- de.i.10 Orchestration with Airflow — DAG, task, operator, schedule, dependencies `a >> b`, retries, backfill / catchup, idempotent tasks; Airflow schedules and watches, it should not do heavy data processing itself. Python DAG code must match the current Airflow 3 docs (`from airflow.sdk import DAG`, `schedule=`); mention that Airflow 2 used `from airflow import DAG`.
- de.i.11 Slowly changing dimensions — SCD Type 1 (overwrite, no history) vs Type 2 (new row with valid_from / valid_to / is_current); surrogate keys; fact rows join to the version valid at that time; Type 2 for history like a customer's city.
- de.i.12 Spark basics — distributed processing, driver and executors, DataFrame, lazy transformations vs actions (`count()`, `show()`, `write`), partitions, PySpark `spark.read.parquet`, `filter`, `groupBy().agg()`; shuffle is expensive.

**Snowflake (`snow`)** — cite docs.snowflake.com only
- snow.i.07 Roles and access control — RBAC: privileges granted to roles, roles granted to users; system roles ACCOUNTADMIN, SECURITYADMIN, SYSADMIN, USERADMIN, PUBLIC; `GRANT USAGE ON WAREHOUSE`, `GRANT SELECT ON TABLE ... TO ROLE`, `USE ROLE`; role hierarchy; don't use ACCOUNTADMIN for daily work.
- snow.i.08 Semi-structured data (VARIANT) — load JSON into a VARIANT column; path syntax `col:customer.name`, cast with `::string`; `FLATTEN` with `LATERAL` for arrays; `PARSE_JSON`.
- snow.i.09 Snowpipe — continuous loading of files from a stage as they arrive; `CREATE PIPE ... AS COPY INTO`; auto-ingest with cloud event notifications; serverless (no warehouse of yours); vs bulk COPY INTO on a schedule.
- snow.i.10 Streams and tasks — a stream records changes (inserts, updates, deletes) on a table (`METADATA$ACTION`); a task runs SQL on a schedule (`SCHEDULE`) or after another task; tasks start suspended → `ALTER TASK ... RESUME`; stream + task + MERGE = simple incremental pipeline.
- snow.i.11 Performance and caching — result cache (same query, unchanged data), warehouse (local disk) cache, micro-partitions and pruning, clustering keys for very large tables, Query Profile; scale up (bigger size) for complex queries vs scale out (multi-cluster) for many users.
- snow.i.12 Cost control — credits used by warehouses while running; AUTO_SUSPEND and AUTO_RESUME; right-size warehouses; resource monitors (notify / suspend at a quota); serverless features also use credits; no prices.

**Red Hat (`rh`)** — cite docs.redhat.com (RHEL 10; since Dec 2026 without `/html/` in the address) and docs.openshift.com / docs.redhat.com OpenShift
- rh.i.07 Users, groups and sudo — `useradd`, `passwd`, `usermod -aG wheel`, `groupadd`, `id`; /etc/passwd vs /etc/shadow; the `wheel` group gets sudo on RHEL; `visudo`; avoid logging in as root.
- rh.i.08 Storage: LVM and file systems — physical volume → volume group → logical volume (`pvcreate`, `vgcreate`, `lvcreate`); `mkfs.xfs` (XFS is the RHEL default); mount and `/etc/fstab` (use UUID); `lvextend -r` to grow; `lsblk`, `df -h`.
- rh.i.09 Logs with journalctl — systemd journal; `journalctl -u sshd`, `-f`, `-p err`, `--since`, `-b`; persistent journal (`/var/log/journal`); rsyslog and /var/log/messages also exist.
- rh.i.10 Podman containers — daemonless, rootless; `podman run -d -p 8080:80`, `podman ps`, `podman logs`, `podman images`; UBI images from registry.access.redhat.com; Docker-compatible commands; run as a systemd service (Quadlet, one card).
- rh.i.11 OpenShift projects and the oc CLI — `oc login`, `oc new-project`, `oc project`, `oc get pods`, `oc logs`, `oc describe`; a project is a Kubernetes namespace with extra features; web console; `oc` vs `kubectl`.
- rh.i.12 Deploying an app on OpenShift — `oc new-app` (from image or Git source, Source-to-Image), Deployment, Service, Route to expose (`oc expose service`), scale with `oc scale`; containers run as a random non-root user by default (restricted SCC).

## Units (Advanced `a` level): Python, SQL, Git, Linux
Learners finished Basic and Intermediate of the same skill. Still simple English, but real-job depth. Same card rules.
Exception: `sql.a.12` already has 2 cards (learn + choice about fact vs dimension), so add **no learn card** there, only 4–6 practice cards (not repeating that question) + 2 checks.

**Verification (required, we run it):**
- **Python** `output` / `check` cards with `code`: a complete program that runs on Python 3.11 and prints EXACTLY `a` ("\n" between lines). Standard library only, except py.a.27 may `import pandas` (we have pandas 3.0). pandas cards: print scalars or `.tolist()` / `int(...)` values, **never print a whole DataFrame/Series or a dtype** (the text layout changes between versions). No `input()`, network, randomness, dates/times, or set/dict order that could vary. `bug` cards must crash exactly on line `bad`+1 with the error the question names. `indent` cards must run when correctly indented (`step: 4`, `lang: 'python'`).
- **pytest is not installed here**: py.a.25 test code goes in `learn`, `choice`, `bug` (with `fix`, no run) or `order` cards, not `output` cards. Facts from docs.pytest.org.
- **asyncio** output cards are fine (stdlib) if the printed order is certain.
- **SQL**: SQLite 3.42 (window functions and CTEs work). Every result question gets `verify: { setup, query, rows }`; the shown `code` must be the same query, with the table rows in `--` comment lines first matching `setup`. `EXPLAIN QUERY PLAN` text differs by version: concept cards only. CREATE INDEX syntax is fine to show.
- **Git / Linux** cards that show command output: `verify: { sh, expect }` (bash + git in an empty temp folder; git user is set; LC_ALL=C). For `crontab`, `journalctl`, `ssh`, `systemctl`, `top`, `ssh-keygen` output and anything machine-dependent: concept cards (cite the man page), never invented output.

**Python (`py`)** — cite docs.python.org/3, docs.pytest.org, pandas.pydata.org
- py.a.21 Iterators and generators — iterable vs iterator, `iter()` / `next()`, `StopIteration`, `yield`, generator functions are lazy and single-use, generator expressions `(x*x for x in ...)`, memory saving for big files, `yield from`.
- py.a.22 Decorators — functions are objects, inner functions and closures, a decorator wraps a function (`@timer`), `*args, **kwargs` in the wrapper, `functools.wraps` keeps the name, decorators with arguments (one card), stacking order.
- py.a.23 Context managers — `with open(...)` closes even on error, `__enter__` / `__exit__`, `contextlib.contextmanager` with `yield`, `try/finally` equivalent, several managers in one `with`, `contextlib.suppress`.
- py.a.24 Type hints — `def f(x: int) -> str`, hints are not checked at runtime (Python runs anyway), `list[int]`, `dict[str, int]`, `X | None` (3.10+), `Optional`, type checkers like mypy, `dataclasses` with hints (one card).
- py.a.25 Testing with pytest — test files `test_*.py`, functions `test_*`, plain `assert`, run `pytest`, `pytest.raises`, fixtures, `@pytest.mark.parametrize`, arrange–act–assert, test one behaviour per test.
- py.a.26 Async basics — `async def`, `await`, `asyncio.run(main())`, coroutines do nothing until awaited, `asyncio.gather` for many waits at once, `asyncio.sleep` vs `time.sleep` (blocks the loop), async helps with waiting (network/files), not CPU work.
- py.a.27 pandas for data — `pd.DataFrame`, `read_csv`, `df["col"]`, `df[df["marks"] > 50]`, `groupby().sum()` / `.mean()`, `len(df)`, `.shape`, missing values `isna()` / `fillna()`, `merge`; prefer vectorised operations over loops.
- py.a.28 Project structure and packaging — modules and packages, `if __name__ == "__main__":`, virtual environments `python -m venv .venv`, `pip install -r requirements.txt`, `pyproject.toml`, `src/` layout, never commit `.venv` or secrets (`.gitignore`).

**SQL (`sql`)** — portable SQL, run in SQLite
- sql.a.09 Window functions — `OVER()`, `PARTITION BY`, `ORDER BY` inside OVER, `ROW_NUMBER()` vs `RANK()` vs `DENSE_RANK()` (ties), running total `SUM() OVER (ORDER BY ...)`, `LAG()` / `LEAD()`; window functions keep every row (unlike GROUP BY); top-N per group.
- sql.a.10 CTEs — `WITH name AS (...)`, several CTEs separated by commas, readability over nested subqueries, using a CTE twice, recursive CTE `WITH RECURSIVE` (one simple card: numbers 1–5 or an org chart).
- sql.a.11 Indexes and performance — an index is like a book's index (faster lookups, slower writes, extra space), `CREATE INDEX idx ON t(col)`, composite index column order (leftmost), `SELECT *` vs needed columns, functions on an indexed column can stop the index being used, `EXPLAIN` exists (concept), don't index everything.
- sql.a.12 Star schema modelling — grain of the fact table (one row per what?), surrogate keys, date dimension, joining fact to dimensions for a report (`verify`), measures vs attributes, snowflake schema vs star (one card).

**Git (`git`)** — cite git-scm.com/docs
- git.a.09 Rebase — `git rebase main` replays your commits on top, linear history vs merge commit, conflicts during rebase (`git rebase --continue` / `--abort`), **never rebase commits others already pulled** (shared/pushed), interactive rebase `-i` to squash (concept), `git pull --rebase`.
- git.a.10 Stash — `git stash` (or `git stash push -m "msg"`), `git stash list`, `pop` vs `apply`, `git stash drop`, untracked files need `-u`, stash before switching branches.
- git.a.11 Revert vs reset — `git revert <commit>` makes a new undo commit (safe for shared history), `git reset --soft` / `--mixed` (default) / `--hard` (loses changes), `git reflog` to recover, `git restore` for files.
- git.a.12 Tags and releases — lightweight vs annotated tags (`git tag -a v1.0 -m`), `git tag` lists, tags are not pushed by default (`git push origin v1.0` or `--tags`), semantic versioning MAJOR.MINOR.PATCH, checkout a tag (detached HEAD).
- git.a.13 Team workflows — feature branches, pull requests and code review, protected main, GitHub flow (branch → PR → review → merge → deploy), trunk-based (short-lived branches), keep PRs small, `.gitignore` and no secrets, `git blame` / `git log --oneline --graph`.

**Linux (`lx`)** — cite man7.org man pages
- lx.a.10 cron — `crontab -e`, `crontab -l`, the 5 fields (minute hour day-of-month month day-of-week), `*/15`, examples (`0 2 * * *` = 2 AM daily), use full paths, cron has a small PATH and no terminal, redirect output to a log `>> /var/log/job.log 2>&1`, systemd timers exist as an alternative (one card).
- lx.a.11 Logs and journalctl — `/var/log/`, `tail -f`, `grep -i error`, `journalctl -u nginx`, `-f`, `--since "1 hour ago"`, `-p err`, `-b` (this boot), log rotation (`logrotate`), `less +F`. `grep`/`tail` output cards with `verify`.
- lx.a.12 SSH keys — key pair: private key stays secret, public key goes to the server's `~/.ssh/authorized_keys`, `ssh-keygen -t ed25519`, `ssh-copy-id user@host`, permissions `chmod 600` private key and `700 ~/.ssh`, `~/.ssh/config` Host alias, disable password login (`PasswordAuthentication no`) only after keys work.
- lx.a.13 Troubleshooting a slow server — a calm order: `uptime` (load average), `top` / `htop` (CPU, memory), `free -h`, `df -h` (full disk), `du -sh *` to find big folders, `ps aux --sort=-%mem`, logs; one change at a time. `du`/`df`-style cards only as concepts unless the output is certain.

## Units (Advanced `a` level): Docker, Kubernetes, Ansible, DevOps
Learners finished Basic and Intermediate of the same skill. Simple English, real-job depth. Same card rules.
`lang`: `'docker'` (Dockerfile), `'compose'` (compose.yaml), `'k8s'` (Kubernetes manifests, Helm values), `'yaml'` (Ansible), `'ci'` (GitHub Actions), `'shell'` (docker / kubectl / helm / ansible / az / terraform commands), `'ini'` (Ansible inventory). Terraform HCL: show it with `lang: 'shell'` only in `learn` cards (1–5 lines), no HCL bug/indent cards.
**Checks we run:** every YAML (learn code, indent lines, bug code after `fix`, Helm values) must parse with PyYAML; Helm *templates* with `{{ }}` are not YAML: only in `learn` cards, quoted, or as `choice` text. No printed command output unless it is in the official docs word for word: no invented `kubectl get` tables or `docker images` sizes. No version numbers that change (latest Helm/K8s/Ansible versions), no prices.

**Docker (`dk`)** — cite docs.docker.com
- dk.a.08 Multi-stage builds — several `FROM` lines, `FROM golang AS build` / `FROM node:22 AS build`, `COPY --from=build`, the final stage holds only what runs (no compilers), smaller and safer images, `--target` to build one stage, build cache and layer order (copy dependency files first).
- dk.a.09 Image size and security — slim / alpine / distroless bases, `.dockerignore`, fewer layers and cleaning package caches in the same `RUN`, run as non-root (`USER`), pin image tags (or digests), never bake secrets into images (use build secrets `--secret`), scan images (`docker scout` exists; concept), `HEALTHCHECK`.

**Kubernetes (`k8s`)** — cite kubernetes.io/docs, helm.sh/docs, learn.microsoft.com (AKS)
- k8s.a.07 Ingress — Ingress routes HTTP(S) by host and path to Services; needs an Ingress controller installed (e.g. ingress-nginx); `ingressClassName`; `rules` → `host`, `http.paths` (`path`, `pathType: Prefix`, `backend.service.name/port.number`); TLS with a Secret; Gateway API is the newer option (one card, no version claims).
- k8s.a.08 Helm — chart (templates + `values.yaml` + `Chart.yaml`), release, repository; `helm repo add`, `helm install myrel repo/chart`, `helm upgrade`, `--set` / `-f values.yaml`, `helm rollback`, `helm uninstall`, `helm list`; values override template defaults.
- k8s.a.09 RBAC — Role (namespace) vs ClusterRole (cluster-wide); RoleBinding / ClusterRoleBinding attach roles to users, groups or ServiceAccounts; rules: `apiGroups`, `resources`, `verbs` (get, list, watch, create, update, delete); least privilege; `kubectl auth can-i`; pods use a ServiceAccount.
- k8s.a.10 AKS on Azure — Azure Kubernetes Service: Azure runs the control plane; `az aks create`, `az aks get-credentials` then `kubectl`; node pools (system vs user); cluster autoscaler; Azure Container Registry attach (`--attach-acr`); stop or delete practice clusters to save money (no prices).

**Ansible (`ans`)** — cite docs.ansible.com
- ans.a.09 Roles — role folder layout (`tasks/main.yml`, `handlers/`, `templates/`, `files/`, `vars/`, `defaults/`, `meta/`), `ansible-galaxy role init`, using roles in a play (`roles:` or `ansible.builtin.import_role` / `include_role`), `defaults` have the lowest precedence (easy to override), reuse.
- ans.a.10 Ansible Vault — encrypt secrets: `ansible-vault create`, `encrypt`, `edit`, `view`, `encrypt_string`; run with `--ask-vault-pass` or `--vault-password-file`; never commit the vault password; `no_log: true` to hide secrets in output.
- ans.a.11 Galaxy and collections — Ansible Galaxy hub; collections (`namespace.collection`, e.g. `community.general`) hold modules/roles/plugins; FQCN like `ansible.builtin.copy`; `ansible-galaxy collection install`, `requirements.yml` and `ansible-galaxy install -r requirements.yml`.
- ans.a.12 Testing idempotency — idempotent = second run reports `changed=0`; `--check` (dry run) and `--diff`; `command`/`shell` always report changed unless `creates:` / `changed_when:`; prefer modules over shell; `ansible-lint`; Molecule for role testing (concept).

**DevOps (`ops`)** — cite docs.github.com, learn.microsoft.com, developer.hashicorp.com/terraform, sre.google
- ops.a.07 Blue-green and canary releases — blue-green: two identical environments, switch traffic, instant rollback; canary: send a small share of users first, watch metrics, then increase; rolling updates (Kubernetes default); feature flags; always have a rollback plan.
- ops.a.08 Infrastructure as code — define servers/networks in files kept in Git; declarative (Terraform, Bicep) vs imperative scripts; Terraform workflow `init` → `plan` → `apply` (→ `destroy`); state file (keep it remote and safe, never commit secrets); drift; review `plan` in pull requests.
- ops.a.09 Monitoring and SRE basics — metrics, logs, traces; the four golden signals (latency, traffic, errors, saturation); SLI, SLO, error budget; alert on symptoms users feel, not every CPU spike; blameless postmortems; on-call runbooks.

## Units (Advanced `a` level): Azure Data Engineering, Power BI
Learners finished Basic and Intermediate of the same skill. Simple English, real-job depth. Cite **learn.microsoft.com** (and docs.databricks.com for Unity Catalog) only; re-check every fact on the page today: Fabric and Power BI change fast. **No preview features, prices, capacity/SKU limits, quotas or licence prices.** Name a licence/capacity only when the page states the requirement plainly.
Exception: `az.a.16` already has 2 cards (learn "Infrastructure as code" + choice "which Azure language… → Bicep"), so add **no learn card** there, only 4–6 practice cards (not repeating that question) + 2 checks.
`lang`: `'sql'` (T-SQL / Spark SQL / KQL shown only as text), `'shell'` (`az` CLI, Bicep in `learn` cards only, 1–5 lines), `'python'` (PySpark, shown only; no output cards), `'ci'` / `'yaml'` (pipelines; must parse). Power BI: DAX goes in backticks inside text (no `code` blocks), so use choice, order, pipe, bug-free concept cards; `bug` cards only with `lang: 'sql'` or `'shell'`.

**Azure Data Engineering (`az`)**
- az.a.13 Microsoft Fabric — one SaaS platform: OneLake (one data lake per tenant, Delta Parquet), workspaces, items: Lakehouse, Warehouse, Data Factory pipelines and Dataflow Gen2, notebooks (Spark), Real-Time Intelligence, Power BI; shortcuts (point to data without copying); capacities run the workloads (no SKU sizes or prices).
- az.a.14 Governance and Unity Catalog — Databricks Unity Catalog: metastore → catalog → schema → table (three-level name `catalog.schema.table`); `GRANT SELECT ON TABLE ... TO` a group; lineage; audit; Microsoft Purview **data governance (Data Map) is being retired** (no new accounts; maintenance until 12 Nov 2027; moving into Fabric OneLake catalog) — never present it as the current choice (Purview sensitivity labels and DLP are not retiring); least privilege, groups not single users.
- az.a.15 CI/CD for data — keep pipelines and notebooks in Git; Azure Data Factory Git integration (collaboration branch, publish, ARM templates) and dev → test → prod; Azure DevOps / GitHub Actions run deployments; parameters per environment; Fabric deployment pipelines (one card); never store secrets in Git (Key Vault).
- az.a.16 Bicep (infrastructure as code) — `resource` declarations, parameters (`param`), `az deployment group create --resource-group rg --template-file main.bicep`, `what-if` before deploying, Bicep compiles to ARM JSON, modules, declarative and repeatable; delete practice resource groups.
- az.a.17 Cost optimisation — pay for what runs: pause/stop compute (Synapse dedicated SQL pool pause, Databricks auto-termination, Fabric capacity pause), autoscale, right-size, storage tiers hot/cool/cold/archive and lifecycle management rules, reserved capacity concept, Azure Cost Management budgets and alerts (alerts don't stop spending), tags for cost per team; no prices.
- az.a.18 Monitoring — Azure Monitor: metrics vs logs, Log Analytics workspace, diagnostic settings send resource logs there, KQL basics (`where`, `summarize`, `count()` shown as text), alert rules with action groups (email/SMS), ADF pipeline run monitoring and reruns, Databricks job alerts; alert on failures users feel.

**Power BI (`pbi`)**
- pbi.a.13 Performance tuning — Performance analyzer (DAX query, visual display, other), DAX Studio exists (concept), star schema over flat tables, remove unused columns, reduce cardinality (split date-time), fewer visuals per page, measures over calculated columns where possible, variables `VAR` in DAX, Import vs DirectQuery speed.
- pbi.a.14 Composite models and aggregations — storage modes Import, DirectQuery, Dual; composite model mixes them; aggregation tables (Import) answer summary queries and detail goes to DirectQuery; Manage aggregations; relationships across storage modes; why: big data, fast visuals.
- pbi.a.15 Deployment pipelines and Git — deployment pipelines: development → test → production stages, deploy content between stages, deployment rules (e.g. different data source per stage); Power BI Project files (`.pbip`) for Git and source control; Fabric Git integration with Azure DevOps or GitHub; review changes before production.
- pbi.a.16 Power BI in Microsoft Fabric — semantic model (new name for dataset), Direct Lake storage mode reads Delta tables in OneLake without import refresh, Lakehouse SQL analytics endpoint, workspace on a Fabric capacity, Copilot only as a mention if the page is GA (otherwise skip).
- pbi.a.17 Paginated reports — pixel-perfect, printable, many pages (invoices, statements); Power BI Report Builder; parameters; export to PDF/Excel; vs interactive reports (one page, explore); built on RDL (concept).
- pbi.a.18 Governance and sensitivity labels — Microsoft Purview Information Protection sensitivity labels (General, Confidential…) on reports and semantic models, labels follow exported files, workspace roles Admin / Member / Contributor / Viewer (least privilege), row-level security (RLS) roles with DAX filters + test "View as", endorsement (Promoted, Certified), admin portal tenant settings.

## Units (Advanced `a` level): Data Engineering, Snowflake, Red Hat
Learners finished Basic and Intermediate of the same skill. Simple English, real-job depth. Same card rules and checks as the other Advanced sections: real names only (even in wrong answers), no answers that differ only by spaces, no prices/quotas/preview features, `src` on every checkable fact (writers: the reviewer opens every link, so prefer pages you are sure exist). SQL that runs in SQLite gets `verify`; Snowflake-only SQL is concept cards. Shell output only if certain (`verify` in bash) else concept cards.

**Data Engineering (`de`)** — cite kafka.apache.org, docs.getdbt.com, datacontract.com / official vendor docs only where needed
- de.a.13 Data contracts and governance — a data contract = agreed schema, meaning, quality rules and owner between producer and consumer; schema changes break consumers (adding a column vs renaming/removing); versioning; data catalog, lineage, owners; PII classification and masking; access by role.
- de.a.14 Cost and performance — read less (partition pruning, select needed columns, columnar formats), avoid small files (compaction), right-size and auto-stop compute, incremental instead of full reloads, cache/materialise hot results, measure before optimising (query plans, job metrics); no prices.
- de.a.15 Streaming with Kafka — topic, partition, offset, producer, consumer, consumer group (each partition read by one consumer in a group), ordering only within a partition, key decides the partition, retention (data stays after being read), at-least-once and duplicates → idempotent consumers; Kafka is a log, not a database.
- de.a.16 dbt and analytics engineering — dbt transforms inside the warehouse with SELECT-based models; `ref()` builds the dependency graph; sources; materializations (view, table, incremental, ephemeral); tests (`unique`, `not_null`, `accepted_values`, `relationships`); `dbt run`, `dbt test`, `dbt build`; docs and lineage; staging → intermediate → marts layers.

**Snowflake (`snow`)** — cite docs.snowflake.com only
- snow.a.13 Data sharing — Secure Data Sharing shares live data without copying; provider creates a SHARE, grants USAGE on database/schema and SELECT on objects, adds consumer accounts; consumer creates a database from the share (read-only); compute is paid by whoever queries; reader accounts for consumers without Snowflake (concept); Marketplace listings (concept); secure views to share only some rows/columns.
- snow.a.14 Snowpark — run Python/Java/Scala code where the data is; DataFrame API is lazy (runs as SQL when an action like `collect()` / `show()` runs); `session.table("ORDERS").filter(...).group_by(...)`; UDFs and stored procedures in Python; benefit: no moving data out; uses a warehouse.
- snow.a.15 Security and governance — network policies (allowed IP lists), MFA, key-pair auth for services, dynamic data masking policies (mask by role), row access policies, object tagging, ACCESS_HISTORY (Enterprise Edition and higher: say "available in Enterprise Edition and higher" only if the page states it), least privilege with roles; never share credentials.

**Red Hat (`rh`)** — cite docs.redhat.com (RHEL 10 / Ansible Automation Platform / OpenShift), redhat.com exam pages for RHCSA objectives only
- rh.a.13 Ansible for RHEL — Ansible from RHEL: `ansible-core` package, inventory of RHEL hosts, modules `ansible.builtin.dnf`, `ansible.builtin.service` / `systemd_service`, `ansible.posix.firewalld`, `ansible.posix.selinux`; RHEL System Roles (`rhel-system-roles` package: e.g. timesync, firewall, selinux); Ansible Automation Platform for teams (concept). Different from the general `ans` skill: focus on RHEL tasks.
- rh.a.14 OpenShift routes and security — Route exposes a Service with a hostname; TLS termination types edge, passthrough, re-encrypt; `oc create route edge`; Security Context Constraints (`restricted-v2` default), why not to grant `anyuid`/privileged lightly; service accounts; `oc adm policy add-role-to-user` (RBAC); NetworkPolicy to limit pod traffic.
- rh.a.15 RHCSA-style practice — mixed hands-on tasks in the style of the official RHCSA objectives (users/groups, permissions, LVM, file systems + fstab, systemd services and targets, SELinux contexts/booleans, firewalld, scheduling with cron/at, containers with podman, boot target / root password reset concept). Facts must match RHEL 9 docs. Say clearly these are practice questions, **not real exam questions**; never claim exam content, scores or pass tips beyond the official objectives page.

**Game (with snow): "Warehouse Wake-Up"** — swipe game (same JSON shape as "bouncer" in learn/daily/arcade.js): each situation goes to **Scale up** (left: bigger warehouse size, for a slow complex query / big data spill) or **Scale out** (right: multi-cluster warehouse, for many users queuing at once). Only clear-cut items, with teaching `why` and Telugu `te`.
