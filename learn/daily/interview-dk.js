/* Kramavriddhi Learn Interview Prep: dk (24 questions). English only. Reviewed on 2027-01-02. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["dk"] = [
{
"id": "dk.ip.01",
"level": "b",
"kind": "concept",
"q": "What is the difference between a container and a virtual machine?",
"answer": "A virtual machine has its own complete operating system and runs on virtual hardware, so it is large and needs some time to start. A container shares the kernel of its host and brings only the app with its libraries. It is small and starts in seconds, and many containers fit on one server. A virtual machine is isolated more strongly. Often both are used together: a cloud server is a virtual machine, and it runs several containers, for example a web app and a cache.",
"points": [
"VM: own operating system, larger",
"Container: shares the kernel of the host",
"Containers start in seconds",
"VMs are isolated more strongly",
"Often both are used together"
],
"follow": "Can a Linux container run on a Windows laptop?",
"mistake": "Calling a container a small virtual machine."
},
{
"id": "dk.ip.02",
"level": "b",
"kind": "concept",
"q": "What is the difference between an image and a container?",
"answer": "An image is a read-only package with the app, its libraries and its settings. A container is a running copy of an image, with a thin layer on top where it can write. From one image I can start many containers, and they do not disturb each other. If I remove a container, the image stays. It is like a recipe and the meals that I cook from it. For example, I build the image once and start three containers from it.",
"points": [
"Image: read-only package",
"Container: a running copy of it",
"Each container has its own writable layer",
"One image, many containers"
],
"follow": "Where do you store images so that others can use them?",
"mistake": "Changing files inside a container and expecting the image to change."
},
{
"id": "dk.ip.03",
"level": "b",
"kind": "concept",
"q": "What is a Dockerfile? Name the instructions that you use most.",
"answer": "A Dockerfile is a text file with the steps to build an image. FROM chooses the base image, such as python. WORKDIR sets the folder, and COPY brings my files in. RUN executes a command while the image is built, for example to install packages. CMD says what starts when the container runs. I build the image with docker build and give it a name and a tag. Because it is a text file, I keep it in Git together with the code.",
"points": [
"Text file with the build steps",
"FROM, WORKDIR, COPY, RUN, CMD",
"RUN at build time, CMD at the start",
"Keep it in Git with the code"
],
"follow": "What is the difference between COPY and ADD?",
"mistake": "Mixing up RUN and CMD."
},
{
"id": "dk.ip.04",
"level": "b",
"kind": "concept",
"q": "What are image layers, and how does the build cache use them?",
"answer": "Instructions that change files, like RUN and COPY, each add a layer to the image, and Docker keeps these layers. When I build again, it uses a saved layer as long as the instruction and its files did not change. From the first change on, all later steps run again. So I put things that change rarely at the top, for example the package list and the installation, and my own code at the end. Then a build after a small code change needs only seconds.",
"points": [
"RUN and COPY each add a layer",
"Unchanged steps come from the cache",
"After the first change, later steps run again",
"Packages first, own code last"
],
"follow": "How do you build without the cache?",
"mistake": "Copying the whole project before the packages are installed."
},
{
"id": "dk.ip.05",
"level": "b",
"kind": "concept",
"q": "What does -p 8080:80 do, and why is EXPOSE not enough?",
"answer": "It publishes a port. Requests to port 8080 of my computer go to port 80 inside the container. The host port comes first, the container port second. EXPOSE in a Dockerfile only documents which port the app uses; it does not open the port to the outside. Two containers cannot publish the same host port at the same time, but both can use port 80 inside. If only my own computer should reach the app, I publish it on 127.0.0.1.",
"points": [
"Host port first, container port second",
"EXPOSE is only information",
"A host port can be used only once",
"127.0.0.1 keeps it on your computer"
],
"follow": "What does docker run do with a capital -P?",
"mistake": "Reading 8080:80 the wrong way round."
},
{
"id": "dk.ip.06",
"level": "b",
"kind": "concept",
"q": "What happens to the data in a container when you remove it, and how do you keep it?",
"answer": "Files that the app writes go into the writable layer of the container, and this layer is deleted together with the container. Only stopping and starting it does not delete anything. To keep data, I use a volume, which Docker stores outside of the container. For a database, I mount a named volume at its data folder. Then I can remove the container and start a new one with the same volume, and the data is still there. A volume is not a backup, so I still make backups.",
"points": [
"Writable layer and container go together",
"Stop and start keep the data",
"A named volume is outside the container",
"A volume is not a backup"
],
"follow": "How do you list your volumes?",
"mistake": "Running a database without a volume and then removing the container."
},
{
"id": "dk.ip.07",
"level": "b",
"kind": "scenario",
"q": "You start a container, and it stops at once. How do you find out why?",
"answer": "A container runs only as long as its main process. So I list all containers with docker ps -a and look at the status and the exit code. Then I read docker logs, where I often find the error, for example a missing setting or file. Exit code 0 means that the program simply finished its work, so maybe the start command is wrong. If the logs do not help, I start the image with a shell instead of its normal command and look around inside.",
"points": [
"Runs only while its main process runs",
"docker ps -a shows the exit code",
"docker logs shows the error",
"Start a shell in the image to look around"
],
"follow": "Why does docker ps without -a not show this container?",
"mistake": "Starting it again and again without reading the logs."
},
{
"id": "dk.ip.08",
"level": "b",
"kind": "scenario",
"q": "The container is running, but the browser cannot open the app. What do you check?",
"answer": "First I look at docker ps: is a port published, and is it the one I use in the browser? If I forgot the -p option, I create the container again with it. Then I check that the second number is the port the app really listens on. I also check the address. An app that listens only on 127.0.0.1 inside the container cannot be reached from outside, so it must listen on 0.0.0.0. The logs often show both, the address and the port. At the end I check the firewall.",
"points": [
"docker ps: is the port published?",
"Container port = port of the app",
"The app must listen on 0.0.0.0",
"Then the logs and the firewall"
],
"follow": "How can you test the app from inside the container?",
"mistake": "Building the image again without checking the port."
},
{
"id": "dk.ip.09",
"level": "b",
"kind": "code",
"q": "Explain each part of this command.",
"code": "docker run -d --name web \\\n  -p 8080:80 \\\n  -v web-data:/data \\\n  my-site:1.2",
"lang": "shell",
"answer": "It creates and starts a container from the image my-site with the tag 1.2. The option -d runs it in the background. With the name web I can use it in later commands, such as docker logs web. Port 8080 of my computer leads to port 80 in the container. The volume web-data is mounted at the folder /data, so the files there stay when the container is removed. If the image is not on my computer, Docker first tries to pull it from a registry.",
"points": [
"-d: in the background",
"--name: a name for later commands",
"-p: host port to container port",
"-v: a named volume keeps the files"
],
"follow": "How do you change this container to version 1.3?",
"mistake": "Writing options after the image name, where the app gets them."
},
{
"id": "dk.ip.10",
"level": "b",
"kind": "code",
"q": "Why does this Dockerfile copy the files in two steps?",
"code": "FROM node:24-slim\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nCMD [\"node\", \"server.js\"]",
"lang": "docker",
"answer": "Because of the build cache. The first COPY brings only the package files, and npm ci installs the packages. As long as the package files do not change, Docker takes this step from the cache. My own code comes in with the second COPY, after the installation. So when I change one line of code, the packages are not installed again, and the build is ready in seconds. With a single COPY at the top, every small change would start the whole installation again.",
"points": [
"Package list first, then install",
"The install step comes from the cache",
"Own code is copied last",
"A small change means a fast build"
],
"follow": "What belongs in the .dockerignore file here?",
"mistake": "Thinking the first COPY is useless and can be deleted."
},
{
"id": "dk.ip.11",
"level": "i",
"kind": "concept",
"q": "What is the difference between CMD and ENTRYPOINT?",
"answer": "ENTRYPOINT sets the program that runs when the container starts. CMD gives the default command, or the default arguments for the entrypoint. What I write after the image name in docker run replaces CMD, but it is added to ENTRYPOINT. For example, if the entrypoint is ping and CMD is localhost, then docker run my-ping example.com pings example.com. I write both as a list in square brackets, so that the program runs directly, without a shell, and receives the stop signal.",
"points": [
"ENTRYPOINT: the program that runs",
"CMD: default command or arguments",
"Arguments of docker run replace CMD",
"List form: the program gets the stop signal"
],
"follow": "How do you replace the ENTRYPOINT for one run?",
"mistake": "Writing several CMD lines and expecting all of them to run."
},
{
"id": "dk.ip.12",
"level": "i",
"kind": "concept",
"q": "When do you use a named volume, and when a bind mount?",
"answer": "A named volume is storage that Docker creates and manages. I use it for data that must stay, such as the files of a database, and it works the same way on every system. A bind mount connects a folder of my computer with a folder in the container. I use it in development: I edit the code on my laptop, and the container sees the change at once. But it depends on the folders of my computer, and the container can change my files, so I make it read-only when possible.",
"points": [
"Volume: managed by Docker, for data",
"Bind mount: a folder of your computer",
"Bind mounts are good in development",
"Read-only if the app need not write"
],
"follow": "What is a tmpfs mount for?",
"mistake": "Using a bind mount to a personal folder in production."
},
{
"id": "dk.ip.13",
"level": "i",
"kind": "concept",
"q": "How do two containers on the same server talk to each other?",
"answer": "I put both into the same network that I create myself, with docker network create. In such a network each container can reach the other one by its name, because Docker has a built-in DNS. So the app connects to the host db on port 5432. I do not have to publish the database port for this; publishing is only for access from outside. In the default bridge network, names do not work. Docker Compose creates a network for the project automatically.",
"points": [
"Put both into the same own network",
"They reach each other by name",
"No published port is needed",
"Compose makes the network for you"
],
"follow": "Why should you not use the IP address of a container?",
"mistake": "Publishing the database port to everybody only for this."
},
{
"id": "dk.ip.14",
"level": "i",
"kind": "scenario",
"q": "In a Compose project, the web app cannot connect to the database at localhost:5432. Why?",
"answer": "Inside a container, localhost means this container itself. So the web app looks for a database in its own container and finds nothing. In Compose, each service can be reached by its service name, so I change the address to db, with port 5432. If it still fails at the start, the database may not be ready yet. Then I add a health check to the database, and the web service waits for it with depends_on and the condition service_healthy.",
"points": [
"localhost = the container itself",
"Use the service name, like db",
"Use the container port, not the host port",
"Health check plus depends_on at the start"
],
"follow": "What does depends_on do without a condition?",
"mistake": "Writing the IP address of the database container into the settings."
},
{
"id": "dk.ip.15",
"level": "i",
"kind": "scenario",
"q": "The disk of a Docker server is full. What do you do?",
"answer": "With docker system df I see how much space images, containers, volumes and the build cache need. Often old images and the build cache are the largest part. I remove them with docker image prune and docker builder prune. Without the option -a, docker image prune deletes only dangling images, which have no tag. I am careful with volumes, because they can contain a database, so I never delete one without a check and a backup. The log files of the containers can also grow without a limit, so I set a maximum size.",
"points": [
"docker system df shows what is large",
"Prune old images and the build cache",
"With -a, all unused images are deleted",
"Be careful with volumes: real data",
"Limit the size of the logs"
],
"follow": "What does docker system prune delete, and what does it keep?",
"mistake": "Pruning volumes on a production server without a check."
},
{
"id": "dk.ip.16",
"level": "i",
"kind": "scenario",
"q": "Each small code change makes your image build for ten minutes. How do you speed it up?",
"answer": "I look at the build output: steps without the word CACHED run again. Usually the code is copied before the packages are installed, so every change installs everything again. I change the order: package list, installation, then the code. I add a .dockerignore, so that folders such as .git and node_modules are not sent to the build. On a CI server the cache is often empty, so I save it between the runs, for example in a registry. Then I measure again.",
"points": [
"Find the steps that are not CACHED",
"Install packages before copying the code",
".dockerignore for .git and node_modules",
"Keep a cache for the CI server"
],
"follow": "What is a cache mount in a RUN instruction?",
"mistake": "Asking for a faster computer before looking at the order of the steps."
},
{
"id": "dk.ip.17",
"level": "i",
"kind": "code",
"q": "What does docker compose up start here, and what is still missing for the database?",
"code": "services:\n  web:\n    build: .\n    ports: [\"8080:3000\"]\n  db:\n    image: mysql:8.4",
"lang": "compose",
"answer": "It starts two services. For web, it builds an image from the Dockerfile in this folder and publishes port 3000 of the container on port 8080. For db, it pulls the MySQL image and runs it. Compose also creates a network, so web reaches the database under the name db. Two things are missing. The MySQL image stops at the first start if no root password is set. And without a named volume, a new database container starts empty after docker compose down.",
"points": [
"web is built from the Dockerfile",
"db uses a ready image",
"One network: web reaches db by name",
"Missing: a password and a named volume"
],
"follow": "Where would you put the database password?",
"mistake": "Thinking this file creates two virtual machines."
},
{
"id": "dk.ip.18",
"level": "i",
"kind": "code",
"q": "What do these three commands do, and why not simply use the tag latest?",
"code": "docker build -t shop:1.4 .\ndocker tag shop:1.4 \\\n  registry.example.com/shop:1.4\ndocker push \\\n  registry.example.com/shop:1.4",
"lang": "shell",
"answer": "The first one builds an image from the Dockerfile in this folder and calls it shop with the tag 1.4. The second one gives the same image another name that contains the address of the registry; nothing is copied. The third one uploads the image to this registry, so that a server can pull it. Before that I need docker login. I prefer a clear version, because latest is only a default name and can point to another image tomorrow. With 1.4 I know what runs, and I can go back to 1.3.",
"points": [
"build, tag, push",
"The name contains the registry address",
"docker tag copies nothing",
"A clear version instead of latest"
],
"follow": "What is an image digest?",
"mistake": "Thinking latest always means the newest image."
},
{
"id": "dk.ip.19",
"level": "a",
"kind": "concept",
"q": "What is a multi-stage build, and what do you gain from it?",
"answer": "It is a Dockerfile with more than one FROM. In the first stage I have all the tools to compile the app. The last stage starts from a small base image and takes only the finished result from the first stage, with COPY --from. So compilers, source code and test tools are not in the final image. The image is smaller, a new server downloads it faster, and it has fewer packages that can have security holes. And I still need only one Dockerfile.",
"points": [
"Several FROM lines in one Dockerfile",
"Build in one stage, run in another",
"COPY --from takes only the result",
"Smaller and safer final image"
],
"follow": "How do you build only one stage, for example for tests?",
"mistake": "Deleting the build tools in a later RUN and expecting a smaller image."
},
{
"id": "dk.ip.20",
"level": "a",
"kind": "concept",
"q": "How do you make a container image and its container more secure?",
"answer": "I start from a small base image that I trust, and I update it regularly. The app runs as a normal user, set with USER, not as root. No password goes into the image, not even in an early layer, because anybody who has the image can read its layers. For the build I use build secrets, and at run time the secret comes from outside. The pipeline scans the image for known security holes. And the container gets only the rights that the app needs, for example a read-only file system.",
"points": [
"Small, trusted, updated base image",
"USER: do not run as root",
"No secrets in any layer",
"Scan the image in the pipeline",
"Only the rights that the app needs"
],
"follow": "Why is a password still readable after a later RUN rm?",
"mistake": "Copying a .env file with passwords into the image."
},
{
"id": "dk.ip.21",
"level": "a",
"kind": "concept",
"q": "Which Linux features make containers possible?",
"answer": "Mainly two. Namespaces limit what a process can see: it has its own process list, network, mounted folders and host name, so the app thinks it is alone on the machine. Control groups, or cgroups, limit what a process can use, like memory and CPU. In addition, a layered file system lets many containers share the files of one image. So a container is in the end a normal Linux process with borders. That is why Docker Desktop on Windows and Mac runs Linux containers inside a small virtual machine.",
"points": [
"Namespaces: what a process can see",
"cgroups: what a process can use",
"Layers let containers share image files",
"A container is a process, not a machine"
],
"follow": "Why is the shared kernel a question of security?",
"mistake": "Saying Docker emulates hardware like a virtual machine."
},
{
"id": "dk.ip.22",
"level": "a",
"kind": "scenario",
"q": "Your image is 1.8 GB, and deployments are slow. How do you make it smaller?",
"answer": "With docker history I see which layer is large. Often it is the base image, so I change to a slim variant. I use a multi-stage build, so that compilers and caches stay behind. I clean up in the same RUN that installs the packages, because a file that is deleted in a later layer still counts. A .dockerignore keeps .git and test data out. After every step I compare the size and run the tests, because a very small base like Alpine may not have the libraries that my app needs.",
"points": [
"docker history shows the large layers",
"Use a slim base image",
"Multi-stage build",
"Clean up in the same RUN",
".dockerignore, and test after each step"
],
"follow": "Why can Alpine cause problems for some Python packages?",
"mistake": "Deleting files in a new RUN line and wondering why the size stays."
},
{
"id": "dk.ip.23",
"level": "a",
"kind": "scenario",
"q": "A container stops with exit code 137 every few hours. What does that tell you?",
"answer": "The number 137 is 128 plus 9, so the process was ended by signal 9, which is KILL. Very often the reason is memory: the container reached its limit, and the kernel stopped it. I check with docker inspect whether OOMKilled is true, and I watch the memory with docker stats. If it grows all the time, the app probably has a memory leak, which must be fixed. If the app simply needs more, I raise the limit. The same code also appears when docker stop has to kill an app that does not react.",
"points": [
"137 = 128 + 9, the signal KILL",
"Often the memory limit was reached",
"docker inspect: look at OOMKilled",
"A leak, or is the limit too low?",
"docker stop can also end in KILL"
],
"follow": "How do you set a memory limit for a container?",
"mistake": "Removing the memory limit and hoping for the best."
},
{
"id": "dk.ip.24",
"level": "a",
"kind": "code",
"q": "What is inside the final image of this Dockerfile?",
"code": "FROM node:24 AS build\nWORKDIR /src\nCOPY . .\nRUN npm ci && npm run build\nFROM nginx:alpine\nCOPY --from=build /src/dist \\\n  /usr/share/nginx/html",
"lang": "docker",
"answer": "Only the Nginx web server and the finished website from the dist folder. The first stage uses Node to install the packages and to build the site. The second FROM starts a new stage from nginx, and COPY with --from=build takes only the built files. Node, the source code and the node_modules folder stay in the build stage. So the final image is small, and there is less to update. The command that starts Nginx comes from the nginx image itself.",
"points": [
"The last FROM starts the final image",
"Only the dist folder is copied over",
"Node and the source code stay behind",
"The start command comes from nginx"
],
"follow": "How could this build use the cache better?",
"mistake": "Thinking both base images end up in the final image."
}
];
