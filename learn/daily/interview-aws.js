/* Kramavriddhi Learn Interview Prep: aws (24 questions). English only. Reviewed on 2026-12-05. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["aws"] = [
{
"id": "aws.ip.01",
"level": "b",
"kind": "concept",
"q": "What is the difference between an AWS Region and an Availability Zone?",
"answer": "A Region is a geographic area, like Mumbai or Hyderabad, that contains multiple Availability Zones. An Availability Zone is one or more separate data centres inside a Region, with their own power and networking. Running an application in more than one zone keeps it available if one zone has a problem. For example, I place two web servers in two zones, so users still get the site if one zone fails.",
"points": [
"Region is a geographic area",
"AZ is separate data centres in a Region",
"Use multiple AZs for availability",
"Choose Region for latency and rules"
],
"follow": "How do you choose a Region for your application?",
"mistake": "Saying an Availability Zone is the same as a Region."
},
{
"id": "aws.ip.02",
"level": "b",
"kind": "concept",
"q": "What is the difference between an IAM user and an IAM role?",
"answer": "An IAM user is a long-term identity for one person or application, with its own credentials. An IAM role has no permanent password or keys, and it gives temporary credentials to whoever assumes it, like an EC2 instance, a Lambda function or a person from another account. Roles are the safer choice for applications. For example, I give my EC2 server a role to read S3, instead of putting access keys on the server.",
"points": [
"User has long-term credentials",
"Role gives temporary credentials",
"Roles are assumed by services or people",
"Prefer roles for applications"
],
"follow": "What is a trust policy?",
"mistake": "Saying a role is a user with a password."
},
{
"id": "aws.ip.03",
"level": "b",
"kind": "concept",
"q": "What does the principle of least privilege mean in IAM?",
"answer": "Least privilege means giving an identity only the permissions it needs to do its job, and nothing more. This limits the damage if credentials leak or someone makes a mistake. In practice, I write policies with specific actions and resources instead of allowing everything, and I review and remove unused permissions regularly. For example, a report job that only reads one bucket gets read access to that bucket, not full S3 access and certainly not administrator rights.",
"points": [
"Only the permissions needed",
"Limits damage from mistakes or leaks",
"Specific actions and resources",
"Review and remove unused permissions"
],
"follow": "How can you find which permissions a role really uses?",
"mistake": "Giving administrator access to avoid permission errors."
},
{
"id": "aws.ip.04",
"level": "b",
"kind": "scenario",
"q": "An application on EC2 needs to read files from an S3 bucket. How do you give it access safely?",
"answer": "I create an IAM role with a policy that allows only reading from that bucket, and attach it to the EC2 instance through an instance profile. The application gets temporary credentials automatically, so no access keys are stored on the server or in code. For example, the code just uses the AWS SDK, and the SDK picks up the role credentials by itself.",
"points": [
"Create an IAM role with a narrow policy",
"Attach the role to the instance",
"Temporary credentials, no keys in code",
"Policy limited to the one bucket"
],
"follow": "What if the bucket is in another AWS account?",
"mistake": "Saving access keys in a file on the server."
},
{
"id": "aws.ip.05",
"level": "b",
"kind": "code",
"q": "What does this command do, and how is it different from stopping the instance?",
"code": "aws ec2 terminate-instances --instance-ids i-0abc1234def567890",
"lang": "shell",
"answer": "It terminates the EC2 instance with the given ID, which means it is permanently deleted. Its default root volume is usually deleted too. A stopped instance can be started again, and you do not pay for compute while it is stopped, though attached storage still costs. I terminate only machines I no longer need, and I check the ID carefully before running it.",
"points": [
"Terminate deletes the instance",
"Stopped instance can be started again",
"Storage may still cost when stopped",
"Check the instance ID first"
],
"follow": "How can you protect an important instance from accidental termination?",
"mistake": "Thinking terminate is the same as stop."
},
{
"id": "aws.ip.06",
"level": "b",
"kind": "concept",
"q": "What is Amazon S3, and how is it different from a hard disk attached to a server?",
"answer": "Amazon S3 is object storage. You store files as objects inside buckets and access them over the internet through an API or URL, with very high durability. It is not a disk that you format and mount like block storage such as EBS. For example, I store images and backup files in S3, while my server's operating system sits on an EBS volume.",
"points": [
"Object storage in buckets",
"Accessed through API or URL",
"Not a mounted file system or block disk",
"EBS is block storage for EC2"
],
"follow": "What is an S3 storage class?",
"mistake": "Saying S3 is a database."
},
{
"id": "aws.ip.07",
"level": "b",
"kind": "scenario",
"q": "You find that an S3 bucket with customer files is publicly readable by mistake. What do you do?",
"answer": "I would first turn on S3 Block Public Access for the bucket, and ideally for the whole account, to stop public access quickly. Then I review the bucket policy and ACLs to remove public permissions. I would check access logs to see whether anyone downloaded the data, and inform the security team. For example, public access should be allowed only for a bucket that truly hosts a public website.",
"points": [
"Enable Block Public Access",
"Fix bucket policy and ACLs",
"Check logs for access",
"Inform the right people"
],
"follow": "How can you detect public buckets in the future?",
"mistake": "Deleting the bucket immediately without checking what depends on it."
},
{
"id": "aws.ip.08",
"level": "b",
"kind": "concept",
"q": "What is the difference between a public subnet and a private subnet in a VPC?",
"answer": "A VPC is your own private network in AWS. A public subnet has a route to an internet gateway, so resources with public addresses can reach and be reached from the internet. A private subnet has no direct route to the internet gateway. Resources there, like databases, can reach the internet only through a NAT gateway if needed. For example, I place a web server in a public subnet and its database in a private subnet.",
"points": [
"Public subnet routes to an internet gateway",
"Private subnet has no direct internet route",
"NAT gateway for outbound access",
"Put databases in private subnets"
],
"follow": "What does a security group do?",
"mistake": "Saying the subnet is public because of its name."
},
{
"id": "aws.ip.09",
"level": "b",
"kind": "code",
"q": "What does this command do?",
"code": "aws s3 cp report.csv s3://my-bucket/reports/",
"lang": "shell",
"answer": "It copies the local file report.csv into the reports folder of the bucket named my-bucket in S3. A folder in S3 is really just part of the object key. The command needs credentials with permission to write to that bucket. I would use the same command with source and destination swapped to download a file. For example, I use it to upload my daily output.",
"points": [
"aws s3 cp copies files",
"Local file to S3 path",
"Folders are key prefixes",
"Needs permission to write"
],
"follow": "How would you upload a whole folder?",
"mistake": "Thinking it deletes the local file."
},
{
"id": "aws.ip.10",
"level": "b",
"kind": "scenario",
"q": "You are practising on a new AWS account. How do you avoid a surprise bill?",
"answer": "I set up a budget with an alert, so I get an email when spending crosses my limit. I use only services I understand, keep to the Free Tier rules shown in the console, and stop or delete resources when I finish, such as EC2 instances, load balancers and NAT gateways. I also protect the root user with MFA and use an IAM identity for daily work.",
"points": [
"Create a budget and alert",
"Delete or stop unused resources",
"Check Free Tier usage",
"MFA and no daily root use"
],
"follow": "Which resources often keep costing money after you forget them?",
"mistake": "Believing everything in a new account is free."
},
{
"id": "aws.ip.11",
"level": "i",
"kind": "concept",
"q": "What is the difference between RDS Multi-AZ and a read replica?",
"answer": "Multi-AZ keeps a standby copy of the database in another Availability Zone for high availability. If the primary fails, RDS fails over to the standby. In a Multi-AZ DB instance deployment the standby does not serve reads. A read replica is a separate copy that serves read queries, so it spreads read load. For example, I use Multi-AZ for a production database that must stay available, and add read replicas when reports slow down the main database.",
"points": [
"Multi-AZ is for availability and failover",
"Read replica is for scaling reads",
"A Multi-AZ DB instance standby does not serve reads",
"Different purposes; can be used together"
],
"follow": "Does a backup replace Multi-AZ?",
"mistake": "Saying read replicas are for failover only."
},
{
"id": "aws.ip.12",
"level": "i",
"kind": "concept",
"q": "When would you pick DynamoDB instead of RDS?",
"answer": "DynamoDB is a serverless NoSQL key-value and document database that gives fast, predictable performance at large scale. RDS is a managed relational database, good when I need SQL, joins and flexible queries across related tables. I pick DynamoDB when I access data by key and need huge scale with little administration, like a shopping cart. I pick RDS for a system with many related tables and ad hoc reports, like billing.",
"points": [
"DynamoDB is NoSQL, accessed by key",
"RDS is relational with SQL and joins",
"DynamoDB is serverless and scalable",
"Choose by access pattern"
],
"follow": "What is a partition key?",
"mistake": "Saying NoSQL means no structure at all."
},
{
"id": "aws.ip.13",
"level": "i",
"kind": "code",
"q": "What does this Lambda function return when the event is {\"name\": \"Asha\"}?",
"code": "def handler(event, context):\n    name = event.get(\"name\", \"friend\")\n    return {\n        \"statusCode\": 200,\n        \"body\": \"Hello \" + name,\n    }",
"lang": "python",
"answer": "It returns a dictionary with status code 200 and the body Hello Asha. The handler gets the event data and a context object. The get method reads name from the event, and uses friend if name is missing. So with an empty event, the body would be Hello friend. Lambda calls this handler when the trigger fires.",
"points": [
"Handler receives event and context",
"get gives a default when key is missing",
"Returns a response dictionary",
"Lambda runs it on a trigger"
],
"follow": "How would you give this function permission to write to S3?",
"mistake": "Thinking it prints the greeting to the screen."
},
{
"id": "aws.ip.14",
"level": "i",
"kind": "scenario",
"q": "Your Lambda function processes a large file and sometimes stops with a timeout. What would you do?",
"answer": "I would check the function timeout setting and CloudWatch logs to see how long it really runs. Lambda has a maximum timeout, so I would check the current limit on the Lambda quotas page instead of trusting an old guide. A job that needs longer should not run on Lambda alone. I would split the file into smaller pieces, or move the work to a service built for long jobs, like AWS Glue or a container task. For example, I split a big file by lines and process each part in a separate invocation.",
"points": [
"Check timeout setting and logs",
"Lambda has a maximum timeout (check the quotas page)",
"Split work into smaller pieces",
"Use another service for long jobs"
],
"follow": "What is a cold start?",
"mistake": "Only raising memory and hoping it works."
},
{
"id": "aws.ip.15",
"level": "i",
"kind": "scenario",
"q": "An EC2 server becomes slow every evening. How would you use CloudWatch to investigate and get warned?",
"answer": "I would look at CloudWatch metrics like CPU utilisation for that instance around the slow time. Then I would create an alarm on the metric, for example CPU above a threshold for several minutes, and send a notification through an SNS topic to my email. Memory is not a default EC2 metric, so I would install the CloudWatch agent to collect it. Application logs go to CloudWatch Logs for details.",
"points": [
"Check metrics over time",
"Create an alarm with a threshold",
"Notify through SNS",
"Agent for memory and logs"
],
"follow": "What is the difference between metrics and logs?",
"mistake": "Assuming memory usage is available by default."
},
{
"id": "aws.ip.16",
"level": "i",
"kind": "concept",
"q": "How do an Application Load Balancer and an Auto Scaling group work together?",
"answer": "The load balancer receives user traffic and spreads it across healthy instances, checking their health regularly. The Auto Scaling group adds or removes instances based on rules, like average CPU, and replaces unhealthy ones, usually across several Availability Zones. Together they give availability and handle changing traffic. For example, during a sale the group adds servers, the load balancer sends traffic to them, and after the sale the group removes extra servers to save money.",
"points": [
"Load balancer distributes traffic",
"Health checks avoid bad instances",
"Auto Scaling adds and removes instances",
"Use multiple AZs"
],
"follow": "What is a target group?",
"mistake": "Saying the load balancer creates new servers."
},
{
"id": "aws.ip.17",
"level": "i",
"kind": "code",
"q": "What does this AWS CLI command print?",
"code": "aws ec2 describe-instances \\\n  --query \"Reservations[].Instances[].InstanceId\" \\\n  --output text",
"lang": "shell",
"answer": "It lists the IDs of all EC2 instances in the current Region and profile. The query option uses JMESPath to pick only the InstanceId from each instance inside every reservation. Output as text prints them as plain values, separated by whitespace. I use queries like this to avoid reading long JSON. If I am in the wrong Region, I would see none, so I check my configured Region.",
"points": [
"describe-instances lists instances",
"query filters the JSON",
"output text prints plain values",
"Region and profile matter"
],
"follow": "How do you run the same command for another Region?",
"mistake": "Thinking it lists only running instances."
},
{
"id": "aws.ip.18",
"level": "i",
"kind": "concept",
"q": "What are AWS Glue, Athena and Redshift used for?",
"answer": "Glue is a serverless data integration service, used for ETL jobs and a data catalog. Athena lets me run SQL directly on files in S3 with no servers to manage; storing files as Parquet with partitions makes it scan less data. Redshift is a data warehouse for fast analytics on large structured data. For example, Glue cleans raw files in S3, Athena helps me quickly explore them, and Redshift serves heavy dashboards.",
"points": [
"Glue: ETL and data catalog",
"Athena: SQL on S3 files, serverless",
"Redshift: data warehouse",
"Parquet and partitions reduce scan"
],
"follow": "How can you make Athena queries cheaper and faster?",
"mistake": "Saying Athena stores your data itself."
},
{
"id": "aws.ip.19",
"level": "a",
"kind": "concept",
"q": "What are a CloudFormation template, a stack and a change set?",
"answer": "A template is a JSON or YAML file that describes AWS resources. A stack is the set of resources CloudFormation creates and manages from one template, as a single unit, so deleting the stack deletes its resources. A change set is a preview of what will change when I update a stack, so I can check before applying. For example, I review the change set to see that a database would be replaced, and avoid losing data.",
"points": [
"Template describes resources",
"Stack is the deployed unit",
"Change set previews updates",
"Deleting a stack removes its resources"
],
"follow": "What happens when a stack update fails?",
"mistake": "Saying a stack is only a folder of files."
},
{
"id": "aws.ip.20",
"level": "a",
"kind": "code",
"q": "What does this CloudFormation template do?",
"code": "AWSTemplateFormatVersion: \"2010-09-09\"\nResources:\n  DataBucket:\n    Type: AWS::S3::Bucket",
"lang": "yaml",
"answer": "It creates one S3 bucket as a resource named DataBucket. The template version line identifies the format, Resources lists what to create, and Type says it is an S3 bucket. Since I did not give a bucket name, CloudFormation generates a unique one. When I delete the stack, the bucket is deleted too, if it is empty. This is how I create the same setup repeatedly.",
"points": [
"Resources section lists items",
"Type AWS::S3::Bucket",
"Name generated if not given",
"Stack delete removes the bucket"
],
"follow": "How would you let users choose the bucket name?",
"mistake": "Thinking it uploads files into a bucket."
},
{
"id": "aws.ip.21",
"level": "a",
"kind": "concept",
"q": "In Amazon EKS, what does AWS manage and what do you manage?",
"answer": "In EKS, AWS runs and updates the Kubernetes control plane, including the API server and etcd, across multiple Availability Zones. I manage the worker nodes, unless I use managed node groups, Fargate or EKS Auto Mode, where AWS takes over more of the node work. I always manage my applications, deployments and access settings. For example, I deploy my app with kubectl, and AWS keeps the Kubernetes API available.",
"points": [
"AWS manages the control plane",
"Nodes run your pods",
"Managed node groups, Fargate or Auto Mode reduce node work",
"You manage workloads and access"
],
"follow": "How do pods get AWS permissions safely?",
"mistake": "Saying AWS manages everything including your app code."
},
{
"id": "aws.ip.22",
"level": "a",
"kind": "scenario",
"q": "You discover that an IAM access key was pushed to a public Git repository. What do you do?",
"answer": "I act immediately. First I deactivate and then delete that access key in IAM, and create a new one only if really needed, preferably replacing it with a role. Then I check CloudTrail for what the key did, and look for resources or users the attacker may have created. I remove the key from the repository and inform the security team. Going forward I use roles and secret scanning.",
"points": [
"Deactivate and delete the key now",
"Check CloudTrail for activity",
"Look for unknown resources",
"Prefer roles; add secret scanning"
],
"follow": "Is deleting the commit from Git enough?",
"mistake": "Only deleting the file from the repository."
},
{
"id": "aws.ip.23",
"level": "a",
"kind": "concept",
"q": "What are the pillars of the AWS Well-Architected Framework?",
"answer": "There are six pillars: operational excellence, security, reliability, performance efficiency, cost optimization and sustainability. They are a set of best practices for reviewing a workload. I use them as a checklist when designing a system. For example, for reliability I use multiple Availability Zones and backups, and for cost I delete unused resources and choose proper sizes.",
"points": [
"Six pillars",
"Operational excellence, security, reliability",
"Performance efficiency, cost, sustainability",
"Used to review workloads"
],
"follow": "Which pillar would multi-AZ deployment support?",
"mistake": "Naming only security and cost."
},
{
"id": "aws.ip.24",
"level": "a",
"kind": "scenario",
"q": "Your AWS bill this month is much higher than expected. How do you find the cause and prevent it?",
"answer": "I open Cost Explorer and group costs by service, Region and tags to see what increased. Then I look for idle or forgotten resources, like large instances, unattached volumes, NAT gateways and load balancers. I delete or resize them. To prevent a repeat, I set AWS Budgets alerts, use cost allocation tags, and review costs regularly. If I do not recognise a resource, I check CloudTrail and security before deleting.",
"points": [
"Use Cost Explorer by service and Region",
"Find idle or forgotten resources",
"Resize or delete",
"Budgets alerts and tags"
],
"follow": "Why use tags for cost tracking?",
"mistake": "Ignoring the bill until the month ends."
}
];
