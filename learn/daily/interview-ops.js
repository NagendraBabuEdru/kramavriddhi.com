/* Kramavriddhi Learn Interview Prep: ops (24 questions). English only. Reviewed on 2027-01-02. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["ops"] = [
{
"id": "ops.ip.01",
"level": "b",
"kind": "concept",
"q": "What is DevOps in your own words?",
"answer": "DevOps is a way of working. The people who build software and the people who run it share one goal: to bring good changes to users quickly and safely. It starts with culture: shared responsibility and short feedback. Automation supports it, with version control, automatic tests, deployment pipelines and monitoring. It is not one tool, and hiring one DevOps engineer does not make a company work this way. For example, when developers also get the alerts of their own service, they make it more stable.",
"points": [
"Build and run share one goal",
"Culture first, then automation",
"Tests, pipelines, monitoring",
"It is not one tool"
],
"follow": "How would you measure whether DevOps works in a team?",
"mistake": "Answering only with a list of tools."
},
{
"id": "ops.ip.02",
"level": "b",
"kind": "concept",
"q": "What is the difference between continuous integration, continuous delivery and continuous deployment?",
"answer": "Continuous integration means that everybody merges small changes often, and each change is built and tested automatically. With continuous delivery, every change that passes the tests is ready for production, and a person decides when it goes live. With continuous deployment there is no such decision: each change that passes all tests goes to production by itself. For example, a shop can send each change to staging automatically, but release to production only after an approval. That is continuous delivery.",
"points": [
"Integration: merge often, build and test",
"Delivery: ready, a person decides",
"Deployment: goes live by itself",
"Good tests are needed for all three"
],
"follow": "What do you need before you start continuous deployment?",
"mistake": "Using delivery and deployment for the same thing."
},
{
"id": "ops.ip.03",
"level": "b",
"kind": "concept",
"q": "Why do teams have separate development, staging and production environments?",
"answer": "In development I can try things, and no user notices when something breaks. Staging is as close to production as possible. There we test the deployment itself, the settings and the most important steps of a user. Production is the real system with real users and real data. The same build goes through all of them, and only the settings change, like the address of the database. I do not copy real customer data into the test environments, or I make it anonymous first.",
"points": [
"Development: try things",
"Staging: final tests, close to production",
"Production: real users",
"Same build, different settings",
"No real customer data in tests"
],
"follow": "Which problems will you not find in staging?",
"mistake": "Building the software again for each environment."
},
{
"id": "ops.ip.04",
"level": "b",
"kind": "concept",
"q": "Which stages does a typical CI/CD pipeline have?",
"answer": "It starts with a push or a pull request. The pipeline gets the code, runs quick checks such as a linter, and then the unit tests. After that it builds the app, for example as a container image, scans it for known security holes and stores it. Then it deploys to staging and runs some tests there. The last stage is production, with or without an approval, followed by a check that the app is healthy. Quick checks come first, so that I see a mistake after a minute and not after half an hour.",
"points": [
"Starts with a push or pull request",
"Linter and unit tests first",
"Build, scan and store one artifact",
"Staging, tests, then production",
"Check the app after the release"
],
"follow": "What should happen when one stage fails?",
"mistake": "Running the slowest tests first."
},
{
"id": "ops.ip.05",
"level": "b",
"kind": "concept",
"q": "Why are small, frequent releases safer than one large release every few months?",
"answer": "A small change is easy to review and to test. If something breaks, only a few lines can be the reason, so I find it quickly, and I can roll it back without losing much. In a large release many changes come together, and it is hard to say which one causes the error. Users also get improvements earlier, and the team gets practice in releasing. For example, one bug in a small release is easier to handle than ten bugs at the same time in a big one.",
"points": [
"Easy to review and test",
"Quick to find the cause",
"Easy to roll back",
"Earlier feedback from users"
],
"follow": "Why do some teams still release only a few times a year?",
"mistake": "Thinking that fewer releases always mean fewer problems."
},
{
"id": "ops.ip.06",
"level": "b",
"kind": "concept",
"q": "What is a build artifact, and what does build once, deploy many times mean?",
"answer": "An artifact is the result of a build that can be deployed, like a container image, a zip file or a package. Build once, deploy many times means that I build it one time, give it a version and store it in a registry. Exactly this artifact goes to staging and later to production, and only the settings are different. If I built it again for production, a newer library could come in, and I would release something that nobody has tested. A rollback is also easy, because the old version is still stored.",
"points": [
"Result of a build: image, zip, package",
"Give it a version and store it",
"The same artifact in every environment",
"Settings come from outside",
"Old versions make a rollback easy"
],
"follow": "How do the settings get into the app in each environment?",
"mistake": "Building again from the source code for production."
},
{
"id": "ops.ip.07",
"level": "b",
"kind": "scenario",
"q": "The build on main has been red since this morning. What do you do?",
"answer": "A red main blocks everybody, so it comes first. I open the failed job, read the first error and see which change started it. I tell the team that I am looking at it. If the fix is small and clear, I make it at once. If not, I revert the change, so that main is green again, and then I look for the reason without time pressure. Until then, nobody should merge other work on top. Later I ask why the checks of the pull request did not find the error.",
"points": [
"A red main comes first",
"Read the first error, find the change",
"Tell the team",
"Quick fix or revert",
"Improve the checks before the merge"
],
"follow": "How do you stop a merge when tests fail?",
"mistake": "Running the pipeline again and again until it is green."
},
{
"id": "ops.ip.08",
"level": "b",
"kind": "scenario",
"q": "The tests pass on your laptop but fail in the pipeline. How do you find the reason?",
"answer": "Something is different between the two places, so I compare them. I read the error in the log and look at the versions of the language and the packages. A lock file keeps the package versions the same. Then I think of things that exist only on my laptop: a file that I forgot to commit, an environment variable, a local database or another time zone. Linux also sees App.js and app.js as two files, while Windows usually does not. It helps to run the tests locally in the same container image as the pipeline.",
"points": [
"Compare versions, use a lock file",
"A file or variable only on the laptop",
"Time zone, capital letters in file names",
"Run the same container image locally"
],
"follow": "What does a lock file do?",
"mistake": "Saying it works on my machine and doing nothing."
},
{
"id": "ops.ip.09",
"level": "b",
"kind": "code",
"q": "What does this GitHub Actions workflow do?",
"code": "on: push\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v7\n      - run: npm ci && npm test",
"lang": "ci",
"answer": "It runs on each push to any branch. It has one job called test, which runs on a fresh Ubuntu machine from GitHub. The first step gets the code of the repository, because the machine does not have it at the start. The second step installs the packages from the lock file and runs the tests. If a command fails, the job stops, and the commit gets a red cross. To test also the pull requests from forks, I would add pull_request to the events.",
"points": [
"Event: every push",
"One job on a fresh machine",
"checkout gets the code",
"A failed command makes the job red"
],
"follow": "How would you run it with two versions of Node.js?",
"mistake": "Forgetting the checkout and wondering why files are missing."
},
{
"id": "ops.ip.10",
"level": "b",
"kind": "code",
"q": "When does this workflow run?",
"code": "on:\n  push:\n    branches: [main]\n  schedule:\n    - cron: \"30 2 * * 1\"",
"lang": "ci",
"answer": "In two cases. First, on each push to the branch main; a push to another branch does not start it. A merged pull request is also a push to main, so it starts the workflow too. Second, by the schedule: every Monday at 2:30. The five fields are minute, hour, day of the month, month and day of the week. No time zone is given, so GitHub uses UTC, and in India it is 8 o'clock in the morning. The start can be late when GitHub is busy.",
"points": [
"Push to main only",
"A merge also counts as a push",
"Every Monday at 2:30",
"UTC, unless a time zone is given"
],
"follow": "How do you also allow a start by hand?",
"mistake": "Reading the time as Indian time."
},
{
"id": "ops.ip.11",
"level": "i",
"kind": "concept",
"q": "What is the test pyramid?",
"answer": "It is a rule for how many tests of each kind a team should have. At the bottom are many unit tests. They check small parts of the code and run in seconds. In the middle are fewer integration tests, which check that parts work together, for example the app and its database. At the top are only a few end-to-end tests, which use the whole app like a real user. They are slow and break easily, so I keep them for the most important steps, such as login and payment.",
"points": [
"Many unit tests: small and fast",
"Fewer integration tests",
"Few end-to-end tests",
"Slow tests only for the key steps"
],
"follow": "Which tests would you run on each pull request?",
"mistake": "Testing everything through the browser."
},
{
"id": "ops.ip.12",
"level": "i",
"kind": "concept",
"q": "How do you handle passwords and keys in a pipeline?",
"answer": "They are never in the code or in the workflow file. I store them as secrets in the CI system or in a vault, and a job reads them as environment variables. Each secret has only the rights that it needs, and only production jobs can read the production secrets. I do not print them. The log hides known secrets, but that is not perfect. For cloud access I prefer OIDC. The pipeline gets a short-lived token for each run, so there is no long-lived key that somebody can steal.",
"points": [
"Never in the code or workflow file",
"A secret store or a vault",
"Few rights, separate for production",
"OIDC: short-lived tokens, no stored key"
],
"follow": "What do you do if a key was pushed to Git?",
"mistake": "Deleting a pushed key in a new commit and thinking it is safe again."
},
{
"id": "ops.ip.13",
"level": "i",
"kind": "concept",
"q": "In GitHub Actions, what is the difference between a workflow, a job and a step?",
"answer": "A workflow is a YAML file that starts on an event, such as a push. It has one or more jobs. Each job runs on its own runner, which is a machine for this job, and jobs run at the same time unless I set an order with needs. A job consists of steps. They run one after the other on the same machine, so they can use the same files. Files do not go from one job to the next by themselves. For that, I upload an artifact and download it in the next job.",
"points": [
"Workflow: a file started by an event",
"Job: its own runner, in parallel",
"Steps: in order, with the same files",
"Artifacts carry files between jobs"
],
"follow": "When would you use your own, self-hosted runner?",
"mistake": "Expecting the files of the build job in the deploy job."
},
{
"id": "ops.ip.14",
"level": "i",
"kind": "scenario",
"q": "One test fails about once in ten runs, without any code change. What do you do?",
"answer": "This is called a flaky test. It is harmful, because people get used to red builds and start to ignore them. I look for the reason. Often the test waits for a fixed time, depends on the order of other tests, or uses the real clock or a real network service. I run it many times to see a pattern. Until it is fixed, I take it out of the tests that block a merge, and I write a ticket with an owner, so that it is not forgotten. Only repeating it automatically hides the problem.",
"points": [
"Flaky tests destroy trust in the build",
"Timing, order, clock or network",
"Run it many times to see a pattern",
"Set it aside, with a ticket and an owner"
],
"follow": "How do you test code that uses the current date?",
"mistake": "Pressing run again until it passes."
},
{
"id": "ops.ip.15",
"level": "i",
"kind": "scenario",
"q": "Your pipeline takes 40 minutes, and the developers complain. How do you make it faster?",
"answer": "I first look which steps need the most time. Often the packages are downloaded again in each run, so I add a cache. Then I run independent jobs at the same time, for example the linter, the unit tests and the build, and I split a long test suite into parts. Quick checks come first and stop the rest when they fail. Slow end-to-end tests can run before a release or at night. I also cancel an old run when a newer commit arrives. After each change I measure again.",
"points": [
"Measure the steps first",
"Cache packages and image layers",
"Run independent jobs in parallel",
"Slow tests before a release or at night",
"Cancel outdated runs"
],
"follow": "What is the risk when slow tests run only at night?",
"mistake": "Deleting tests to save time."
},
{
"id": "ops.ip.16",
"level": "i",
"kind": "scenario",
"q": "Only two people may release to production. How do you set this up in the pipeline?",
"answer": "I put the deploy step into its own job and connect this job with an environment called production. For this environment I set required reviewers, so the job waits until one of the two people approves it. The production secrets belong to this environment, so other jobs cannot read them. Only the branch main may deploy there. The system records who approved and when. In GitHub, some of these rules depend on the plan for private repositories, so I check that first.",
"points": [
"A separate job and a production environment",
"Required reviewers approve the job",
"Secrets belong to this environment",
"Only main may deploy",
"Approvals are recorded"
],
"follow": "What do you do when both people are on holiday?",
"mistake": "Sending the production password to both people in a chat."
},
{
"id": "ops.ip.17",
"level": "i",
"kind": "code",
"q": "When does this job run, and why does ./deploy.sh fail with No such file?",
"code": "deploy:\n  needs: [test, build]\n  if: github.ref_name == 'main'\n  runs-on: ubuntu-latest\n  steps:\n    - run: ./deploy.sh",
"lang": "ci",
"answer": "The job waits for the jobs test and build. It runs only if both have succeeded and the workflow runs for the branch main. Otherwise it is skipped. It starts on a new machine, and there the script does not exist yet. So I add a checkout step before it. If the script also needs the result of the build, the build job must upload it as an artifact, and this job must download it. The word needs only sets the order; it does not copy files.",
"points": [
"needs: waits for test and build",
"Runs only for main",
"Skipped if one of them fails",
"New machine: a checkout step is missing"
],
"follow": "How can a job run even when the job before it has failed?",
"mistake": "Thinking needs also copies the files of these jobs."
},
{
"id": "ops.ip.18",
"level": "i",
"kind": "code",
"q": "How does the script get the key here, and why is the key not written in the file?",
"code": "- name: Publish\n  env:\n    KEY: ${{ secrets.API_KEY }}\n  run: ./publish.sh",
"lang": "ci",
"answer": "The value of API_KEY is stored encrypted in the settings of the repository. For this step, GitHub puts it into the environment variable KEY, and the script reads it from there. Everybody who can read the workflow file sees only the name, not the value. In the log, GitHub replaces the value with stars. I set the variable only for the step that needs it, not for the whole workflow. If a pull request from a fork starts the workflow, GitHub does not pass the secret on.",
"points": [
"Stored encrypted in the settings",
"Given as an environment variable",
"Only for the step that needs it",
"Hidden in the log",
"Not passed to pull requests from forks"
],
"follow": "How can a secret still appear in a log?",
"mistake": "Printing the variable with echo to check it."
},
{
"id": "ops.ip.19",
"level": "a",
"kind": "concept",
"q": "Compare rolling, blue-green and canary deployments.",
"answer": "In a rolling deployment the servers are updated one after another, so the old and the new version run together for a while. Blue-green uses two complete environments. I test the new version on green and then switch all the traffic, and going back is only another switch. But for some time I need twice the servers. In a canary release, a small part of the users, for example five percent, gets the new version first. If errors and response times stay normal, I increase the share. This needs good monitoring.",
"points": [
"Rolling: replace step by step",
"Blue-green: two environments, one switch",
"Canary: a small share of users first",
"Canary needs good monitoring"
],
"follow": "Why are database changes difficult in all three?",
"mistake": "Saying that blue-green needs no extra servers."
},
{
"id": "ops.ip.20",
"level": "a",
"kind": "concept",
"q": "What is infrastructure as code, and why does Terraform need a state file?",
"answer": "I describe servers, networks and databases in files, and a tool creates them. The files are in Git, so changes are reviewed, and I can build the same environment again. Terraform must know which real resource belongs to which block in my files, and it saves this in the state. The command plan compares my files, the state and the real cloud; apply makes the changes. I store the state remotely with locking, so that two people do not change it at the same time. It can contain secrets, so I limit who can read it.",
"points": [
"Infrastructure in files, in Git",
"plan shows changes, apply makes them",
"The state links blocks to real resources",
"Store it remotely, with locking",
"It can contain secrets"
],
"follow": "What can you do if the state file is lost?",
"mistake": "Committing the state file to Git."
},
{
"id": "ops.ip.21",
"level": "a",
"kind": "concept",
"q": "What are an SLI, an SLO and an error budget?",
"answer": "An SLI is a number that shows how good a service is for its users, for example the share of requests that succeed. An SLO is the target for this number, such as 99.9 percent in 30 days. The error budget is what may go wrong: 0.1 percent, which is about 43 minutes of complete outage in 30 days. If there is budget left, the team can release new features quickly. If it is used up, stability comes first. So developers and operations decide with the same number.",
"points": [
"SLI: what you measure",
"SLO: the target",
"Error budget = 100% minus the SLO",
"Budget used up: stability first"
],
"follow": "What is the difference between an SLO and an SLA?",
"mistake": "Promising 100 percent availability."
},
{
"id": "ops.ip.22",
"level": "a",
"kind": "scenario",
"q": "Right after a release, the error rate jumps up. What are your steps?",
"answer": "The users come first. I roll back to the last good version, or I switch off the new feature with its feature flag. I do not search for the bug in the live system first. I tell the team and the support people what is happening, and I check that the error rate is normal again. Then I look for the cause in logs, metrics and traces, and compare what changed. Some days later we write a postmortem without blame: what happened, why our tests did not find it, and what we will change.",
"points": [
"Roll back or switch the feature off first",
"Tell the people who are affected",
"Check that it is normal again",
"Then look for the cause",
"Postmortem without blame"
],
"follow": "When is a simple rollback not possible?",
"mistake": "Looking for the bug in production while users see errors."
},
{
"id": "ops.ip.23",
"level": "a",
"kind": "scenario",
"q": "Somebody changed a firewall rule by hand in the cloud console. Now Terraform wants to change it back. What do you do?",
"answer": "This is called drift: the real cloud no longer matches the code. I do not simply run apply, because the change may have solved a real problem during the night. I read the plan and ask who changed the rule and why. If the change is right, I add it to the Terraform files with a pull request. If not, I let Terraform set the old rule again. For the future, I give fewer people write access in the console, and I run a plan every day, so that we see drift early.",
"points": [
"Drift: the cloud and the code differ",
"Read the plan, ask for the reason",
"Good change: put it into the code",
"Wrong change: let Terraform undo it",
"A daily plan, fewer changes by hand"
],
"follow": "How does Terraform notice the difference?",
"mistake": "Running apply without reading the plan."
},
{
"id": "ops.ip.24",
"level": "a",
"kind": "code",
"q": "What does this Terraform code do, and what happens when you run apply twice?",
"code": "resource \"aws_s3_bucket\" \"logs\" {\n  bucket = var.bucket_name\n  tags = {\n    Team = \"data\"\n  }\n}",
"lang": "hcl",
"answer": "It describes one S3 bucket. The type is aws_s3_bucket, and logs is the name that I use for it inside my code. The real name of the bucket comes from a variable, so each environment can have its own. The tag shows which team owns it. The first apply creates the bucket. The second apply changes nothing, because the bucket already matches the code. If I change the tag, Terraform updates the bucket. If I change the bucket name, it has to delete this bucket and create a new one.",
"points": [
"Type and name of the resource",
"The bucket name comes from a variable",
"Second apply: no changes",
"New tag: update; new name: replace"
],
"follow": "How do you see the changes before they happen?",
"mistake": "Thinking every apply creates one more bucket."
}
];
