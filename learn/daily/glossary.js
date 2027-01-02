/* Kramavriddhi Learn glossary (S5): tap a bold tech word for its meaning. key/aliases = the bold word in lower case. Reviewed by the expert reviewer 23 Nov 2026 and 2 Jan 2027.
   only: the skills in which this meaning counts ("role" is something else in AWS and in Ansible); without it, all skills. New meanings are in English only. */
window.KV_GLOSS = [
{
"key": "f-string",
"aliases": [],
"term": "f-string",
"def": "A string starting with f where names inside curly braces are replaced by their values.",
"te": "f తో మొదలయ్యే string. అందులో { } మధ్య ఉన్న పేర్లు వాటి values తో మారిపోతాయి."
},
{
"key": "variable",
"aliases": [],
"term": "Variable",
"def": "A name that points to a value, so you can use or change that value later.",
"te": "ఒక value కి పెట్టిన పేరు. తర్వాత ఆ value ని వాడొచ్చు, మార్చొచ్చు."
},
{
"key": "list",
"aliases": [],
"only": [
"py"
],
"term": "List",
"def": "An ordered collection of items in square brackets that you can change after creating it.",
"te": "Square brackets లో ఉండే items వరుస. తయారుచేసిన తర్వాత కూడా మార్చొచ్చు."
},
{
"key": "tuple",
"aliases": [],
"term": "Tuple",
"def": "An ordered collection of items in round brackets that cannot be changed after creating it.",
"te": "Round brackets లో ఉండే items వరుస. తయారుచేసిన తర్వాత మార్చలేము."
},
{
"key": "set",
"aliases": [],
"only": [
"py"
],
"term": "Set",
"def": "A collection of items with no repeats and no fixed order.",
"te": "Repeat లేకుండా, నిర్ణీత order లేకుండా ఉండే items collection."
},
{
"key": "dictionary",
"aliases": [],
"term": "Dictionary",
"def": "A collection of key and value pairs, where you look up a value using its key.",
"te": "Key, value జతల collection. Key ఇచ్చి దాని value ని తీసుకుంటాం."
},
{
"key": "list comprehension",
"aliases": [
"dict comprehension"
],
"term": "List comprehension",
"def": "A short one-line way to build a new list or dictionary from another collection.",
"te": "ఒక collection నుంచి కొత్త list లేదా dictionary ని ఒక్క లైన్ లో తయారుచేసే చిన్న పద్ధతి."
},
{
"key": "traceback",
"aliases": [
"last line"
],
"term": "Traceback",
"def": "The message Python prints when an error happens; its last line names the error type and reason.",
"te": "Error వచ్చినప్పుడు Python చూపే message. దాని చివరి లైన్ లో error పేరు, కారణం ఉంటాయి."
},
{
"key": "module",
"aliases": [],
"only": [
"py"
],
"term": "Module",
"def": "A Python file with code you can import and reuse in other programs.",
"te": "Import చేసి వేరే programs లో మళ్ళీ వాడుకోగలిగే Python file."
},
{
"key": "methods",
"aliases": [],
"only": [
"py"
],
"term": "Method",
"def": "A function that belongs to an object or class, called with a dot, like text.upper().",
"te": "Object లేదా class కి చెందిన function. Dot తో call చేస్తాం, ఉదా text.upper()."
},
{
"key": "default argument",
"aliases": [
"mutable default trap"
],
"term": "Default argument",
"def": "A value a parameter uses when no argument is given; a mutable default like a list is shared between calls.",
"te": "Argument ఇవ్వకపోతే parameter వాడే value. List లాంటి mutable default అన్ని calls లో shared అవుతుంది."
},
{
"key": "keyword arguments",
"aliases": [],
"term": "Keyword arguments",
"def": "Arguments passed by name, like greet(name='Asha'), so their order does not matter.",
"te": "పేరుతో ఇచ్చే arguments, ఉదా greet(name='Asha'). వాటి order ముఖ్యం కాదు."
},
{
"key": "class",
"aliases": [
"object",
"self",
"inherits"
],
"only": [
"py"
],
"term": "Class",
"def": "A blueprint for making objects; each object has its own data, and self means that object.",
"te": "Objects తయారుచేసే blueprint. ప్రతి object కి సొంత data ఉంటుంది. self అంటే ఆ object."
},
{
"key": "virtual environment",
"aliases": [
"activate"
],
"only": [
"py"
],
"term": "Virtual environment",
"def": "An isolated folder with its own Python packages, so projects do not clash; you activate it before use.",
"te": "ప్రతి project కి వేరు Python packages ఉండే isolated folder. వాడే ముందు activate చేయాలి."
},
{
"key": "json",
"aliases": [],
"term": "JSON",
"def": "A text format for data using keys and values, widely used to exchange data between programs.",
"te": "Keys, values తో data ని text గా రాసే format. Programs మధ్య data పంపడానికి ఎక్కువగా వాడతారు."
},
{
"key": "csv",
"aliases": [],
"term": "CSV",
"def": "A plain text file where each line is a row and values are separated by commas.",
"te": "ప్రతి లైన్ ఒక row, values commas తో వేరుచేసి ఉండే simple text file."
},
{
"key": "case-sensitive",
"aliases": [],
"term": "Case-sensitive",
"def": "Treats capital and small letters as different, so Name and name are two different things.",
"te": "Capital, small letters ని వేరుగా చూస్తుంది. Name, name రెండూ వేరువేరు."
},
{
"key": "git",
"aliases": [
"snapshots",
"history"
],
"only": [
"git",
"az"
],
"term": "Git",
"def": "A tool that saves snapshots of your project over time, so you can see history and go back.",
"te": "మీ project snapshots ని save చేసే tool. History చూడొచ్చు, వెనక్కి కూడా వెళ్లొచ్చు."
},
{
"key": "repository",
"aliases": [],
"term": "Repository",
"def": "A project folder tracked by Git, together with its full history.",
"te": "Git track చేసే project folder, దాని పూర్తి history తో సహా."
},
{
"key": "github",
"aliases": [],
"term": "GitHub",
"def": "A website that hosts Git repositories online so teams can share code and review changes.",
"te": "Git repositories ని online లో ఉంచి, teams code share చేసి changes review చేసే website."
},
{
"key": "branch",
"aliases": [],
"only": [
"git"
],
"term": "Branch",
"def": "A separate line of work in Git, so you can try changes without touching the main code.",
"te": "Git లో వేరే పని దారి. Main code ని ముట్టుకోకుండా changes try చేయొచ్చు."
},
{
"key": "merge",
"aliases": [],
"only": [
"git"
],
"term": "Merge",
"def": "Combining the changes from one branch into another.",
"te": "ఒక branch లోని changes ని ఇంకో branch లో కలపడం."
},
{
"key": "merge commit",
"aliases": [
"fast-forward"
],
"term": "Merge commit",
"def": "A commit that joins two branches; if no new work happened on the target, Git can fast-forward instead.",
"te": "రెండు branches ని కలిపే commit. Target లో కొత్త పని లేకపోతే Git fast-forward చేస్తుంది."
},
{
"key": "conflict",
"aliases": [],
"only": [
"git"
],
"term": "Merge conflict",
"def": "Happens when two branches changed the same lines, so Git asks you to choose what to keep.",
"te": "రెండు branches ఒకే లైన్లు మారిస్తే వస్తుంది. ఏది ఉంచాలో మీరే ఎంచుకోవాలి."
},
{
"key": "pull request",
"aliases": [],
"term": "Pull request",
"def": "A request on GitHub to merge your branch, where others can review and comment first.",
"te": "మీ branch ని merge చేయమని GitHub లో పెట్టే request. ముందు ఇతరులు review చేసి comments ఇస్తారు."
},
{
"key": "file permissions",
"aliases": [
"owner",
"others"
],
"only": [
"lx"
],
"term": "File permissions",
"def": "Rules for who can read (r), write (w) or execute (x) a file: its owner, its group, or others.",
"te": "ఒక file ని ఎవరు read (r), write (w), execute (x) చేయొచ్చో చెప్పే rules: owner, group, లేదా others."
},
{
"key": "root",
"aliases": [
"root user"
],
"term": "Root",
"def": "The all-powerful admin account on a system, or on AWS the account owner; use it only when needed.",
"te": "System లో అన్ని అధికారాలు ఉన్న admin account (AWS లో account owner). అవసరమైనప్పుడే వాడాలి."
},
{
"key": "sudo",
"aliases": [],
"term": "sudo",
"def": "A Linux command that runs one command with admin rights, after you prove you are allowed.",
"te": "ఒక command ని admin హక్కులతో నడిపే Linux command. మీకు అనుమతి ఉండాలి."
},
{
"key": "process",
"aliases": [],
"term": "Process",
"def": "A program that is currently running on the computer.",
"te": "Computer లో ప్రస్తుతం నడుస్తున్న program."
},
{
"key": "packages",
"aliases": [],
"only": [
"lx",
"rh",
"ans"
],
"term": "Package",
"def": "Software bundled for installing, usually through a package manager like dnf or apt.",
"te": "Install చేయడానికి కట్టిన software. dnf, apt లాంటి package manager తో install చేస్తాం."
},
{
"key": "shell script",
"aliases": [],
"term": "Shell script",
"def": "A text file of terminal commands that run one after another.",
"te": "వరుసగా నడిచే terminal commands ఉన్న text file."
},
{
"key": "shebang",
"aliases": [],
"term": "Shebang",
"def": "The first line of a script, starting with #!, that says which program should run it.",
"te": "Script మొదటి లైన్, #! తో మొదలవుతుంది. ఏ program దాన్ని నడపాలో చెబుతుంది."
},
{
"key": "red hat enterprise linux (rhel)",
"aliases": [],
"term": "Red Hat Enterprise Linux (RHEL)",
"def": "A Linux operating system from Red Hat, made for businesses and supported with updates.",
"te": "Red Hat తయారు చేసిన, కంపెనీల కోసం ఉన్న Linux operating system. Updates support ఉంటుంది."
},
{
"key": "dnf",
"aliases": [],
"term": "dnf",
"def": "The package manager on RHEL that installs, updates and removes software.",
"te": "RHEL లో software install, update, remove చేసే package manager."
},
{
"key": "repositories",
"aliases": [],
"only": [
"rh",
"lx",
"ans"
],
"term": "Software repository",
"def": "A server location that holds packages your package manager can download.",
"te": "Package manager download చేసుకునే packages ఉండే server చోటు."
},
{
"key": "systemd",
"aliases": [],
"term": "systemd",
"def": "The Linux system that starts, stops and manages services and the boot process.",
"te": "Services ని start, stop చేసి boot ని నడిపే Linux system."
},
{
"key": "firewalld",
"aliases": [],
"term": "firewalld",
"def": "The RHEL firewall service that decides which network traffic is allowed in or out.",
"te": "ఏ network traffic లోపలికి/బయటకి రావచ్చో నిర్ణయించే RHEL firewall service."
},
{
"key": "selinux",
"aliases": [
"enforcing",
"permissive",
"disabled"
],
"only": [
"rh",
"lx",
"ans"
],
"term": "SELinux",
"def": "A Linux security layer with modes: enforcing blocks violations, permissive only logs them, disabled is off.",
"te": "Linux security layer. Enforcing అయితే block, permissive అయితే log మాత్రమే, disabled అయితే off."
},
{
"key": "openshift",
"aliases": [],
"term": "OpenShift",
"def": "Red Hat's platform built on Kubernetes that adds extra tools for running containers.",
"te": "Kubernetes పై Red Hat కట్టిన platform. Containers నడపడానికి అదనపు tools ఇస్తుంది."
},
{
"key": "route",
"aliases": [],
"only": [
"rh"
],
"term": "Route",
"def": "An OpenShift object that gives an application a public web address.",
"te": "Application కి public web address ఇచ్చే OpenShift object."
},
{
"key": "subscription",
"aliases": [
"subscriptions"
],
"only": [
"az"
],
"term": "Subscription",
"def": "An agreement to use a product; in Azure it is the billing container that holds your resources.",
"te": "ఒక product వాడటానికి ఒప్పందం. Azure లో resources, billing ఉండే container."
},
{
"key": "where",
"aliases": [],
"only": [
"sql"
],
"term": "WHERE",
"def": "The SQL clause that keeps only the rows that match a condition.",
"te": "Condition కి సరిపోయే rows ని మాత్రమే ఉంచే SQL clause."
},
{
"key": "group by",
"aliases": [],
"term": "GROUP BY",
"def": "The SQL clause that puts rows with the same value together, so you can count or total each group.",
"te": "ఒకే value ఉన్న rows ని కలిపే SQL clause. ప్రతి group కి count లేదా total తీయొచ్చు."
},
{
"key": "having",
"aliases": [],
"term": "HAVING",
"def": "The SQL clause that filters groups after GROUP BY, unlike WHERE which filters rows.",
"te": "GROUP BY తర్వాత groups ని filter చేసే clause. WHERE rows ని filter చేస్తుంది."
},
{
"key": "join",
"aliases": [],
"term": "JOIN",
"def": "The SQL way to combine rows from two tables using a matching column.",
"te": "రెండు tables లో matching column ఆధారంగా rows ని కలిపే SQL పద్ధతి."
},
{
"key": "subquery",
"aliases": [],
"term": "Subquery",
"def": "A query written inside another query, whose result the outer query uses.",
"te": "ఇంకో query లోపల రాసిన query. దాని result ని బయటి query వాడుతుంది."
},
{
"key": "primary key",
"aliases": [],
"term": "Primary key",
"def": "A column whose value is unique for every row, so each row can be identified.",
"te": "ప్రతి row కి వేరుగా ఉండే value ఉన్న column. దానితో ప్రతి row ని గుర్తించొచ్చు."
},
{
"key": "sql",
"aliases": [],
"term": "SQL",
"def": "The standard language for asking questions of data stored in tables.",
"te": "Tables లో ఉన్న data ని అడగడానికి వాడే standard language."
},
{
"key": "image",
"aliases": [],
"only": [
"dk",
"k8s",
"rh",
"ops"
],
"term": "Image",
"def": "A read-only package with an app and everything it needs; containers are started from it.",
"te": "App, దానికి కావాల్సినవన్నీ ఉన్న read-only package. దీని నుంచే containers start అవుతాయి."
},
{
"key": "container",
"aliases": [
"containers"
],
"only": [
"dk",
"k8s",
"rh",
"ops"
],
"term": "Container",
"def": "A running, isolated copy of an app made from an image.",
"te": "Image నుంచి తయారై నడుస్తున్న, isolated app copy."
},
{
"key": "dockerfile",
"aliases": [],
"term": "Dockerfile",
"def": "A text file with step-by-step instructions to build a Docker image.",
"te": "Docker image తయారుచేసే steps ఉన్న text file."
},
{
"key": "volume",
"aliases": [],
"only": [
"dk"
],
"term": "Volume",
"def": "Storage managed by Docker that keeps data even after a container is removed.",
"te": "Container తీసేసినా data ఉంచే Docker storage."
},
{
"key": "user-defined bridge network",
"aliases": [
"container name"
],
"term": "Bridge network",
"def": "A Docker network where containers can reach each other using their container names.",
"te": "Containers ఒకదాన్ని ఇంకోటి container పేరుతో చేరుకోగలిగే Docker network."
},
{
"key": "compose file",
"aliases": [],
"term": "Docker Compose file",
"def": "A YAML file that describes several containers and how they run together.",
"te": "చాలా containers ని, అవి కలిసి ఎలా నడవాలో వివరించే YAML file."
},
{
"key": "registry",
"aliases": [
"azure container registry"
],
"term": "Container registry",
"def": "A place that stores and shares container images, like Docker Hub.",
"te": "Container images ని store చేసి share చేసే చోటు, ఉదా Docker Hub.",
"cloud": {
"aws": "Amazon Elastic Container Registry (Amazon ECR)",
"azure": "Azure Container Registry",
"gcp": "Artifact Registry"
}
},
{
"key": "kubernetes",
"aliases": [],
"term": "Kubernetes",
"def": "Open-source software that runs and manages many containers across many machines.",
"te": "చాలా machines లో చాలా containers ని నడిపి manage చేసే open-source software.",
"cloud": {
"aws": "Amazon Elastic Kubernetes Service (Amazon EKS)",
"azure": "Azure Kubernetes Service (AKS)",
"gcp": "Google Kubernetes Engine (GKE)"
}
},
{
"key": "cluster",
"aliases": [],
"only": [
"k8s",
"rh"
],
"term": "Cluster",
"def": "A group of machines (nodes) working together to run your containers.",
"te": "Containers నడపడానికి కలిసి పనిచేసే machines (nodes) group."
},
{
"key": "nodes",
"aliases": [],
"only": [
"k8s",
"rh"
],
"term": "Node",
"def": "One machine, real or virtual, inside a Kubernetes cluster.",
"te": "Kubernetes cluster లోని ఒక machine (real లేదా virtual)."
},
{
"key": "pod",
"aliases": [],
"term": "Pod",
"def": "The smallest unit in Kubernetes; it holds one or more containers that run together.",
"te": "Kubernetes లో చిన్న unit. కలిసి నడిచే ఒకటి లేదా ఎక్కువ containers ఉంటాయి."
},
{
"key": "deployment",
"aliases": [],
"only": [
"k8s",
"rh"
],
"term": "Deployment",
"def": "A Kubernetes object that keeps the wanted number of identical pods running and handles updates.",
"te": "కావాల్సిన సంఖ్యలో ఒకేలాంటి pods నడిపి, updates చూసే Kubernetes object."
},
{
"key": "rolling update",
"aliases": [],
"term": "Rolling update",
"def": "Replacing old pods with new ones gradually, so the app stays available.",
"te": "పాత pods ని కొత్తవాటితో కొద్దికొద్దిగా మార్చడం, app ఆగకుండా ఉంటుంది."
},
{
"key": "labels",
"aliases": [],
"only": [
"k8s",
"rh"
],
"term": "Label",
"def": "A key and value tag on a Kubernetes object, used to find and group objects.",
"te": "Kubernetes object పై ఉండే key, value tag. Objects ని వెతకడానికి, group చేయడానికి వాడతారు."
},
{
"key": "configmap",
"aliases": [],
"term": "ConfigMap",
"def": "A Kubernetes object that stores non-secret settings for your app.",
"te": "App కి కావాల్సిన secret కాని settings ని ఉంచే Kubernetes object."
},
{
"key": "secret",
"aliases": [],
"only": [
"k8s"
],
"term": "Secret",
"def": "A Kubernetes object for sensitive data like passwords, kept apart from the app code.",
"te": "Passwords లాంటి sensitive data ని code నుంచి వేరుగా ఉంచే Kubernetes object."
},
{
"key": "horizontalpodautoscaler",
"aliases": [],
"term": "HorizontalPodAutoscaler",
"def": "A Kubernetes object that adds or removes pods automatically based on load.",
"te": "Load ని బట్టి pods ని automatic గా పెంచి తగ్గించే Kubernetes object."
},
{
"key": "idempotent",
"aliases": [],
"term": "Idempotent",
"def": "Running it many times gives the same result as running it once.",
"te": "ఎన్నిసార్లు నడిపినా, ఒక్కసారి నడిపినట్టే అదే result వస్తుంది."
},
{
"key": "playbook",
"aliases": [
"end of the play"
],
"only": [
"ans"
],
"term": "Playbook",
"def": "A YAML file listing the tasks Ansible should run on your servers.",
"te": "Ansible మీ servers పై చేయాల్సిన tasks ఉండే YAML file."
},
{
"key": "inventory",
"aliases": [],
"only": [
"ans"
],
"term": "Inventory",
"def": "The list of servers that Ansible manages, often grouped.",
"te": "Ansible manage చేసే servers జాబితా, తరచుగా groups గా ఉంటుంది."
},
{
"key": "ad-hoc command",
"aliases": [],
"term": "Ad-hoc command",
"def": "A one-off Ansible command run straight from the terminal, without writing a playbook.",
"te": "Playbook రాయకుండా terminal నుంచే నేరుగా నడిపే ఒక్కసారి Ansible command."
},
{
"key": "handler",
"aliases": [
"notified"
],
"only": [
"ans"
],
"term": "Handler",
"def": "A task that runs only when another task reports a change, like restarting a service.",
"te": "వేరే task మార్పు చేసినప్పుడే నడిచే task, ఉదా service restart."
},
{
"key": "no agent",
"aliases": [],
"term": "Agentless",
"def": "Ansible needs no software installed on the servers it manages; it connects over SSH.",
"te": "Manage చేసే servers లో ఏ software install చేయక్కర్లేదు. Ansible SSH తో connect అవుతుంది."
},
{
"key": "apt",
"aliases": [],
"term": "apt",
"def": "The package manager on Debian and Ubuntu that installs and updates software.",
"te": "Debian, Ubuntu లో software install, update చేసే package manager."
},
{
"key": "template",
"aliases": [],
"only": [
"ans"
],
"term": "Template",
"def": "A file with placeholders that Ansible fills with real values for each server.",
"te": "ప్రతి server కి Ansible నిజమైన values తో నింపే placeholders ఉన్న file."
},
{
"key": "devops",
"aliases": [],
"term": "DevOps",
"def": "Developers and operations teams working together to build, test and release software faster and safely.",
"te": "Developers, operations teams కలిసి software ని వేగంగా, సురక్షితంగా build, test, release చేయడం."
},
{
"key": "environments",
"aliases": [
"dev",
"staging",
"production (prod)"
],
"term": "Environments",
"def": "Separate copies of a system: dev for building, staging for final testing, production for real users.",
"te": "System కి వేరు copies: dev (తయారీ), staging (చివరి testing), production (నిజమైన users)."
},
{
"key": "ci",
"aliases": [
"continuous integration"
],
"term": "CI/CD",
"def": "Continuous Integration builds and tests every change automatically; Continuous Delivery or Deployment releases it.",
"te": "CI ప్రతి change ని automatic గా build, test చేస్తుంది. CD దాన్ని release చేస్తుంది."
},
{
"key": "many unit tests",
"aliases": [
"fewer integration tests",
"few end-to-end tests"
],
"term": "Test pyramid",
"def": "Write many small unit tests, fewer integration tests and only a few slow end-to-end tests.",
"te": "చాలా చిన్న unit tests, తక్కువ integration tests, కొన్ని మాత్రమే నెమ్మదైన end-to-end tests రాయాలి."
},
{
"key": "fails fast",
"aliases": [],
"term": "Fail fast",
"def": "Stopping at the first problem, so errors are found early and cheaply.",
"te": "మొదటి సమస్య దగ్గరే ఆగడం. అప్పుడు errors త్వరగా, తక్కువ ఖర్చుతో దొరుకుతాయి."
},
{
"key": "artifact",
"aliases": [
"same artifact"
],
"term": "Artifact",
"def": "The built output of a pipeline, like a package or image, that you deploy unchanged.",
"te": "Pipeline తయారుచేసే output (package లేదా image). మార్చకుండా అలాగే deploy చేస్తాం."
},
{
"key": "data engineer",
"aliases": [],
"term": "Data engineer",
"def": "A person who builds and maintains the systems that move and prepare data for others to use.",
"te": "Data ని కదిలించి, ఇతరులు వాడుకునేలా సిద్ధం చేసే systems ని తయారుచేసే వ్యక్తి."
},
{
"key": "pipeline",
"aliases": [
"pipelines",
"build the data pipeline"
],
"only": [
"de",
"az",
"snow",
"gcp"
],
"term": "Data pipeline",
"def": "A series of automated steps that move data from sources to where it is used.",
"te": "Sources నుంచి వాడే చోటికి data ని తీసుకెళ్లే automatic steps వరుస."
},
{
"key": "etl",
"aliases": [],
"term": "ETL",
"def": "Extract data from sources, Transform it, then Load it into a destination like a warehouse.",
"te": "Sources నుంచి data ని Extract చేసి, Transform చేసి, warehouse లో Load చేయడం."
},
{
"key": "elt",
"aliases": [
"inside the warehouse"
],
"term": "ELT",
"def": "Load raw data first, then transform it inside the warehouse itself.",
"te": "ముందు raw data ని load చేసి, తర్వాత warehouse లోపలే transform చేయడం."
},
{
"key": "batch",
"aliases": [],
"term": "Batch processing",
"def": "Handling data in large chunks at set times, like once every night.",
"te": "Data ని పెద్ద ముక్కలుగా, నిర్ణీత సమయాల్లో (ఉదా రోజుకి ఒకసారి) process చేయడం."
},
{
"key": "streaming",
"aliases": [],
"term": "Streaming",
"def": "Handling data continuously as it arrives, instead of waiting to collect a batch.",
"te": "Data వచ్చినప్పుడే నిరంతరం process చేయడం, batch కోసం ఎదురుచూడకుండా."
},
{
"key": "latency",
"aliases": [],
"term": "Latency",
"def": "The delay between something happening and its result being available.",
"te": "ఏదైనా జరిగిన తర్వాత దాని result అందుబాటులోకి రావడానికి పట్టే ఆలస్యం."
},
{
"key": "data warehouse",
"aliases": [],
"term": "Data warehouse",
"def": "A database designed to store large amounts of cleaned data for reports and analysis.",
"te": "Reports, analysis కోసం పెద్ద మొత్తంలో శుభ్రమైన data ని నిల్వ చేసే database.",
"cloud": {
"aws": "Amazon Redshift",
"azure": "Fabric Data Warehouse or Azure Synapse Analytics",
"gcp": "BigQuery"
}
},
{
"key": "data lake",
"aliases": [],
"term": "Data lake",
"def": "A store that keeps large amounts of raw data in its original form, often as files.",
"te": "పెద్ద మొత్తంలో raw data ని అసలు రూపంలో (ఎక్కువగా files గా) ఉంచే store."
},
{
"key": "lakehouse",
"aliases": [],
"term": "Lakehouse",
"def": "A design that gives data lake files the table features of a warehouse.",
"te": "Data lake files కి warehouse లాంటి table features ఇచ్చే design."
},
{
"key": "delta lake",
"aliases": [],
"term": "Delta Lake",
"def": "An open table format that adds reliable updates and history to files in a data lake.",
"te": "Data lake files కి నమ్మకమైన updates, history ఇచ్చే open table format."
},
{
"key": "apache iceberg",
"aliases": [],
"term": "Apache Iceberg",
"def": "An open table format for large analytic tables stored as files in a data lake.",
"te": "Data lake లో files గా ఉండే పెద్ద analytic tables కి open table format."
},
{
"key": "parquet",
"aliases": [],
"term": "Parquet",
"def": "A compact file format that stores data by column, which makes analysis fast.",
"te": "Data ని column వారీగా ఉంచే చిన్న file format. Analysis వేగంగా అవుతుంది."
},
{
"key": "dag",
"aliases": [
"dependencies"
],
"term": "DAG",
"def": "A set of tasks joined by dependencies, in one direction with no loops, so order is clear.",
"te": "Dependencies తో కలిసిన tasks సమూహం. ఒకే దిశ, loops లేవు, కాబట్టి order స్పష్టం."
},
{
"key": "apache airflow",
"aliases": [],
"term": "Apache Airflow",
"def": "An open-source tool to schedule, run and monitor workflows written as DAGs in Python.",
"te": "Python లో DAGs గా రాసిన workflows ని schedule చేసి, నడిపి, monitor చేసే open-source tool."
},
{
"key": "retries",
"aliases": [],
"term": "Retries",
"def": "Running a failed task again automatically, which helps with temporary problems.",
"te": "Fail అయిన task ని automatic గా మళ్ళీ నడపడం. తాత్కాలిక సమస్యలకు ఉపయోగం."
},
{
"key": "star schema",
"aliases": [],
"term": "Star schema",
"def": "A table design with one central fact table linked to several dimension tables.",
"te": "మధ్యలో ఒక fact table, దానికి అనేక dimension tables కలిసి ఉండే table design."
},
{
"key": "fact table",
"aliases": [
"fact"
],
"term": "Fact table",
"def": "A table of measurable events, like sales, with numbers and keys pointing to dimensions.",
"te": "Sales లాంటి కొలవగల events table. అందులో numbers, dimensions కి keys ఉంటాయి."
},
{
"key": "dimension tables",
"aliases": [
"dimension"
],
"term": "Dimension table",
"def": "A table describing the who, what, where or when of facts, like customers or dates.",
"te": "Customers, dates లాంటి facts యొక్క వివరాలు చెప్పే table."
},
{
"key": "partitioning",
"aliases": [],
"term": "Partitioning",
"def": "Splitting a large table or dataset into smaller parts, often by date, so queries read less data.",
"te": "పెద్ద table ని (తరచుగా date వారీగా) చిన్న భాగాలుగా చేయడం, queries తక్కువ data చదువుతాయి."
},
{
"key": "transactional",
"aliases": [],
"term": "Transactional (OLTP)",
"def": "A system built for many small, fast reads and writes, like recording each order.",
"te": "ప్రతి order నమోదు లాంటి చిన్న, వేగమైన reads, writes కోసం చేసిన system."
},
{
"key": "databricks",
"aliases": [
"azure databricks"
],
"term": "Databricks",
"def": "A platform built on Apache Spark for big data processing and machine learning.",
"te": "Apache Spark పై కట్టిన, big data processing, machine learning కోసం platform."
},
{
"key": "bronze",
"aliases": [],
"term": "Bronze layer",
"def": "The first medallion layer, holding raw data exactly as it arrived.",
"te": "Medallion లో మొదటి layer. Data వచ్చినట్టే raw గా ఉంటుంది."
},
{
"key": "silver",
"aliases": [],
"term": "Silver layer",
"def": "The medallion layer with cleaned and checked data.",
"te": "శుభ్రం చేసి, check చేసిన data ఉండే medallion layer."
},
{
"key": "gold",
"aliases": [],
"term": "Gold layer",
"def": "The medallion layer with business-ready data for reports.",
"te": "Reports కోసం సిద్ధంగా ఉన్న business data ఉండే medallion layer."
},
{
"key": "medallion",
"aliases": [],
"term": "Medallion architecture",
"def": "A way to organize data into bronze, silver and gold layers, each cleaner than the last.",
"te": "Data ని bronze, silver, gold layers గా పెట్టే పద్ధతి. ప్రతి layer ముందుదాని కంటే శుభ్రం."
},
{
"key": "resource groups",
"aliases": [
"resource group"
],
"term": "Resource group",
"def": "A folder-like container in Azure that holds related resources so you manage and delete them together.",
"te": "సంబంధిత resources ని కలిపి ఉంచే Azure folder. వాటిని కలిపి manage, delete చేయొచ్చు."
},
{
"key": "management groups",
"aliases": [],
"term": "Management group",
"def": "A level above subscriptions in Azure, used to apply rules to many subscriptions at once.",
"te": "Subscriptions పైన ఉండే Azure level. చాలా subscriptions కి ఒకేసారి rules వర్తింపజేయడానికి."
},
{
"key": "azure portal",
"aliases": [],
"term": "Azure portal",
"def": "The Azure website where you create and manage resources by clicking.",
"te": "Clicks తో resources తయారుచేసి manage చేసే Azure website."
},
{
"key": "storage account",
"aliases": [],
"term": "Storage account",
"def": "An Azure account that holds your blobs, files, queues and tables under one name.",
"te": "Blobs, files, queues, tables ని ఒకే పేరుతో ఉంచే Azure account."
},
{
"key": "access tiers",
"aliases": [
"hot",
"cool",
"cold",
"archive"
],
"only": [
"az"
],
"term": "Access tiers",
"def": "Blob storage levels: hot for frequent use, cool and cold for rare use, archive for almost never; colder costs less to store.",
"te": "Blob storage స్థాయిలు: hot తరచు వాడే data కి, cool, cold అరుదుగా వాడే data కి, archive దాదాపు వాడనివాటికి. చల్లనిది storage కి చౌక."
},
{
"key": "rehydrate",
"aliases": [],
"term": "Rehydrate",
"def": "Moving an archived blob back to an online tier so you can read it again.",
"te": "Archive లోని blob ని online tier కి తెచ్చి మళ్ళీ చదివేలా చేయడం."
},
{
"key": "lrs",
"aliases": [
"zrs",
"grs"
],
"term": "Redundancy (LRS, ZRS, GRS)",
"def": "Azure storage copy options: LRS keeps copies in one location, ZRS across zones, GRS in another region.",
"te": "Azure storage copies: LRS ఒకే చోట, ZRS వేర్వేరు zones లో, GRS వేరే region లో."
},
{
"key": "data lake storage gen2",
"aliases": [
"azure data lake storage gen2"
],
"term": "Azure Data Lake Storage Gen2",
"def": "Azure storage built for analytics, adding folders and fine-grained access to Blob storage.",
"te": "Analytics కోసం Azure storage. Blob storage కి folders, సూక్ష్మ access control జోడిస్తుంది."
},
{
"key": "hierarchical namespace",
"aliases": [],
"term": "Hierarchical namespace",
"def": "A setting that gives a storage account real folders instead of only flat names.",
"te": "Storage account కి నిజమైన folders ఇచ్చే setting, flat పేర్లకు బదులు."
},
{
"key": "acls",
"aliases": [],
"term": "ACLs",
"def": "Access control lists: permissions set on individual files and folders.",
"te": "Access control lists: వేర్వేరు files, folders పై పెట్టే permissions."
},
{
"key": "data factory",
"aliases": [
"azure data factory"
],
"term": "Azure Data Factory",
"def": "An Azure service to build and schedule pipelines that copy and transform data.",
"te": "Data ని copy, transform చేసే pipelines తయారుచేసి schedule చేసే Azure service."
},
{
"key": "linked service",
"aliases": [],
"term": "Linked service",
"def": "A saved connection in Data Factory that tells it how to reach a data store.",
"te": "Data store ని ఎలా చేరాలో Data Factory కి చెప్పే saved connection."
},
{
"key": "copy activity",
"aliases": [],
"term": "Copy activity",
"def": "The Data Factory step that copies data from a source to a destination.",
"te": "Source నుంచి destination కి data ని copy చేసే Data Factory step."
},
{
"key": "schedule trigger",
"aliases": [],
"term": "Schedule trigger",
"def": "A Data Factory setting that starts a pipeline at set times.",
"te": "నిర్ణీత సమయాల్లో pipeline ని start చేసే Data Factory setting."
},
{
"key": "stream analytics",
"aliases": [],
"term": "Azure Stream Analytics",
"def": "An Azure service that runs SQL-like queries on live streaming data.",
"te": "Live streaming data పై SQL లాంటి queries నడిపే Azure service."
},
{
"key": "event hubs",
"aliases": [],
"term": "Azure Event Hubs",
"def": "An Azure service that receives large streams of events from many senders.",
"te": "చాలా senders నుంచి పెద్ద event streams ని స్వీకరించే Azure service."
},
{
"key": "azure functions",
"aliases": [
"azure function"
],
"term": "Serverless functions",
"def": "Small pieces of code that run on demand, while the cloud manages the servers for you.",
"te": "అవసరమైనప్పుడు నడిచే చిన్న code. Servers ని cloud చూసుకుంటుంది.",
"cloud": {
"aws": "AWS Lambda",
"azure": "Azure Functions",
"gcp": "Cloud Run functions"
}
},
{
"key": "serverless",
"aliases": [],
"term": "Serverless",
"def": "You run code or queries without creating or managing servers; the cloud handles them for you.",
"te": "Servers తయారుచేయకుండా, manage చేయకుండా code లేదా queries నడుపుతారు. Cloud వాటిని చూసుకుంటుంది."
},
{
"key": "azure sql database",
"aliases": [],
"term": "Azure SQL Database",
"def": "A managed relational database in Azure built on the SQL Server engine; Microsoft handles patching and backups.",
"te": "SQL Server engine పై Azure లో managed database. Patching, backups ని Microsoft చూసుకుంటుంది."
},
{
"key": "synapse",
"aliases": [
"synapse serverless sql"
],
"term": "Azure Synapse Analytics",
"def": "An Azure analytics service combining SQL pools, Spark and pipelines in one place.",
"te": "SQL pools, Spark, pipelines ని ఒకే చోట ఇచ్చే Azure analytics service."
},
{
"key": "dedicated sql pool",
"aliases": [],
"term": "Dedicated SQL pool",
"def": "A Synapse warehouse with reserved compute that you size yourself.",
"te": "మీరే size ఎంచుకునే reserved compute ఉన్న Synapse warehouse."
},
{
"key": "serverless sql pool",
"aliases": [],
"term": "Serverless SQL pool",
"def": "A Synapse option to query files in a data lake with SQL, with no servers to set up.",
"te": "Servers setup లేకుండా data lake files ని SQL తో query చేసే Synapse option."
},
{
"key": "spark pools",
"aliases": [],
"term": "Spark pool",
"def": "A group of machines in Synapse that runs Apache Spark jobs for big data.",
"te": "Big data కోసం Apache Spark jobs నడిపే Synapse లోని machines group."
},
{
"key": "key vault",
"aliases": [
"azure key vault"
],
"term": "Secrets store",
"def": "A secure service for secrets such as passwords and keys, so they stay out of your code.",
"te": "Passwords, keys లాంటి secrets ని code లో పెట్టకుండా సురక్షితంగా ఉంచే service.",
"cloud": {
"aws": "AWS Secrets Manager",
"azure": "Azure Key Vault",
"gcp": "Secret Manager"
}
},
{
"key": "bicep",
"aliases": [],
"term": "Bicep",
"def": "A language for describing Azure resources as code, which Azure then creates for you.",
"te": "Azure resources ని code గా రాసే language. Azure ఆ resources ని తయారుచేస్తుంది."
},
{
"key": "snowflake",
"aliases": [],
"term": "Snowflake",
"def": "A cloud data platform where storage and compute are separate, so each can scale on its own.",
"te": "Storage, compute వేరువేరుగా ఉండే cloud data platform. ప్రతిదీ విడిగా scale అవుతుంది."
},
{
"key": "virtual warehouse",
"aliases": [],
"term": "Virtual warehouse",
"def": "Snowflake compute that runs your queries; you can start, stop and resize it.",
"te": "మీ queries నడిపే Snowflake compute. Start, stop, resize చేయొచ్చు."
},
{
"key": "auto_suspend",
"aliases": [
"auto_resume"
],
"term": "AUTO_SUSPEND",
"def": "Warehouse settings: AUTO_SUSPEND pauses it when idle, AUTO_RESUME starts it again on a query.",
"te": "Warehouse settings: AUTO_SUSPEND ఖాళీగా ఉంటే ఆపుతుంది, AUTO_RESUME query రాగానే మళ్ళీ start చేస్తుంది."
},
{
"key": "database",
"aliases": [],
"only": [
"snow"
],
"term": "Database",
"def": "An organized collection of data; in Snowflake it holds schemas, which hold tables.",
"te": "Organized data collection. Snowflake లో database లో schemas, వాటిలో tables ఉంటాయి."
},
{
"key": "schemas",
"aliases": [],
"term": "Schema",
"def": "A group of related tables and objects inside a database.",
"te": "Database లోపల సంబంధిత tables, objects group."
},
{
"key": "stage",
"aliases": [
"internal",
"external"
],
"only": [
"snow"
],
"term": "Stage",
"def": "A place for data files that Snowflake loads from; internal is inside Snowflake, external is cloud storage.",
"te": "Snowflake load చేసే data files ఉండే చోటు. Internal అంటే Snowflake లోపల, external అంటే cloud storage."
},
{
"key": "snowflake cli",
"aliases": [],
"term": "Snowflake CLI",
"def": "A command-line tool to run SQL and manage Snowflake objects from your terminal.",
"te": "Terminal నుంచి SQL నడిపి Snowflake objects manage చేసే command-line tool."
},
{
"key": "time travel",
"aliases": [
"retention period"
],
"term": "Time Travel",
"def": "Snowflake feature to query or restore data as it was earlier, within the retention period.",
"te": "Retention period లోపు data గతంలో ఎలా ఉందో చూసే లేదా తిరిగి తెచ్చే Snowflake feature."
},
{
"key": "zero-copy",
"aliases": [],
"term": "Zero-copy clone",
"def": "A clone that copies no data when made, so it is instant and adds storage only when data changes.",
"te": "తయారుచేసినప్పుడు data copy చేయని clone. అందుకే వెంటనే అవుతుంది, data మారినప్పుడే అదనపు storage వాడుతుంది."
},
{
"key": "regions",
"aliases": [
"region"
],
"term": "Region",
"def": "A geographic area where a cloud provider has data centers, such as Mumbai or Hyderabad.",
"te": "Cloud provider కి data centers ఉండే భౌగోళిక ప్రాంతం, ఉదా Mumbai, Hyderabad."
},
{
"key": "availability zones (azs)",
"aliases": [
"zones",
"zone"
],
"only": [
"aws",
"gcp",
"az"
],
"term": "Availability zone",
"def": "A separate data center location inside a region, so one failure does not stop everything.",
"te": "Region లోపల వేరే data center చోటు. ఒకటి fail అయినా అన్నీ ఆగిపోవు."
},
{
"key": "iam",
"aliases": [
"azure rbac roles"
],
"term": "IAM",
"def": "Identity and Access Management: controls who can do what on which cloud resource.",
"te": "ఎవరు, ఏ cloud resource పై, ఏమి చేయొచ్చో నియంత్రించే Identity and Access Management.",
"cloud": {
"aws": "AWS Identity and Access Management (IAM)",
"azure": "Microsoft Entra ID and Azure RBAC",
"gcp": "Identity and Access Management (IAM)"
}
},
{
"key": "policies",
"aliases": [],
"term": "Policy",
"def": "A document that lists what actions are allowed or denied on which resources.",
"te": "ఏ resources పై ఏ actions allow లేదా deny అని చెప్పే document."
},
{
"key": "principal",
"aliases": [],
"term": "Principal",
"def": "Who is asking for access, like a user, group or service account.",
"te": "Access అడిగే వారు, ఉదా user, group, service account."
},
{
"key": "service account",
"aliases": [],
"only": [
"gcp"
],
"term": "Service account",
"def": "An identity for an application or program instead of a person.",
"te": "వ్యక్తికి కాకుండా application లేదా program కి ఉండే identity."
},
{
"key": "least privilege",
"aliases": [],
"term": "Least privilege",
"def": "Giving only the permissions needed for a task, and nothing more.",
"te": "ఒక పనికి కావాల్సిన permissions మాత్రమే ఇవ్వడం, అంతకంటే ఎక్కువ కాదు."
},
{
"key": "temporary credentials",
"aliases": [],
"term": "Temporary credentials",
"def": "Access keys that stop working after a short time, which is safer than permanent keys.",
"te": "కొద్దిసేపటికి పనిచేయడం ఆగిపోయే access keys. Permanent keys కంటే సురక్షితం."
},
{
"key": "access keys",
"aliases": [],
"term": "Access keys",
"def": "A key ID and secret that let a program call cloud APIs; keep them private and never share them.",
"te": "Program cloud APIs ని call చేయడానికి key ID, secret. వాటిని private గా ఉంచాలి, ఎవరికీ ఇవ్వకూడదు."
},
{
"key": "ec2",
"aliases": [
"instances",
"compute engine"
],
"only": [
"aws",
"gcp"
],
"term": "Virtual machine",
"def": "A computer you rent in the cloud, with its own operating system, that you start and stop.",
"te": "Cloud లో అద్దెకు తీసుకునే computer. సొంత operating system ఉంటుంది, start, stop చేయొచ్చు.",
"cloud": {
"aws": "Amazon EC2",
"azure": "Azure Virtual Machines",
"gcp": "Compute Engine"
}
},
{
"key": "machine type",
"aliases": [
"instance type"
],
"term": "Machine type",
"def": "The size of a virtual machine: how much CPU and memory it has.",
"te": "Virtual machine సైజు: ఎంత CPU, memory ఉన్నాయి అనేది.",
"cloud": {
"aws": "Amazon EC2 instance types",
"azure": "Azure VM sizes",
"gcp": "Compute Engine machine types"
}
},
{
"key": "ami",
"aliases": [],
"term": "AMI",
"def": "Amazon Machine Image: a template with the operating system used to start an EC2 instance.",
"te": "Amazon Machine Image: EC2 instance start చేయడానికి operating system ఉన్న template."
},
{
"key": "key pair",
"aliases": [
"private key",
"public key"
],
"term": "Key pair",
"def": "A public key and private key used to log in to a server safely; keep the private one secret.",
"te": "Server లోకి సురక్షితంగా login అవ్వడానికి public key, private key జత. Private దాన్ని రహస్యంగా ఉంచాలి."
},
{
"key": "security group",
"aliases": [
"security groups"
],
"term": "Security group",
"def": "A virtual firewall that allows or blocks traffic to and from a resource.",
"te": "Resource కి వచ్చే, వెళ్లే traffic ని allow లేదా block చేసే virtual firewall.",
"cloud": {
"aws": "Amazon EC2 security groups",
"azure": "Azure network security groups (NSG)",
"gcp": "VPC firewall rules"
}
},
{
"key": "network acls",
"aliases": [],
"term": "Network ACL",
"def": "A firewall at the subnet level in AWS that allows or denies traffic.",
"te": "AWS లో subnet స్థాయిలో traffic ని allow లేదా deny చేసే firewall."
},
{
"key": "terminate",
"aliases": [],
"term": "Terminate",
"def": "Permanently deleting an EC2 instance, unlike stop, which keeps it.",
"te": "EC2 instance ని శాశ్వతంగా delete చేయడం. Stop చేస్తే అది ఉంటుంది."
},
{
"key": "tags",
"aliases": [],
"only": [
"az",
"aws",
"gcp"
],
"term": "Tags",
"def": "Key and value labels you add to cloud resources to organize them and track costs.",
"te": "Resources ని organize చేయడానికి, ఖర్చు track చేయడానికి పెట్టే key, value labels."
},
{
"key": "s3",
"aliases": [
"cloud storage"
],
"term": "Object storage",
"def": "A cloud service that stores files as objects in buckets, with no folders to manage.",
"te": "Files ని buckets లో objects గా నిల్వ చేసే cloud service.",
"cloud": {
"aws": "Amazon S3",
"azure": "Azure Blob Storage",
"gcp": "Cloud Storage"
}
},
{
"key": "buckets",
"aliases": [],
"term": "Bucket",
"def": "A container for objects in cloud storage; every bucket name must be globally unique.",
"te": "Cloud storage లో objects ఉంచే container. Bucket పేరు ప్రపంచమంతా వేరుగా ఉండాలి."
},
{
"key": "objects",
"aliases": [
"key"
],
"only": [
"aws",
"gcp"
],
"term": "Object (in storage)",
"def": "The data of a file plus its details (metadata), stored in a bucket and found using its key (its name).",
"te": "Bucket లో ఉండే file data, దాని వివరాలు (metadata). Key (పేరు) తో దొరుకుతుంది."
},
{
"key": "globally unique",
"aliases": [],
"term": "Globally unique",
"def": "No one else in the whole cloud service can have the same name.",
"te": "ఆ cloud service మొత్తంలో మరెవరికీ అదే పేరు ఉండకూడదు."
},
{
"key": "block public access",
"aliases": [],
"term": "Block Public Access",
"def": "An S3 setting that stops buckets and objects from being made public by mistake.",
"te": "Buckets, objects పొరపాటున public అవ్వకుండా ఆపే S3 setting."
},
{
"key": "vpc",
"aliases": [],
"term": "VPC",
"def": "A private network that you define in the cloud, where you place your resources.",
"te": "Cloud లో మీరు ఏర్పరచుకునే private network. అందులో resources ఉంచుతారు.",
"cloud": {
"aws": "Amazon Virtual Private Cloud (Amazon VPC)",
"azure": "Azure Virtual Network",
"gcp": "VPC network"
}
},
{
"key": "subnets",
"aliases": [
"public subnet",
"private subnet"
],
"term": "Subnet",
"def": "A smaller section of a VPC; public ones reach the internet, private ones do not.",
"te": "VPC లోని చిన్న భాగం. Public subnet internet కి చేరుతుంది, private చేరదు."
},
{
"key": "internet gateway",
"aliases": [],
"term": "Internet gateway",
"def": "An AWS VPC part that lets resources in public subnets talk to the internet.",
"te": "Public subnets లోని resources internet తో మాట్లాడేలా చేసే AWS VPC భాగం."
},
{
"key": "pay-as-you-go",
"aliases": [],
"term": "Pay-as-you-go",
"def": "You pay only for what you use, so stop or delete resources you no longer need.",
"te": "వాడినంతకే డబ్బు కడతారు. అవసరం లేని resources ని stop లేదా delete చేయాలి."
},
{
"key": "budget",
"aliases": [
"aws budgets"
],
"term": "Budget",
"def": "A spending limit you set so the cloud alerts you before costs grow too high.",
"te": "ఖర్చు ఎక్కువ అయ్యే ముందే cloud alert ఇచ్చేలా మీరు పెట్టే ఖర్చు limit.",
"cloud": {
"aws": "AWS Budgets",
"azure": "Microsoft Cost Management budgets",
"gcp": "Cloud Billing budgets"
}
},
{
"key": "project",
"aliases": [
"project id",
"project number"
],
"only": [
"gcp"
],
"term": "Project",
"def": "In Google Cloud, a container for your resources and billing; it has a name, an ID and a number.",
"te": "Google Cloud లో resources, billing ఉండే container. దానికి పేరు, ID, number ఉంటాయి."
},
{
"key": "bigquery",
"aliases": [
"datasets"
],
"term": "BigQuery",
"def": "Google Cloud's serverless data warehouse; tables are grouped into datasets.",
"te": "Google Cloud serverless data warehouse. Tables ని datasets గా group చేస్తారు."
},
{
"key": "power bi",
"aliases": [],
"term": "Power BI",
"def": "A Microsoft tool that turns data into interactive reports and dashboards.",
"te": "Data ని interactive reports, dashboards గా మార్చే Microsoft tool."
},
{
"key": "power bi desktop",
"aliases": [],
"term": "Power BI Desktop",
"def": "The free Windows app where you build reports and data models.",
"te": "Reports, data models తయారుచేసే ఉచిత Windows app."
},
{
"key": "power bi service",
"aliases": [
"workspace"
],
"term": "Power BI service",
"def": "The online site where you publish reports to share them; a workspace holds them.",
"te": "Reports ని share చేయడానికి publish చేసే online site. Workspace లో అవి ఉంటాయి."
},
{
"key": "scheduled refresh",
"aliases": [
"refresh",
"refreshed"
],
"only": [
"pbi",
"az"
],
"term": "Scheduled refresh",
"def": "Power BI automatically reloads data from the source at set times.",
"te": "నిర్ణీత సమయాల్లో Power BI automatic గా source నుంచి data ని మళ్ళీ తెస్తుంది."
},
{
"key": "power query",
"aliases": [
"power query editor",
"applied steps",
"change type"
],
"only": [
"pbi",
"az"
],
"term": "Power Query",
"def": "The tool to clean and shape data; each action is saved as an applied step.",
"te": "Data ని శుభ్రం చేసి మార్చే tool. ప్రతి action ఒక applied step గా save అవుతుంది."
},
{
"key": "semantic model",
"aliases": [],
"term": "Semantic model",
"def": "The data, relationships and calculations that Power BI reports are built on.",
"te": "Power BI reports ఆధారపడే data, relationships, calculations."
},
{
"key": "slicer",
"aliases": [],
"term": "Slicer",
"def": "A visual on a report that lets viewers click to filter the other visuals.",
"te": "Report లో viewers click చేసి మిగతా visuals ని filter చేసే visual."
},
{
"key": "visual",
"aliases": [
"matrix",
"card",
"wells"
],
"only": [
"pbi",
"az"
],
"term": "Visual",
"def": "A chart or table on a report page; you fill its wells with fields.",
"te": "Report page లోని chart లేదా table. దాని wells లో fields ని వేస్తారు."
},
{
"key": "cross-filtering",
"aliases": [],
"term": "Cross-filtering",
"def": "Clicking in one visual filters the other visuals on the page.",
"te": "ఒక visual లో click చేస్తే page లోని మిగతా visuals filter అవుతాయి."
},
{
"key": "import",
"aliases": [],
"only": [
"pbi"
],
"term": "Import mode",
"def": "Power BI copies the data into the model, so reports are fast but need refreshing.",
"te": "Power BI data ని model లోకి copy చేస్తుంది. Reports వేగం, కానీ refresh చేయాలి."
},
{
"key": "directquery",
"aliases": [],
"term": "DirectQuery",
"def": "Power BI leaves data at the source and queries it live on each interaction.",
"te": "Power BI data ని source లోనే ఉంచి, ప్రతిసారి live గా query చేస్తుంది."
},
{
"key": "gateway",
"aliases": [
"on-premises data gateway"
],
"term": "Gateway",
"def": "Software that lets the Power BI service reach data stored on your own network.",
"te": "మీ సొంత network లోని data ని Power BI service చేరేలా చేసే software."
},
{
"key": "one-to-many",
"aliases": [],
"term": "One-to-many relationship",
"def": "One row in a table matches many rows in another, like one customer with many orders.",
"te": "ఒక table లో ఒక row, ఇంకో table లో చాలా rows కి సరిపోతుంది, ఉదా ఒక customer కి చాలా orders."
},
{
"key": "dax",
"aliases": [],
"term": "DAX",
"def": "Data Analysis Expressions: the formula language used in Power BI for calculations.",
"te": "Power BI లో calculations కోసం వాడే formula language (Data Analysis Expressions)."
},
{
"key": "calculated column",
"aliases": [],
"term": "Calculated column",
"def": "A new column computed row by row and stored in the table.",
"te": "Row by row లెక్కించి table లో save అయ్యే కొత్త column."
},
{
"key": "measure",
"aliases": [],
"only": [
"pbi"
],
"term": "Measure",
"def": "A DAX calculation done when needed, which reacts to filters in the report.",
"te": "అవసరమైనప్పుడు లెక్కించే DAX calculation. Report filters కి తగ్గట్టు మారుతుంది."
},
{
"key": "filter context",
"aliases": [
"row context"
],
"term": "Filter context",
"def": "The filters acting on a calculation; row context means the single row being worked on.",
"te": "Calculation పై పనిచేసే filters. Row context అంటే ప్రస్తుతం చూస్తున్న ఒక్క row."
},
{
"key": "date table",
"aliases": [
"mark as date table"
],
"term": "Date table",
"def": "A table with one row per day, marked as the date table so time calculations work.",
"te": "రోజుకు ఒక row ఉండే table. Time calculations పనిచేయడానికి దాన్ని date table గా mark చేస్తారు."
},
{
"key": "row-level security (rls)",
"aliases": [
"view as",
"members",
"no role",
"role"
],
"only": [
"pbi"
],
"term": "Row-level security (RLS)",
"def": "Limits which rows each person sees, using roles and members; View as tests a role.",
"te": "ప్రతి వ్యక్తికి ఏ rows కనపడాలో roles, members తో పరిమితం చేస్తుంది. View as తో test చేయొచ్చు."
},
{
"key": "generator",
"aliases": [],
"only": [
"py"
],
"term": "Generator",
"def": "A function that hands out its values one by one with yield, so a long list does not have to fit in memory."
},
{
"key": "decorator",
"aliases": [],
"only": [
"py"
],
"term": "Decorator",
"def": "A function that adds something to another function, like a timer or a login check, without changing its code."
},
{
"key": "context manager",
"aliases": [],
"only": [
"py"
],
"term": "Context manager",
"def": "An object that you use with the word with. It tidies up at the end, for example closes a file, even after an error."
},
{
"key": "coroutine",
"aliases": [],
"only": [
"py"
],
"term": "Coroutine",
"def": "The work that an async function makes. It can pause at await, so other work goes on while it waits for a reply."
},
{
"key": "cte",
"aliases": [],
"term": "CTE",
"def": "Common table expression: a named step inside a query, written with WITH. It makes a long query easier to read."
},
{
"key": "window function",
"aliases": [],
"term": "Window function",
"def": "A calculation over related rows, like a rank or a running total, that still keeps every row in the result."
},
{
"key": "index",
"aliases": [],
"only": [
"sql"
],
"term": "Index",
"def": "A sorted helper list for one or more columns, so the database finds rows without reading the whole table."
},
{
"key": "transaction",
"aliases": [],
"only": [
"sql"
],
"term": "Transaction",
"def": "Several changes that belong together, like a money transfer: either all of them are saved, or none."
},
{
"key": "foreign key",
"aliases": [],
"term": "Foreign key",
"def": "A column that points to a row in another table, like the customer number in an order."
},
{
"key": "surrogate key",
"aliases": [],
"term": "Surrogate key",
"def": "An extra id number made by the warehouse, so that it does not depend on the ids of the source system."
},
{
"key": "watermark",
"aliases": [],
"only": [
"de"
],
"term": "Watermark",
"def": "A saved mark of how far the last load came, for example a time. The next load continues from there."
},
{
"key": "cdc",
"aliases": [],
"term": "CDC",
"def": "Change data capture: copying only the inserts, updates and deletes of a database, often read from its log."
},
{
"key": "topic",
"aliases": [],
"only": [
"de",
"aws",
"gcp"
],
"term": "Topic",
"def": "A named channel for messages: some programs send to it, and other programs receive from it."
},
{
"key": "consumer group",
"aliases": [],
"only": [
"de"
],
"term": "Consumer group",
"def": "Programs that share the work of reading a Kafka topic. Each partition is read by only one of them."
},
{
"key": "offset",
"aliases": [],
"only": [
"de"
],
"term": "Offset",
"def": "The number of an event inside its Kafka partition. A reader saves it to know where to continue."
},
{
"key": "lineage",
"aliases": [],
"term": "Lineage",
"def": "The path of data from its source to the reports. It shows what may break when a table changes."
},
{
"key": "partition pruning",
"aliases": [
"pruning"
],
"term": "Partition pruning",
"def": "Skipping the parts of a table that cannot contain the wanted rows, so that a query reads less."
},
{
"key": "staged",
"aliases": [
"not staged"
],
"only": [
"git"
],
"term": "Staged",
"def": "Marked with git add, so the change goes into the next commit. A change that is not staged stays out."
},
{
"key": "tag",
"aliases": [],
"only": [
"git"
],
"term": "Tag (Git)",
"def": "A fixed name for one commit, usually a version like v1.0. Unlike a branch, it does not move."
},
{
"key": "symbolic link",
"aliases": [],
"term": "Symbolic link",
"def": "A small file that points to another file or folder, like a shortcut. It is broken when the target is gone."
},
{
"key": "hard link",
"aliases": [],
"term": "Hard link",
"def": "A second name for the same file. The data is deleted only when the last name is gone."
},
{
"key": "lvm",
"aliases": [
"physical volume",
"volume group",
"logical volumes"
],
"term": "LVM",
"def": "Logical Volume Manager: joins disks into one pool (volume group) and cuts flexible volumes from it that can grow."
},
{
"key": "podman",
"aliases": [
"rootless"
],
"term": "Podman",
"def": "A tool for containers with nearly the same commands as Docker. It needs no background service and no root rights."
},
{
"key": "control plane",
"aliases": [],
"term": "Control plane",
"def": "The part of a Kubernetes cluster that makes the decisions. Your apps run on the nodes."
},
{
"key": "probes",
"aliases": [
"liveness",
"readiness",
"startup"
],
"only": [
"k8s"
],
"term": "Probes",
"def": "Health checks: liveness can restart a container, readiness can stop its traffic, startup gives a slow app time."
},
{
"key": "service",
"aliases": [],
"only": [
"k8s"
],
"term": "Service (Kubernetes)",
"def": "A fixed name and address for a group of pods, because pods come and go and their addresses change."
},
{
"key": "ingress",
"aliases": [
"ingress controller"
],
"only": [
"k8s"
],
"term": "Ingress",
"def": "Rules that send web traffic from outside to the right Service. A controller in the cluster carries them out."
},
{
"key": "gateway api",
"aliases": [],
"only": [
"k8s"
],
"term": "Gateway API",
"def": "The newer way to bring traffic into a Kubernetes cluster. Kubernetes recommends it instead of Ingress."
},
{
"key": "rbac",
"aliases": [],
"only": [
"k8s"
],
"term": "RBAC",
"def": "Role-based access control: rules that say which people and apps may do what in the cluster."
},
{
"key": "kubernetes role",
"aliases": [
"role",
"rolebinding"
],
"only": [
"k8s"
],
"term": "Role (Kubernetes)",
"def": "A Role lists the allowed actions in one namespace; a RoleBinding gives it to a person or an app."
},
{
"key": "persistentvolumeclaim",
"aliases": [
"persistentvolume",
"storageclass"
],
"only": [
"k8s"
],
"term": "PV, PVC and StorageClass",
"def": "A PV is a piece of real storage, a PVC is the request of an app for it, and a StorageClass says how new storage is made."
},
{
"key": "chart",
"aliases": [
"release"
],
"only": [
"k8s"
],
"term": "Helm chart",
"def": "A package with everything that is needed to install an app in Kubernetes. Each installed copy is called a release."
},
{
"key": "canary",
"aliases": [],
"only": [
"ops"
],
"term": "Canary release",
"def": "Giving a new version to a small share of the users first, and to everybody only if it works well."
},
{
"key": "blue-green",
"aliases": [],
"only": [
"ops"
],
"term": "Blue-green deployment",
"def": "Two equal environments: test the new version on one, then switch all users to it. Going back is another switch."
},
{
"key": "feature flag",
"aliases": [],
"term": "Feature flag",
"def": "A switch that turns a feature on or off for the users, without a new release."
},
{
"key": "infrastructure as code",
"aliases": [
"terraform"
],
"term": "Infrastructure as code",
"def": "Describing servers and networks in files, so a tool builds them the same way every time. Terraform is one such tool."
},
{
"key": "metrics",
"aliases": [
"logs",
"traces"
],
"only": [
"ops",
"az",
"aws"
],
"term": "Metrics, logs, traces",
"def": "Metrics are numbers over time, logs are messages about events, and traces follow one request through the system."
},
{
"key": "golden signals",
"aliases": [],
"term": "Golden signals",
"def": "Four numbers that tell how a service works for its users: latency, traffic, errors and saturation."
},
{
"key": "mfa",
"aliases": [],
"term": "MFA",
"def": "Multi-factor authentication: besides the password you need a second proof, like a code from your phone."
},
{
"key": "aws role",
"aliases": [
"role"
],
"only": [
"aws"
],
"term": "Role (AWS)",
"def": "An identity with permissions that a person, an app or a service takes for a short time. It has no password of its own."
},
{
"key": "google cloud role",
"aliases": [
"role"
],
"only": [
"gcp"
],
"term": "Role (Google Cloud)",
"def": "A named set of permissions. You give it to a person, a group or a service account, for example in one project."
},
{
"key": "ansible role",
"aliases": [
"role"
],
"only": [
"ans"
],
"term": "Role (Ansible)",
"def": "A folder with the tasks, files and settings for one job, which you can use again in many playbooks."
},
{
"key": "ansible vault",
"aliases": [],
"term": "Ansible Vault",
"def": "The part of Ansible that encrypts passwords in files, so that you can keep these files in Git."
},
{
"key": "merge and append",
"aliases": [
"merge",
"append"
],
"only": [
"pbi"
],
"term": "Merge and Append",
"def": "In Power Query, Merge adds columns from another query, like a SQL join. Append adds its rows below."
},
{
"key": "database snapshot",
"aliases": [
"snapshots"
],
"only": [
"aws"
],
"term": "Snapshot (database)",
"def": "A copy of a whole database at one moment. Later you can create a new database from it."
},
{
"key": "blob container",
"aliases": [
"containers"
],
"only": [
"az"
],
"term": "Container (Blob Storage)",
"def": "A top-level folder in a storage account that holds your files, called blobs. It is not a Docker container."
},
{
"key": "bicep module",
"aliases": [
"module"
],
"only": [
"az"
],
"term": "Module (Bicep)",
"def": "A Bicep file that other Bicep files can use, so you describe a resource once and use it again."
},
{
"key": "lambda handler",
"aliases": [
"handler"
],
"only": [
"aws"
],
"term": "Handler (Lambda)",
"def": "The function in your code that AWS Lambda starts for every event."
},
{
"key": "cloudformation template",
"aliases": [
"template"
],
"only": [
"aws"
],
"term": "Template (CloudFormation)",
"def": "A YAML or JSON file that describes the AWS resources you want. CloudFormation builds them from it."
},
{
"key": "boot image",
"aliases": [
"image"
],
"only": [
"gcp"
],
"term": "Image (Compute Engine)",
"def": "A ready disk with an operating system. The boot disk of a new VM is a copy of it."
},
{
"key": "pub/sub subscription",
"aliases": [
"subscription"
],
"only": [
"gcp"
],
"term": "Subscription (Pub/Sub)",
"def": "Connects a topic with an app that reads it. Every subscription gets its own copy of each message."
},
{
"key": "red hat subscription",
"aliases": [
"subscription"
],
"only": [
"rh"
],
"term": "Subscription (Red Hat)",
"def": "An agreement with Red Hat that lets a system get updates and security fixes; paid ones also include support."
},
{
"key": "firewalld zone",
"aliases": [
"zones"
],
"only": [
"rh"
],
"term": "Zone (firewalld)",
"def": "A group of firewall rules for one level of trust, like public or home. Each network connection belongs to one zone."
},
{
"key": "openshift project",
"aliases": [
"project"
],
"only": [
"rh"
],
"term": "Project (OpenShift)",
"def": "A Kubernetes namespace with extra features: a separate place for the apps of one team."
},
{
"key": "build stage",
"aliases": [
"stage"
],
"only": [
"dk"
],
"term": "Stage (Dockerfile)",
"def": "One part of a Dockerfile that starts with FROM. Normally only the last stage becomes the image."
},
{
"key": "pipeline secret",
"aliases": [
"secret"
],
"only": [
"ops"
],
"term": "Secret (pipeline)",
"def": "A password or key that is stored encrypted outside the code. The workflow uses it only by its name."
},
{
"key": "event key",
"aliases": [
"key"
],
"only": [
"de"
],
"term": "Key (Kafka)",
"def": "A value that is sent with an event, like an order id. Events with the same key go to the same partition."
},
{
"key": "join key",
"aliases": [
"key"
],
"only": [
"sql"
],
"term": "Key",
"def": "A column that identifies a row, so that two tables can be joined on it."
}
];
