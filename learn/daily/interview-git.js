/* Kramavriddhi Learn Interview Prep: git (24 questions). English only. Reviewed on 2027-01-02. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["git"] = [
{
"id": "git.ip.01",
"level": "b",
"kind": "concept",
"q": "What is the difference between Git and GitHub?",
"answer": "Git is a tool on my computer that saves versions of my files, so I can see the history and go back. It works without internet. GitHub is a website that stores Git repositories online and adds things for teams, like pull requests, issues and automation. GitLab and Bitbucket offer the same kind of service. For example, I commit on my laptop with Git, and then I push to GitHub so that my team can see the work.",
"points": [
"Git: version control on your computer",
"GitHub: online home for repositories",
"GitHub adds pull requests and issues",
"GitLab and Bitbucket are alternatives"
],
"follow": "Can you still work if GitHub is down for an hour?",
"mistake": "Using the two names as if they were the same thing."
},
{
"id": "git.ip.02",
"level": "b",
"kind": "concept",
"q": "What are the working folder, the staging area and the repository?",
"answer": "The working folder has the files that I edit. The staging area holds the changes that will go into the next commit, and I put them there with git add. The repository is the hidden .git folder with all saved commits, and git commit saves the staged changes into it. The step in the middle is useful, because I can commit one finished change and leave out the rest. For example, I stage the bug fix but not my half-finished test.",
"points": [
"Working folder: the files you edit",
"Staging area: the next commit",
"Repository: all saved commits",
"git add, then git commit"
],
"follow": "How do you take a file out of the staging area again?",
"mistake": "Thinking git commit saves every changed file automatically."
},
{
"id": "git.ip.03",
"level": "b",
"kind": "concept",
"q": "What is the difference between git fetch and git pull?",
"answer": "Git fetch downloads the new commits from the remote, but it does not touch my files or my branch. I can look at them first, for example by comparing my branch with origin/main. Git pull does a fetch and then brings the new commits into my current branch, with a merge or a rebase. I use pull for everyday updates. I use fetch when I want to see what others did before I mix it with my own work.",
"points": [
"fetch: download only",
"pull = fetch plus merge or rebase",
"fetch does not change your files",
"Look first with git log or git diff"
],
"follow": "How do you list the commits that are only on origin/main?",
"mistake": "Saying fetch updates the files in the working folder."
},
{
"id": "git.ip.04",
"level": "b",
"kind": "concept",
"q": "What is a commit, and what makes a good commit message?",
"answer": "A commit is a saved snapshot of the project at one moment. It has a unique id, an author, a date, a message and a link to the commit before it. A good message says in a short first line what the commit does, like Fix login error for empty password. If needed, I add a few lines that explain why. I also keep commits small, with one topic each, because then a review is easy and I can undo one change alone.",
"points": [
"Snapshot with id, author, date, message",
"Points to the commit before it",
"Short first line: what it does",
"One topic per commit"
],
"follow": "Why is a message like update or changes not enough?",
"mistake": "Putting one week of work into one commit."
},
{
"id": "git.ip.05",
"level": "b",
"kind": "concept",
"q": "What is the difference between git clone and a fork?",
"answer": "Git clone is a Git command. It copies a whole repository with its history to my computer and remembers where it came from, under the name origin. A fork is a feature of GitHub. It makes my own copy of somebody's repository in my GitHub account. I fork when I have no write access, for example in an open source project. Then I clone my fork, push a branch to it, and open a pull request to the original project.",
"points": [
"clone: copy to your computer",
"fork: your own copy on GitHub",
"Fork when you cannot push to the original",
"Then clone, push, open a pull request"
],
"follow": "How do you keep a fork up to date with the original?",
"mistake": "Thinking a change in a fork appears in the original by itself."
},
{
"id": "git.ip.06",
"level": "b",
"kind": "concept",
"q": "What is a .gitignore file for, and why does it sometimes have no effect?",
"answer": "It lists the files that Git should leave out, one pattern per line. Typical entries are a .env file with passwords, the node_modules folder, logs and build results. It works only for files that Git does not track yet. If a file was committed before, I run git rm --cached on it and commit. The file stays on my disk, but Git stops tracking it. The old versions are still in the history, so a password that was committed must be changed.",
"points": [
"Patterns for files Git should ignore",
"Typical: .env, node_modules, logs",
"Works only for untracked files",
"git rm --cached stops the tracking",
"A committed password must be changed"
],
"follow": "Should the .gitignore file itself be committed?",
"mistake": "Thinking .gitignore removes a password that is already in the history."
},
{
"id": "git.ip.07",
"level": "b",
"kind": "scenario",
"q": "Your git push is rejected, because the remote has commits that you do not have. What do you do?",
"answer": "Somebody pushed to the same branch before me. I run git pull, with a merge or a rebase as our team prefers, so that their commits and mine are combined. If we both changed the same lines, I solve the conflict. Then I run the tests and push again. I do not use a force push here, because it would remove the commits of my teammate from the remote branch. To avoid this, I work on my own branch and pull before I start.",
"points": [
"Somebody pushed before you",
"Pull, solve conflicts, test",
"Then push again",
"No force push on a shared branch"
],
"follow": "What does git push --force-with-lease do differently?",
"mistake": "Running git push --force to make the message go away."
},
{
"id": "git.ip.08",
"level": "b",
"kind": "scenario",
"q": "You made a commit with a wrong message and forgot one file. Nothing is pushed yet. How do you fix it?",
"answer": "I add the missing file with git add and run git commit --amend. Git replaces my last commit with a new one that also has this file, and I can write a better message at the same time. This is fine, because the commit exists only on my computer. If I had already pushed it to a shared branch, I would not amend it. The commit gets a new id, and my teammates would still have the old one. I would make a new commit instead.",
"points": [
"git add the missing file",
"git commit --amend replaces the last commit",
"Only for commits that are not shared",
"Already shared: make a new commit"
],
"follow": "Why does the commit id change after an amend?",
"mistake": "Amending a commit that teammates have already pulled."
},
{
"id": "git.ip.09",
"level": "b",
"kind": "code",
"q": "You run git status --short. What does this output tell you?",
"code": "M  app.py\n M notes.txt\n?? test.py",
"lang": "shell",
"answer": "There are two columns of letters. The left one is the staging area, the right one is the working folder. So app.py is changed and staged, and it will go into the next commit. The file notes.txt is changed but not staged, so the next commit leaves this change out. The two question marks mean that test.py is new and Git does not track it yet. If I want all three in the commit, I first run git add for the other two.",
"points": [
"Left column: staging area",
"Right column: working folder",
"?? = new, not tracked",
"Only app.py would be committed"
],
"follow": "What would MM in front of a file mean?",
"mistake": "Thinking all three files go into the next commit."
},
{
"id": "git.ip.10",
"level": "b",
"kind": "code",
"q": "You changed app.py and notes.txt. What do the two diff commands show?",
"code": "git add app.py\ngit diff\ngit diff --staged",
"lang": "shell",
"answer": "After git add, the change in app.py is in the staging area. The plain git diff shows what is not staged yet, so it shows only the change in notes.txt. With --staged, git diff compares the staging area with the last commit, so it shows the change in app.py, which is exactly what the next commit will contain. I look at the staged diff before every commit, to be sure that no test line or password goes in by mistake.",
"points": [
"git diff: changes that are not staged",
"--staged: what the next commit will contain",
"Here: notes.txt first, then app.py",
"Look at it before each commit"
],
"follow": "How do you compare your branch with main?",
"mistake": "Thinking git diff always shows all changes."
},
{
"id": "git.ip.11",
"level": "i",
"kind": "concept",
"q": "What is a branch in Git, and why can you create one so quickly?",
"answer": "A branch is only a small pointer to one commit. When I commit, the pointer moves forward to the new commit. Creating a branch copies no files; Git just writes down one commit id under a new name. HEAD shows which branch I am on. Teams use one branch for each task, so unfinished work does not disturb main, and every change can be reviewed on its own. I create a branch and go to it with git switch -c and a clear name.",
"points": [
"A pointer to a commit",
"Moves forward with each commit",
"No files are copied",
"HEAD = where you are now",
"One branch per task"
],
"follow": "What is a detached HEAD?",
"mistake": "Saying a branch is a full copy of the project folder."
},
{
"id": "git.ip.12",
"level": "i",
"kind": "concept",
"q": "What is the difference between a fast-forward merge and a merge commit?",
"answer": "If main has no new commits since I created my branch, Git only moves the main pointer forward to my last commit. This is a fast-forward, and the history stays one straight line. If both branches have new commits, Git combines them and creates a merge commit, which has two parents. With the option --no-ff I get a merge commit in both cases. Some teams want that, because the history then shows where a feature came in.",
"points": [
"Fast-forward: only the pointer moves",
"Merge commit: has two parents",
"Needed when both sides have new commits",
"--no-ff always makes a merge commit"
],
"follow": "What does a squash merge on GitHub do?",
"mistake": "Thinking every merge creates a merge commit."
},
{
"id": "git.ip.13",
"level": "i",
"kind": "concept",
"q": "What is a pull request, and what do you look at when you review one?",
"answer": "A pull request asks the team to merge my branch into another one, usually main. It shows the changes, people can comment on single lines, and automatic tests run. As a reviewer I first read what the change should do. Then I check that it is correct, easy to understand and tested, and that there is no password in the code. I ask questions in a friendly way. As an author I keep it small and describe it well, because small pull requests get better reviews.",
"points": [
"Asks to merge a branch, with discussion",
"Automatic tests run on it",
"Check: correct, clear, tested, no secrets",
"Small ones get better reviews"
],
"follow": "What do you do if you and the reviewer disagree?",
"mistake": "Approving without reading, because the author is experienced."
},
{
"id": "git.ip.14",
"level": "i",
"kind": "scenario",
"q": "You merge main into your branch, and Git reports a conflict. What are your steps?",
"answer": "Git cannot decide, usually because both sides changed the same lines. With git status I see which files have conflicts. I open each file, read both versions between the markers, and decide what the correct result is. Often it is a mix of both. If I do not understand the other change, I ask its author. Then I remove the markers, run the tests, add the files and commit. If I get lost, git merge --abort brings me back to the state before the merge.",
"points": [
"git status lists the files",
"Read both versions, then decide",
"Remove the markers, run the tests",
"git add, then commit",
"git merge --abort to start again"
],
"follow": "How can a team have fewer merge conflicts?",
"mistake": "Always taking your own version without reading the other one."
},
{
"id": "git.ip.15",
"level": "i",
"kind": "scenario",
"q": "You made two commits on main by mistake. They are not pushed. How do you move them to a feature branch?",
"answer": "First I create a branch where I am now, with git branch and the name feature. It points to my two commits, so they are safe. I am still on main, and I move main back with git reset --hard origin/main. Before that I check with git status that I have no uncommitted work, because a hard reset throws it away. Then I go to the new branch with git switch and continue there. At the end I check both branches with git log.",
"points": [
"Create the new branch first",
"git reset --hard moves main back",
"Uncommitted work would be lost: check first",
"Switch to the new branch, check git log"
],
"follow": "What would you do if the two commits were already pushed?",
"mistake": "Doing the reset first, before a branch points to the commits."
},
{
"id": "git.ip.16",
"level": "i",
"kind": "scenario",
"q": "You are in the middle of a feature when an urgent bug comes in. Your work is not ready for a commit. What do you do?",
"answer": "I put my unfinished work away with git stash push and a short message. I add the option -u if I have new files, because a plain stash leaves them behind. Now my folder is clean. I switch to main, pull, create a branch for the fix, solve the bug and open a pull request. Then I go back to my feature branch and get my work back with git stash pop. Another way is git worktree, which opens a second folder for the fix.",
"points": [
"git stash push with a message",
"-u also takes new files",
"Fix the bug on a new branch from main",
"Back to the feature: git stash pop",
"Or a second folder with git worktree"
],
"follow": "What happens if git stash pop causes a conflict?",
"mistake": "Mixing the urgent fix into the unfinished feature branch."
},
{
"id": "git.ip.17",
"level": "i",
"kind": "code",
"q": "You find these lines in a file. What do they mean, and how do you solve it?",
"code": "<<<<<<< HEAD\ntimeout = 30\n=======\ntimeout = 60\n>>>>>>> feature/login",
"lang": "text",
"answer": "This is a merge conflict. The part above the equals signs comes from the branch I am on, here a timeout of 30. The part below comes from the branch that I am merging, feature/login, with a timeout of 60. Git cannot decide, so I have to. I find out which value is right, maybe I ask the author, and keep that line. Then I delete the three marker lines, save the file, run the tests, and finish with git add and git commit.",
"points": [
"Above the equals signs: your branch",
"Below: the branch being merged",
"Keep the right line, delete the 3 markers",
"Test, git add, git commit"
],
"follow": "Which tools can help you solve a conflict?",
"mistake": "Committing the file while a marker line is still in it."
},
{
"id": "git.ip.18",
"level": "i",
"kind": "code",
"q": "This is the output of git log --oneline --graph. What happened in this project?",
"code": "*   e4f1a2b Merge login\n|\\\n| * 9c3d5e6 Add login form\n* | 7b2a1c0 Fix typo\n|/\n* 1a2b3c4 First version",
"lang": "text",
"answer": "I read it from the bottom. The first version is the common start. After that, two things happened side by side: somebody fixed a typo on one branch, and somebody added a login form on another one. The commit at the top is a merge commit with two parents, and it brings both lines together. A fast-forward was not possible, because both sides had new commits. The codes on the left are the short forms of the commit ids.",
"points": [
"Read it from bottom to top",
"Two lines of work after the first version",
"The top commit has two parents",
"The codes are short commit ids"
],
"follow": "How would the graph look after a rebase instead?",
"mistake": "Reading the top line as the oldest commit."
},
{
"id": "git.ip.19",
"level": "a",
"kind": "concept",
"q": "What is the difference between merge and rebase, and when do you avoid a rebase?",
"answer": "Both bring the work of two branches together. Merge keeps the history as it happened and may add a merge commit. Rebase writes my commits again on top of the newest main, so the history is one straight line, but my commits get new ids. That is fine for my own branch before a review. I avoid it on a branch that others use too, because they still have the old commits. After I rebase my own pushed branch, I use git push --force-with-lease.",
"points": [
"Merge keeps the real history",
"Rebase writes your commits again on top",
"Rebase changes the commit ids",
"Do not rebase commits that others have"
],
"follow": "What do you do when a conflict appears during a rebase?",
"mistake": "Rebasing main and force pushing it."
},
{
"id": "git.ip.20",
"level": "a",
"kind": "concept",
"q": "Compare git reset --soft, --mixed and --hard with git revert.",
"answer": "Reset moves my branch back to an older commit. With soft, the changes stay staged. With mixed, the default, they stay in my files but are not staged. With hard, my files go back too, so uncommitted work is lost. Revert is different: it makes a new commit that undoes an old one, and the history stays as it is. I use reset for commits that only I have, and revert for commits that are already shared, for example on main.",
"points": [
"soft: changes stay staged",
"mixed (default): changes stay, not staged",
"hard: the files go back too",
"revert: a new commit that undoes an old one",
"Shared commits: use revert"
],
"follow": "How do you undo a hard reset?",
"mistake": "Using git reset on a branch that others have already pulled."
},
{
"id": "git.ip.21",
"level": "a",
"kind": "concept",
"q": "Compare GitHub flow, Git flow and trunk-based development.",
"answer": "In GitHub flow, main can always be released, and each change comes through a short branch and a pull request. Git flow has more long-lived branches, such as develop, and special branches for each release. It fits software with planned versions. In trunk-based development, everybody merges very small changes into main, at least once a day, and unfinished features are hidden behind feature flags. This needs good automatic tests. For a web app that is released often, I would choose GitHub flow or trunk-based development.",
"points": [
"GitHub flow: main plus short branches",
"Git flow: develop and release branches",
"Trunk-based: small merges every day, flags",
"Choose by how often you release"
],
"follow": "What is a feature flag?",
"mistake": "Saying one branching model is the best for every team."
},
{
"id": "git.ip.22",
"level": "a",
"kind": "scenario",
"q": "A bad branch was merged into main yesterday, and others have already pulled it. How do you undo it?",
"answer": "I use git revert, because it adds a new commit and does not change the history that others already have. For a merge commit I must say which parent is the main line, usually with -m 1. I do it on a branch and open a pull request, so that the tests run, and I tell the team. If we fix the same branch and merge it later, we must first revert the revert, because Git thinks the old commits are already in main.",
"points": [
"git revert, not git reset",
"For a merge commit: git revert -m 1",
"Use a pull request, so that tests run",
"Later: revert the revert, then merge"
],
"follow": "What could go wrong if you force push an older main?",
"mistake": "Resetting main to an old commit and force pushing it."
},
{
"id": "git.ip.23",
"level": "a",
"kind": "scenario",
"q": "You ran git reset --hard and lost a commit that you still need. Can you get it back?",
"answer": "Usually yes, if the work was committed. Git keeps a local list of where HEAD has been, called the reflog. I run git reflog, find the line before the reset and note the commit id. Then I create a branch at this commit, for example git branch rescue with the id, and check the files. I do it soon, because after some weeks Git may clean up commits that no branch points to. Changes that I never committed are not in the reflog.",
"points": [
"git reflog shows where HEAD has been",
"Create a branch at the lost commit",
"Do it soon: old entries expire",
"Work that was never committed is not there"
],
"follow": "Can you find your reflog on GitHub?",
"mistake": "Thinking a hard reset deletes the commit at once and forever."
},
{
"id": "git.ip.24",
"level": "a",
"kind": "code",
"q": "You run git rebase -i and save this list. How does the history look afterwards?",
"code": "pick 1a2b3c4 Add search page\nsquash 9f8e7d6 Fix typo\nsquash 5c4b3a2 Fix typo again\npick 7d6c5b4 Add search tests",
"lang": "text",
"answer": "Two commits are left. Squash joins a commit with the one above it, so the two typo fixes become part of Add search page, and Git lets me write one message for all three. Add search tests stays a commit of its own. The list has the oldest commit at the top, unlike git log. Because Git writes the commits again, they get new ids, so I do this only on my own branch. With fixup instead of squash, Git throws away the small messages.",
"points": [
"squash joins a commit with the one above",
"Result: two commits",
"The oldest commit is at the top",
"New ids: only on your own branch"
],
"follow": "What does reword do in this list?",
"mistake": "Thinking squash deletes the changes of that commit."
}
];
