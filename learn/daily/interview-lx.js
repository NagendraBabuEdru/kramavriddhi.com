/* Kramavriddhi Learn Interview Prep: lx (24 questions). English only. Reviewed on 2026-12-05. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["lx"] = [
{
"id": "lx.ip.01",
"level": "b",
"kind": "concept",
"q": "What is the difference between an absolute path and a relative path?",
"answer": "An absolute path starts from the root directory with a slash, like /home/asha/notes.txt, and works from anywhere. A relative path starts from the current directory, like notes.txt or ../docs. I use pwd to see where I am. In scripts, absolute paths are safer because the result does not depend on where the script is run from.",
"points": [
"Absolute starts with /",
"Relative depends on current directory",
"pwd shows the current directory",
"Absolute is safer in scripts"
],
"follow": "What do . and .. mean in a path?",
"mistake": "Thinking a path without a leading slash is absolute."
},
{
"id": "lx.ip.02",
"level": "b",
"kind": "concept",
"q": "What do r, w and x mean in file permissions?",
"answer": "Read lets you see a file's content, write lets you change it, and execute lets you run it as a program. For a directory, read lets you list names, execute lets you enter it, and write together with execute lets you create or delete files inside. Permissions are given separately to the owner, the group and everyone else. I see them with ls -l.",
"points": [
"r = read, w = write, x = execute",
"Three sets: owner, group, others",
"Meaning differs slightly for directories",
"Check with ls -l"
],
"follow": "What does x mean on a directory?",
"mistake": "Believing execute only matters for programs and not for directories."
},
{
"id": "lx.ip.03",
"level": "b",
"kind": "concept",
"q": "What is sudo and why not work as root all the time?",
"answer": "Sudo runs one command with the rights of another user, usually root, after checking that I am allowed. Root can change or delete anything, so one typing mistake can break the whole system. With sudo I use root power only for the command that needs it, and the use is recorded in logs. That is safer and gives better accountability.",
"points": [
"Runs a single command as root",
"Needs permission in sudoers",
"Limits damage from mistakes",
"Actions are logged"
],
"follow": "Which command do you use to see who you are logged in as?",
"mistake": "Saying it is better to log in as root so that nothing ever fails."
},
{
"id": "lx.ip.04",
"level": "b",
"kind": "concept",
"q": "What is the difference between cat, less, head and tail?",
"answer": "Cat prints a whole file at once, so it suits small files. Less opens a file page by page, so I can scroll and search in a large file. Head shows the first lines, ten by default, and tail shows the last lines. Tail with the follow option keeps showing new lines as they are added, which is great for logs.",
"points": [
"cat: whole file",
"less: scrollable viewer",
"head: first lines",
"tail: last lines, -f follows"
],
"follow": "How do you show only the first 5 lines of a file?",
"mistake": "Using cat on a huge log file and flooding the terminal."
},
{
"id": "lx.ip.05",
"level": "b",
"kind": "concept",
"q": "Is there a recycle bin when you use rm on Linux?",
"answer": "No. The rm command deletes the file immediately and I cannot get it back from a recycle bin. With the recursive option it deletes a whole folder with everything inside. So I check my current folder with pwd and the file list with ls before deleting. A good habit is rm with the interactive option when I am unsure, and never running it carelessly with sudo.",
"points": [
"rm deletes permanently",
"-r removes folders recursively",
"Check with ls and pwd first",
"-i asks before each delete"
],
"follow": "What is the difference between rm -r and rmdir?",
"mistake": "Assuming deleted files can be restored from trash."
},
{
"id": "lx.ip.06",
"level": "b",
"kind": "concept",
"q": "What are users and groups in Linux?",
"answer": "A user is an account that owns files and runs processes. A group is a collection of users, so we can give the same access to many people at once. Every file has an owner and a group. For example, a team of developers can share a project folder by being in the same group. The id command shows my user and my groups.",
"points": [
"User owns files and processes",
"Group gives shared access",
"File has owner and group",
"id shows user and groups"
],
"follow": "How do you add an existing user to a group?",
"mistake": "Mixing up user and group ownership in ls -l."
},
{
"id": "lx.ip.07",
"level": "b",
"kind": "scenario",
"q": "You try to run ./deploy.sh and get 'Permission denied'. What do you check?",
"answer": "I check the permissions with ls -l. If the file has no execute bit, I add it with chmod plus x, and then run it again. I also check that I own the file or have the right to run it, and that the first line names the correct interpreter. If I do not trust the script, I read it before running it.",
"points": [
"ls -l to see permissions",
"chmod +x adds execute",
"Check owner and path",
"Check the shebang line",
"Read unknown scripts first"
],
"follow": "What is the first line #!/bin/bash called?",
"mistake": "Running the script with sudo straight away instead of fixing the permission."
},
{
"id": "lx.ip.08",
"level": "b",
"kind": "scenario",
"q": "A log file is huge and you only want to see the newest 50 lines and watch new ones arrive. What do you use?",
"answer": "I use tail. The command tail with the number option and 50 shows the last 50 lines. Adding the follow option keeps the command running and prints new lines live, so I can watch errors as they happen. I stop it with Control plus C. I avoid cat on huge files because it would flood the screen.",
"points": [
"tail -n 50 for the last lines",
"-f follows new lines",
"Ctrl+C to stop",
"Avoid cat on big logs"
],
"follow": "How would you search the same log for the word ERROR?",
"mistake": "Opening the huge file in an editor and scrolling."
},
{
"id": "lx.ip.09",
"level": "b",
"kind": "code",
"q": "Explain the permissions in this line of ls -l output.",
"code": "-rwxr-xr-- 1 asha dev 120 Dec  5 10:30 run.sh",
"lang": "shell",
"answer": "The first dash means it is a regular file. The next three letters, rwx, mean the owner asha can read, write and execute. The next three, r-x, mean the group dev can read and execute but not write. The last three, r--, mean everyone else can only read. The file is a script of 120 bytes.",
"points": [
"First character is the file type",
"Three sets: owner, group, others",
"rwx / r-x / r--",
"Owner asha, group dev"
],
"follow": "What octal number represents rwxr-xr--?",
"mistake": "Reading the permissions as one block instead of three sets."
},
{
"id": "lx.ip.10",
"level": "b",
"kind": "code",
"q": "What does this command do?",
"code": "chmod 640 notes.txt",
"lang": "shell",
"answer": "It changes the permissions of notes.txt using numbers. Six for the owner means read plus write, four for the group means read only, and zero for others means no access. So the owner can read and write, the group can only read, and everyone else cannot do anything. Read is 4, write is 2 and execute is 1, added together.",
"points": [
"Octal: r=4, w=2, x=1",
"6 = rw-",
"4 = r--",
"0 = ---"
],
"follow": "What would chmod 755 give?",
"mistake": "Thinking the digits are owner, others, group."
},
{
"id": "lx.ip.11",
"level": "i",
"kind": "concept",
"q": "What is the difference between a process and a service?",
"answer": "A process is any running program, with its own process id. A service, also called a daemon, is a program that runs in the background to provide something, like a web server or a database, and usually starts at boot. On modern systems a service is managed by systemd, and a service is made of one or more processes.",
"points": [
"Process = running program with a PID",
"Service = background program managed by systemd",
"Services usually start at boot",
"Use ps/top for processes, systemctl for services"
],
"follow": "How can you find the PID of a running program?",
"mistake": "Saying a service and a process are two unrelated things."
},
{
"id": "lx.ip.12",
"level": "i",
"kind": "concept",
"q": "What is the difference between systemctl start and systemctl enable?",
"answer": "Start runs the service right now but does not change what happens after a reboot. Enable makes the service start automatically at boot but does not start it now. So for a web server I often need both: start it now and enable it for the future. Systemctl status shows whether it is running and enabled.",
"points": [
"start = now",
"enable = at boot",
"Often need both",
"status shows the current state"
],
"follow": "Which systemctl command stops a service from starting at boot?",
"mistake": "Thinking enable also starts the service immediately."
},
{
"id": "lx.ip.13",
"level": "i",
"kind": "concept",
"q": "What is the difference between apt update and apt upgrade?",
"answer": "Apt update downloads the latest list of available packages and versions from the repositories. It does not install anything. Apt upgrade installs newer versions of packages already installed, using that list. So I run update first, then upgrade. Installing a new package is done with apt install, and these commands need sudo.",
"points": [
"update refreshes the package list",
"upgrade installs newer versions",
"Run update first",
"install adds a new package",
"Needs sudo"
],
"follow": "How do you remove a package?",
"mistake": "Believing apt update installs new software versions."
},
{
"id": "lx.ip.14",
"level": "i",
"kind": "scenario",
"q": "A website on your Linux server is not opening. How do you check the web server?",
"answer": "First I check if the service is running with systemctl status. If it is stopped or failed, I read its recent logs with journalctl and fix the error. Then I check that it listens on the right port with the ss command. I also check the firewall, and I test from the server itself using curl to separate server problems from network problems.",
"points": [
"systemctl status for the service",
"journalctl for error messages",
"ss to see listening ports",
"Check the firewall",
"curl to test locally"
],
"follow": "What does Connection refused usually mean compared to a timeout?",
"mistake": "Restarting the whole server without reading any logs."
},
{
"id": "lx.ip.15",
"level": "i",
"kind": "scenario",
"q": "A program is stuck and using all the CPU. How do you stop it?",
"answer": "I find it with top or ps, and note its process id. Then I ask it to stop politely with the kill command, which sends the default TERM signal and lets the program clean up. If it still does not stop, I use signal KILL, which ends it immediately but without cleanup. I check that I kill the right process id.",
"points": [
"top or ps to find the PID",
"kill sends TERM by default",
"KILL is the last resort",
"Double check the PID"
],
"follow": "What is the difference between kill and killall?",
"mistake": "Using the force signal first and risking lost data."
},
{
"id": "lx.ip.16",
"level": "i",
"kind": "scenario",
"q": "From your server you cannot reach an external website. How do you narrow down the problem?",
"answer": "I go step by step. First ping the server's gateway to check the local network. Then ping a public IP address to check internet access. Then test a domain name, because if the IP works but the name does not, it is a DNS problem. I also check my IP address and routes with the ip command, and look at the firewall.",
"points": [
"Test local network first",
"Ping an IP, then a domain name",
"IP works but name fails means DNS",
"ip addr and ip route",
"Check the firewall"
],
"follow": "Which command shows the DNS lookup result for a domain?",
"mistake": "Only pinging the website name and stopping there."
},
{
"id": "lx.ip.17",
"level": "i",
"kind": "code",
"q": "What does this script print when run as ./check.sh app.log, if the file exists?",
"code": "#!/bin/bash\nif [ -f \"$1\" ]; then\n  echo \"File found\"\nelse\n  echo \"Missing\"\nfi",
"lang": "shell",
"answer": "It prints the line File found. The test in square brackets with the f option checks whether the first argument, dollar one, is an existing regular file. Because the file exists, the first branch runs. If the file did not exist, the else branch would print Missing. Quotes around the variable protect against spaces in file names.",
"points": [
"$1 is the first argument",
"-f tests for a regular file",
"if / else / fi",
"Quote variables"
],
"follow": "How do you see the exit code of the last command?",
"mistake": "Forgetting the spaces inside the square brackets."
},
{
"id": "lx.ip.18",
"level": "i",
"kind": "code",
"q": "What does this pipeline do?",
"code": "grep ERROR app.log | wc -l",
"lang": "shell",
"answer": "It searches app.log for lines containing the word ERROR and counts how many matching lines there are, then prints that number. The pipe sends the output of grep into wc, which counts lines with the l option. The same count can be got with grep and the c option. Grep is case sensitive unless I add the i option.",
"points": [
"grep filters matching lines",
"| passes output to the next command",
"wc -l counts lines",
"grep -c does it directly"
],
"follow": "How would you make the search ignore upper and lower case?",
"mistake": "Thinking the pipe saves a file instead of passing the output on."
},
{
"id": "lx.ip.19",
"level": "a",
"kind": "concept",
"q": "How is a cron schedule written?",
"answer": "A cron line has five time fields and then the command. The fields are minute, hour, day of month, month and day of week. A star means every value. Numbers can be lists, ranges or steps. We edit our own jobs with crontab -e. For example, 0 3 * * * runs a command at 3 AM every day.",
"points": [
"Five fields then the command",
"minute hour day month weekday",
"* means every value",
"crontab -e edits jobs"
],
"follow": "How would you run a job every 15 minutes?",
"mistake": "Mixing up the order and putting the hour first."
},
{
"id": "lx.ip.20",
"level": "a",
"kind": "concept",
"q": "What is the difference between journalctl and the files in /var/log?",
"answer": "Journalctl reads the systemd journal, a central log that can be filtered by service, time or priority. The files in /var/log are plain text logs written by programs or by a log service, and I read them with tools like less, tail and grep. Which sources exist depends on the distribution. For one service I can use journalctl with the unit option.",
"points": [
"journalctl reads the systemd journal",
"/var/log has text log files",
"Filter journal by unit and time",
"Availability depends on the distribution"
],
"follow": "How do you see only the logs since this boot?",
"mistake": "Assuming every log is a plain text file in /var/log."
},
{
"id": "lx.ip.21",
"level": "a",
"kind": "concept",
"q": "How do SSH keys work and which key must never be shared?",
"answer": "SSH keys are a pair: a private key and a public key. I create the pair with ssh-keygen. I keep the private key secret on my machine. I put the public key on the server, in the authorized keys file of my account. When I connect, the server checks that only my private key could have signed the login. So no password travels over the network. Never share the private key.",
"points": [
"Key pair: public and private",
"Public key goes on the server",
"Private key stays secret",
"ssh-keygen creates the pair",
"More secure than passwords"
],
"follow": "How do you protect the private key if the laptop is stolen?",
"mistake": "Sending the private key by email to the server admin."
},
{
"id": "lx.ip.22",
"level": "a",
"kind": "scenario",
"q": "Users say a Linux server has become very slow. How do you find the cause?",
"answer": "I check the main resources one by one. With top I look at CPU use and the load, and find the heaviest process. With free I check memory and swap. With df I check disk space, because a full disk causes strange problems. I also look at the recent logs. Once I know the resource that is short, I fix that process.",
"points": [
"top for CPU and load",
"free -h for memory",
"df -h for disk space",
"Logs for recent errors",
"Fix the heavy process, not the whole server"
],
"follow": "What does a high load average tell you?",
"mistake": "Rebooting immediately and losing the evidence."
},
{
"id": "lx.ip.23",
"level": "a",
"kind": "scenario",
"q": "Your cron job works when you run it by hand, but it never runs on schedule. What do you check?",
"answer": "Cron runs with a very small environment, so the PATH is different. I use full paths for commands and files in the script. I check the five time fields, the script's execute permission, and that the cron service is running. I redirect output and errors to a log file, and read the system logs for cron messages. Then I test again.",
"points": [
"Cron has a minimal environment",
"Use absolute paths",
"Check the schedule and execute permission",
"Redirect output to a log file",
"Check cron service and logs"
],
"follow": "How do you make cron send you the output?",
"mistake": "Assuming cron uses the same PATH as your login shell."
},
{
"id": "lx.ip.24",
"level": "a",
"kind": "code",
"q": "When does this cron line run?",
"code": "30 2 * * 1-5 /home/asha/backup.sh",
"lang": "shell",
"answer": "It runs at 2:30 AM, from Monday to Friday, every week of every month. The first field is minute 30, the second is hour 2, the two stars mean every day of month and every month, and 1-5 means Monday to Friday. At that time it runs the backup script from asha's home folder, using the full path.",
"points": [
"30 = minute",
"2 = hour (24 hour clock)",
"1-5 = Monday to Friday",
"Full path to the script"
],
"follow": "How would you make it run only on Sundays?",
"mistake": "Reading 30 2 as 2 hours 30 days."
}
];
