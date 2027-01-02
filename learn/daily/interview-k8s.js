/* Kramavriddhi Learn Interview Prep: k8s (24 questions). English only. Reviewed on 2027-01-02. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["k8s"] = [
{
"id": "k8s.ip.01",
"level": "b",
"kind": "concept",
"q": "You already use Docker. Why would you need Kubernetes?",
"answer": "With Docker I build images and run containers on one machine. Kubernetes manages containers on many machines. It decides where each one runs, starts it again when it crashes, adds or removes copies, and brings in a new version step by step. It also gives the copies one stable address. For one small app on one server, Docker Compose is often enough, and Kubernetes would be too much work. But a shop with many services and changing traffic can gain a lot from Kubernetes.",
"points": [
"Docker: build and run on one machine",
"Kubernetes: containers on many machines",
"Restarts, scaling, rolling updates",
"Small apps may not need it"
],
"follow": "When would you advise against Kubernetes?",
"mistake": "Saying Kubernetes replaces container images."
},
{
"id": "k8s.ip.02",
"level": "b",
"kind": "concept",
"q": "What is a pod, and can it have more than one container?",
"answer": "A pod is the smallest unit that I can deploy in Kubernetes. In most cases it has one container. It can have more containers if they belong closely together. They share the same IP address, reach each other on localhost, and can share volumes. An example is a sidecar, a helper container that collects the logs of the main app. Pods do not live forever. When a Deployment replaces a pod, the new one has another name and another IP address.",
"points": [
"Smallest unit in Kubernetes",
"Usually one container",
"Containers in a pod share IP and volumes",
"Pods come and go"
],
"follow": "What is an init container?",
"mistake": "Putting the app and its database into the same pod."
},
{
"id": "k8s.ip.03",
"level": "b",
"kind": "concept",
"q": "What do the control plane and the nodes do in a cluster?",
"answer": "The control plane is the brain of the cluster. The API server receives all requests, for example from kubectl. Etcd stores the state of the cluster, the scheduler chooses a node for each new pod, and the controllers compare the wanted state with the real one. The nodes do the work. On each node, the kubelet starts the pods and reports back, and a container runtime such as containerd runs the containers. In a managed cloud service, the provider looks after the control plane.",
"points": [
"API server, etcd, scheduler, controllers",
"Nodes run the pods",
"The kubelet starts pods and reports back",
"Managed clouds run the control plane"
],
"follow": "What happens to running pods when the control plane is down?",
"mistake": "Thinking kubectl talks directly to the nodes."
},
{
"id": "k8s.ip.04",
"level": "b",
"kind": "concept",
"q": "How do a pod, a ReplicaSet and a Deployment belong together?",
"answer": "I normally write only a Deployment. It says which image should run and how many copies I want. The Deployment creates a ReplicaSet, and the ReplicaSet makes sure that this number of pods is running. When I change the image, the Deployment creates a new ReplicaSet and replaces the pods step by step. It keeps the old ReplicaSet, so that I can go back. A pod that I create alone is not replaced when its node fails, so I use that only for a quick test.",
"points": [
"A Deployment manages ReplicaSets",
"A ReplicaSet keeps the number of pods",
"New image = new ReplicaSet",
"A single pod is not replaced"
],
"follow": "Why does an old ReplicaSet stay there with zero pods?",
"mistake": "Creating single pods for a production app."
},
{
"id": "k8s.ip.05",
"level": "b",
"kind": "concept",
"q": "What is a namespace used for?",
"answer": "A namespace divides one cluster into separate areas. Names must be unique only inside a namespace, so two teams can both have a Service called web. I can also give rights and limit CPU and memory for each namespace. For example, I use one for development and one for testing. If I do not name one, kubectl uses the namespace default. A namespace is not a complete wall: pods can still reach pods in other namespaces, unless a network policy forbids it.",
"points": [
"Divides a cluster into areas",
"Names are unique per namespace",
"Rights and limits per namespace",
"It does not block network traffic by itself"
],
"follow": "How do you reach a Service in another namespace?",
"mistake": "Forgetting -n and looking for the pod in the wrong namespace."
},
{
"id": "k8s.ip.06",
"level": "b",
"kind": "concept",
"q": "Kubernetes works with a desired state. What does that mean?",
"answer": "I do not tell Kubernetes each step. I describe the result that I want in a YAML file, for example three copies of version 1.4, and send it with kubectl apply. This is the desired state. Controllers compare it all the time with the real state and correct the difference. If a node fails and only two copies are left, a third one is started without me. I keep the files in Git, so I can see who changed what, and I can build the same app in another cluster.",
"points": [
"Describe the result, not the steps",
"YAML plus kubectl apply",
"Controllers correct every difference",
"Keep the files in Git"
],
"follow": "What is the difference between kubectl apply and kubectl create?",
"mistake": "Changing things by hand in the cluster and forgetting the YAML file."
},
{
"id": "k8s.ip.07",
"level": "b",
"kind": "scenario",
"q": "You delete a pod, and a few seconds later a new one is there. Why, and how do you really stop the app?",
"answer": "The pod belongs to a Deployment that wants a certain number of copies. When I delete one, the ReplicaSet sees that a pod is missing and starts a new one at once. This is called self-healing. If I want to stop the app for some time, I scale the Deployment to zero. If I do not need it any more, I delete the Deployment, and its pods are deleted too. To find the owner of a pod, I look at the line Controlled By in kubectl describe pod.",
"points": [
"The ReplicaSet replaces the missing pod",
"Stop for some time: scale to 0",
"Stop for good: delete the Deployment",
"describe shows Controlled By"
],
"follow": "When is it useful to delete a single pod on purpose?",
"mistake": "Deleting the same pod again and again."
},
{
"id": "k8s.ip.08",
"level": "b",
"kind": "scenario",
"q": "After an update, the new version shows errors. How do you bring the old version back quickly?",
"answer": "I run kubectl rollout undo for the Deployment. Kubernetes goes back to the previous version, step by step, so the app stays available. With kubectl rollout status I wait until it is finished, and then I test the app. If I have to go back further, kubectl rollout history shows the older versions. After that I look for the reason in the logs of the new version. I also change the YAML file in Git back, or the next apply brings the error back.",
"points": [
"kubectl rollout undo",
"rollout status shows when it is done",
"Then look for the reason in the logs",
"Correct the YAML file in Git too"
],
"follow": "What is not undone by a rollback of the Deployment?",
"mistake": "Searching for the bug for an hour while users see errors."
},
{
"id": "k8s.ip.09",
"level": "b",
"kind": "code",
"q": "This is a part of a Deployment. Why is the label app: web there twice?",
"code": "spec:\n  replicas: 3\n  selector:\n    matchLabels: {app: web}\n  template:\n    metadata:\n      labels: {app: web}",
"lang": "k8s",
"answer": "The Deployment must know which pods belong to it. The template is the pattern for new pods, and it gives each pod the label app: web. The selector says: my pods are the ones with the label app: web. Both must match, or Kubernetes refuses the Deployment. A Service can use the same label to find the pods. The line replicas: 3 means that three such pods should run. After the Deployment is created, I cannot change its selector any more.",
"points": [
"The template gives new pods the label",
"The selector finds the pods",
"Both must match",
"A Service can use the same label"
],
"follow": "What happens if you remove the label from a running pod?",
"mistake": "Using different labels in the selector and in the template."
},
{
"id": "k8s.ip.10",
"level": "b",
"kind": "code",
"q": "What does each of these commands do?",
"code": "kubectl apply -f web.yaml\nkubectl rollout status deploy/web\nkubectl get pods -l app=web",
"lang": "shell",
"answer": "The first one sends the file to the cluster. Kubernetes creates the objects in it, or changes them if they already exist. The command returns before the pods are ready. The second one waits and shows the progress until the new pods of the Deployment web are available, so it is useful in a pipeline. The third one lists the pods with the label app=web, with their status and their restarts. If one is not Running, I go on with kubectl describe and kubectl logs.",
"points": [
"apply: create or change",
"rollout status: wait until it is done",
"get pods -l: only pods with this label",
"Then describe and logs"
],
"follow": "How can you see the changes before you apply them?",
"mistake": "Thinking the app is ready as soon as apply has finished."
},
{
"id": "k8s.ip.11",
"level": "i",
"kind": "concept",
"q": "Which types of Service do you know, and when do you use them?",
"answer": "A Service gives a group of pods one stable name and address. ClusterIP is the default. It works only inside the cluster, for example for a database or an internal API. NodePort opens the same port on every node, which is useful for tests. LoadBalancer asks the cloud provider for a load balancer with an external address. If I have several websites, I do not want many load balancers, so I use one entry point, a Gateway or an Ingress, in front of ClusterIP Services.",
"points": [
"A stable address for changing pods",
"ClusterIP: only inside, the default",
"NodePort: a port on every node",
"LoadBalancer: from the cloud provider"
],
"follow": "What is a headless Service?",
"mistake": "Writing the IP address of a pod into the settings of another app."
},
{
"id": "k8s.ip.12",
"level": "i",
"kind": "concept",
"q": "What is the difference between a ConfigMap and a Secret? Is a Secret encrypted?",
"answer": "Both keep settings outside of the image, and a pod can read them as environment variables or as files. A ConfigMap is for normal values, such as an address or a log level. A Secret is for passwords and keys. But its values are only base64 encoded, and that is not encryption: anyone who can read the Secret can decode it. So I limit the access with RBAC, switch on encryption at rest, and do not put Secrets into Git. Many teams keep the real values in an external vault.",
"points": [
"ConfigMap: normal settings",
"Secret: passwords and keys",
"base64 is not encryption",
"RBAC and encryption at rest"
],
"follow": "Does a running pod notice a changed ConfigMap?",
"mistake": "Putting a Secret file into Git because it looks encrypted."
},
{
"id": "k8s.ip.13",
"level": "i",
"kind": "concept",
"q": "What are liveness, readiness and startup probes?",
"answer": "With probes the kubelet checks a container again and again. If the liveness probe fails, the container is restarted, which helps when an app hangs. If the readiness probe fails, the pod gets no traffic from the Service, but it keeps running. That fits an app that is still loading data. The startup probe gives a slow app time: the other two wait until it has succeeded. I do not check the database in the liveness probe, because then all pods restart when only the database has a problem.",
"points": [
"Liveness fails: restart",
"Readiness fails: no traffic",
"Startup: time for slow apps",
"Liveness should not check other systems"
],
"follow": "What happens in an update if the new pods never become ready?",
"mistake": "Using the same strict check for liveness and readiness."
},
{
"id": "k8s.ip.14",
"level": "i",
"kind": "scenario",
"q": "A pod shows CrashLoopBackOff. What are your steps?",
"answer": "It means that a container starts, crashes and is started again, with longer and longer pauses. I read the logs, and with the option --previous I see the logs of the container that crashed. Then kubectl describe pod shows the exit code, the reason and the events. Typical causes are a missing setting or Secret, a wrong start command, a database that cannot be reached, or too little memory, shown as OOMKilled. I correct the cause in the YAML file or in the app and apply it again.",
"points": [
"It crashes again, with longer pauses",
"kubectl logs --previous",
"describe: exit code, reason, events",
"Settings, command, database or memory"
],
"follow": "What does ImagePullBackOff mean instead?",
"mistake": "Deleting the pod and hoping that the next one works."
},
{
"id": "k8s.ip.15",
"level": "i",
"kind": "scenario",
"q": "A pod stays in the state Pending. What can be the reason?",
"answer": "Usually the scheduler has found no node for the pod. I look at the events in kubectl describe pod. Often the pod requests more CPU or memory than any node has free. Other reasons are a node selector that fits no node, a taint without a matching toleration, or a volume claim that is not bound. I lower the requests if they are too high, add a node, or correct the rule. The logs do not help here, because no container has started yet.",
"points": [
"Usually no node fits",
"Read the events in describe",
"Not enough free CPU or memory",
"Selector, taint or volume claim",
"No logs: nothing has started yet"
],
"follow": "Does the scheduler look at the requests or at the limits?",
"mistake": "Looking for application logs of a pod that never started."
},
{
"id": "k8s.ip.16",
"level": "i",
"kind": "scenario",
"q": "All pods are running, but the Service does not answer. What do you check?",
"answer": "I check whether the Service finds its pods. With kubectl get endpointslices I see the addresses behind it. If there are none, the selector of the Service does not match the labels of the pods, or the pods are not ready. If there are addresses, I compare the targetPort with the port on which the app really listens. Then I test from inside the cluster, with a temporary pod and curl. At the end I look at the network policies, which can block the traffic.",
"points": [
"Are there endpoints behind the Service?",
"The selector must match the pod labels",
"Pods that are not ready get no traffic",
"targetPort = port of the app",
"Test from inside the cluster"
],
"follow": "How can you reach a single pod from your laptop for a test?",
"mistake": "Restarting all pods without looking at the labels."
},
{
"id": "k8s.ip.17",
"level": "i",
"kind": "code",
"q": "What do these values mean for the scheduler and for the running container?",
"code": "resources:\n  requests:\n    cpu: 250m\n    memory: 256Mi\n  limits:\n    memory: 512Mi",
"lang": "k8s",
"answer": "The requests say what the container needs: a quarter of a CPU core and 256 mebibytes of memory. The scheduler puts the pod only on a node where this much is not yet reserved by other pods. The limit is the maximum. If the container uses more than 512 mebibytes, it can be killed, and the reason is OOMKilled. There is no CPU limit here, so the container may use free CPU time of the node. With a CPU limit it would only be slowed down, not killed.",
"points": [
"requests: used to choose a node",
"250m = a quarter of a core",
"Over the memory limit: OOMKilled",
"Over a CPU limit: slowed down"
],
"follow": "What can happen if a container has no requests at all?",
"mistake": "Thinking the scheduler looks at the real usage of the nodes."
},
{
"id": "k8s.ip.18",
"level": "i",
"kind": "code",
"q": "What does this command create, and what must be in place for it to work?",
"code": "kubectl autoscale deploy web \\\n  --min=2 --max=6 --cpu=80%",
"lang": "shell",
"answer": "It creates a HorizontalPodAutoscaler for the Deployment web. It tries to keep the average CPU use of the pods near 80 percent of their CPU request. If the use is higher, it adds pods, up to six. If it is lower, it removes pods, but at least two stay. For this, the metrics server must run in the cluster, and the containers need a CPU request, because the percentage is based on it. The nodes also need enough free space for more pods.",
"points": [
"HorizontalPodAutoscaler: 2 to 6 pods",
"Goal: 80% of the CPU request",
"Needs the metrics server",
"Needs CPU requests in the pods"
],
"follow": "What adds new nodes when there is no more space?",
"mistake": "Forgetting the CPU requests, so that the autoscaler cannot work."
},
{
"id": "k8s.ip.19",
"level": "a",
"kind": "concept",
"q": "How do you bring web traffic from the internet to several services in a cluster?",
"answer": "I could give each app a Service of type LoadBalancer, but then I pay for many load balancers. So I use one entry point for all. An Ingress is a list of rules: this host name or this path goes to that Service, and it can also handle TLS. A controller in the cluster must carry out the rules. The Gateway API is the newer way and is recommended today. It can do more and separates the work of the platform team and the app teams. The Ingress API still works, but it gets no new features.",
"points": [
"One load balancer per app is expensive",
"Ingress: rules for hosts and paths",
"Needs a controller in the cluster",
"Gateway API: the newer, recommended way"
],
"follow": "Where is the TLS certificate stored?",
"mistake": "Creating Ingress rules in a cluster without a controller."
},
{
"id": "k8s.ip.20",
"level": "a",
"kind": "concept",
"q": "When do you use a StatefulSet or a DaemonSet instead of a Deployment?",
"answer": "A Deployment fits apps that store nothing in the pod, like a web server: all pods are equal and can be replaced at any time. A StatefulSet is for apps with their own data, such as a database cluster. Each pod has a fixed name, like db-0, and its own volume, and the pods start in order. A DaemonSet runs one pod on every node, for example to collect logs. For a database, I also ask whether a managed database service is the simpler choice.",
"points": [
"Deployment: equal, replaceable pods",
"StatefulSet: fixed names, own volumes",
"DaemonSet: one pod on every node",
"Think about a managed database"
],
"follow": "What happens to the volumes when you delete a StatefulSet?",
"mistake": "Running a database with three replicas as a normal Deployment."
},
{
"id": "k8s.ip.21",
"level": "a",
"kind": "concept",
"q": "Explain PersistentVolume, PersistentVolumeClaim and StorageClass.",
"answer": "A PersistentVolume, or PV, is a piece of real storage, like a cloud disk. A PersistentVolumeClaim, or PVC, is the request of an app, for example: I need 10 gigabytes. A StorageClass describes how new storage is made. When I create a claim, Kubernetes can create a fitting volume with this class and bind the two together. The pod only names the claim. I check the reclaim policy. With Delete, which is the usual default for volumes made this way, the disk is deleted together with the claim.",
"points": [
"PV: the real storage",
"PVC: the request of the app",
"StorageClass: how new volumes are made",
"Delete removes the disk with the claim"
],
"follow": "What does the access mode ReadWriteOnce mean?",
"mistake": "Deleting a claim without checking the reclaim policy."
},
{
"id": "k8s.ip.22",
"level": "a",
"kind": "scenario",
"q": "Users see errors during each update of your app. How do you get updates without downtime?",
"answer": "A Deployment already replaces pods step by step, so I look at the details. First, I need a readiness probe. Without it, new pods get traffic before the app can answer. Second, I run at least two copies and set maxUnavailable to 0, so that an old pod stops only when a new one is ready. Third, the app must finish its open requests when it gets the stop signal. And because the old and the new version run side by side for a moment, a change in the database must fit both.",
"points": [
"Readiness probe",
"Two or more copies, maxUnavailable: 0",
"Finish open requests before stopping",
"Database changes must fit both versions"
],
"follow": "What does maxSurge control?",
"mistake": "Using the strategy Recreate for a public website."
},
{
"id": "k8s.ip.23",
"level": "a",
"kind": "scenario",
"q": "A deployment pipeline gets the error Forbidden: cannot create resource deployments. How do you solve it?",
"answer": "The login works, but the account does not have the permission. This is RBAC. The message names the account, the action, the resource and the namespace. I test it with kubectl auth can-i and the option --as. Then I create a Role with only the rights that the pipeline needs, for example get, create and patch for Deployments in one namespace. A RoleBinding gives this Role to the ServiceAccount of the pipeline. I do not use cluster-admin, because a stolen token would then control the whole cluster.",
"points": [
"Forbidden: known account, no permission",
"kubectl auth can-i to test",
"Role plus RoleBinding",
"Only the needed rights, one namespace"
],
"follow": "What is the difference between a Role and a ClusterRole?",
"mistake": "Giving the pipeline cluster-admin to save time."
},
{
"id": "k8s.ip.24",
"level": "a",
"kind": "code",
"q": "What do these Helm commands do?",
"code": "helm upgrade --install shop \\\n  ./chart -f prod-values.yaml \\\n  -n shop\nhelm history shop -n shop\nhelm rollback shop 4 -n shop",
"lang": "shell",
"answer": "The first one installs the chart from the folder chart under the name shop, or updates it if it is already installed. The file prod-values.yaml overrides the default settings of the chart, here for production. The second one lists the revisions of this release; each install, upgrade and rollback gets a number. The third one goes back to revision 4, and this is saved as a new revision. With Helm I keep one chart and one values file for each environment, instead of many copies of the same YAML.",
"points": [
"upgrade --install: works in both cases",
"-f: the values for this environment",
"history: the list of revisions",
"rollback makes a new revision"
],
"follow": "How can you see the YAML before you install a chart?",
"mistake": "Changing the same objects by hand with kubectl after the install."
}
];
