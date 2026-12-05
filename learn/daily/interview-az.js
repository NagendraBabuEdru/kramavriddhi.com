/* Kramavriddhi Learn Interview Prep: az (24 questions). English only. Reviewed on 2026-12-05. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["az"] = [
{
"id": "az.ip.01",
"level": "b",
"kind": "concept",
"q": "What is the difference between an Azure subscription and a resource group?",
"answer": "A subscription is the billing and access boundary in Azure. A resource group is a logical container inside a subscription that holds related resources, like a storage account and a data factory for one project. The order is management group, subscription, resource group, then resource. Deleting a resource group removes everything in it together. For example, I keep one learning project in one resource group, so cleanup is easy and nothing is left running.",
"points": [
"Subscription is the billing and access boundary",
"Resource group holds related resources",
"Deleting a group deletes its resources",
"Hierarchy: management group, subscription, resource group, resource"
],
"follow": "Can one resource be in two resource groups?",
"mistake": "Saying a resource group is a physical data centre."
},
{
"id": "az.ip.02",
"level": "b",
"kind": "concept",
"q": "What are the access tiers in Azure Blob Storage and when would you use each?",
"answer": "Blob Storage has Hot, Cool, Cold and Archive tiers. Hot is for data used often and has the lowest access cost. Cool is for data read infrequently and Cold for data read rarely; both are cheaper to store but cost more to read. Archive is offline, so you must rehydrate a blob before reading it, which can take hours. Lifecycle rules can move blobs between tiers automatically. For example, last month's reports stay in Hot and old logs move to Archive.",
"points": [
"Hot, Cool, Cold, Archive",
"Colder tier means cheaper storage but costlier access",
"Archive is offline and needs rehydration",
"Lifecycle rules can move data automatically"
],
"follow": "How can you move data between tiers automatically?",
"mistake": "Thinking Archive blobs can be read instantly like Hot."
},
{
"id": "az.ip.03",
"level": "b",
"kind": "concept",
"q": "What is Azure Data Lake Storage (often called ADLS Gen2), and what is a hierarchical namespace?",
"answer": "Azure Data Lake Storage, often still called Gen2, is not a separate service. It is a set of big data features on a normal storage account, turned on by enabling the hierarchical namespace. That gives real folders, so renaming or deleting a folder is one fast operation. It supports POSIX-style access control lists along with Azure RBAC. Analytics tools like Spark read it directly. For example, I store raw data in a folder per date and give one team access to only that folder.",
"points": [
"It is a storage account with hierarchical namespace enabled",
"Real directories, fast rename and delete",
"Supports ACLs plus Azure RBAC",
"Used as the data lake for analytics tools like Spark"
],
"follow": "Can you turn on hierarchical namespace for an existing account?",
"mistake": "Saying Data Lake Storage is a separate database service or account type."
},
{
"id": "az.ip.04",
"level": "b",
"kind": "concept",
"q": "In Azure Data Factory, what is the difference between a linked service and a dataset?",
"answer": "A linked service holds the connection information to a data store, like a connection string to a storage account or database. A dataset describes the data inside that store, like a specific file path or a table, and it points to a linked service. Activities in a pipeline use datasets as input and output. For example, one linked service connects to my storage account, and two datasets point to the raw folder and the clean folder.",
"points": [
"Linked service is the connection",
"Dataset is the shape and location of the data",
"Dataset refers to a linked service",
"Pipeline activities use datasets"
],
"follow": "Why would you keep secrets in Key Vault for a linked service?",
"mistake": "Mixing them up: saying a dataset stores the password."
},
{
"id": "az.ip.05",
"level": "b",
"kind": "concept",
"q": "What is a pipeline in Azure Data Factory, and what does a Copy activity do?",
"answer": "A pipeline is a group of activities that together do one job, such as loading data every night. Activities are the steps inside it. The Copy activity copies data from a source to a sink, for example from an on-premises SQL database to Data Lake Storage. Triggers start the pipeline on a schedule or when an event happens. In my practice project, a nightly trigger runs a pipeline that copies a CSV into the lake.",
"points": [
"Pipeline is a logical group of activities",
"Copy activity moves data from source to sink",
"Triggers start pipelines",
"Data Factory orchestrates; it is not a database"
],
"follow": "What is the difference between a schedule trigger and a tumbling window trigger?",
"mistake": "Saying the pipeline stores the data."
},
{
"id": "az.ip.06",
"level": "b",
"kind": "scenario",
"q": "Your Data Factory copy pipeline failed last night. How do you find out why?",
"answer": "I open the Monitor section in Data Factory and look at pipeline runs to find the failed one. Then I open the activity runs and read the error message of the failed activity. Common causes are a wrong credential, a missing file or a network problem. For example, if the message says the path was not found, I fix the dataset folder name, use rerun from failed activity, and add an alert so we hear about the next failure quickly.",
"points": [
"Use Monitor, then pipeline runs",
"Open activity runs to read the error",
"Check credentials, paths and network",
"Rerun after fixing; add alerts"
],
"follow": "How would you get an alert when a pipeline fails?",
"mistake": "Rerunning blindly without reading the error message."
},
{
"id": "az.ip.07",
"level": "b",
"kind": "concept",
"q": "What is Azure SQL Database and how is it different from installing SQL Server on a virtual machine?",
"answer": "Azure SQL Database is a managed platform service, so Microsoft handles the servers, patching and backups for you. With SQL Server on a virtual machine, you manage the operating system and SQL Server yourself, which gives more control but more work. I choose Azure SQL Database when I only want to build tables and write queries. For example, a small reporting app can use it without any server administration.",
"points": [
"Azure SQL Database is PaaS, managed by Microsoft",
"VM option means you manage the OS and patching",
"VM gives more control, database gives less work",
"Automated backups are built in"
],
"follow": "What would make you choose SQL Server on a VM instead?",
"mistake": "Saying it is a different database language."
},
{
"id": "az.ip.08",
"level": "b",
"kind": "code",
"q": "What does this command do?",
"code": "az group create --name rg-demo --location centralindia",
"lang": "shell",
"answer": "This command creates a resource group named rg-demo in the Central India region. A resource group is a container for related Azure resources. I run this first so that all resources of my project sit in one place. The resources I create later, like a storage account, go into this group. When I finish practising, I can delete the group and everything inside it, so I do not pay for forgotten resources.",
"points": [
"Creates a resource group",
"Name and location are given as options",
"Resources are added into it later",
"Deleting the group cleans up everything"
],
"follow": "How would you delete this resource group and what happens to its resources?",
"mistake": "Thinking it creates a virtual machine."
},
{
"id": "az.ip.09",
"level": "b",
"kind": "concept",
"q": "What is the difference between Power BI Desktop and the Power BI service?",
"answer": "Power BI Desktop is a free Windows application where you connect to data, clean it, build a model and design reports. The Power BI service is the online cloud site where you publish those reports, share them with others, and set up scheduled refresh. For example, I build a sales dashboard in Desktop, publish it to the service, and my manager opens it in a browser on the phone.",
"points": [
"Desktop is for authoring reports",
"Service is online for sharing and refresh",
"Publish from Desktop to the service",
"Scheduled refresh keeps data current"
],
"follow": "What is a data gateway and when is it needed?",
"mistake": "Saying you can only build reports in the online service."
},
{
"id": "az.ip.10",
"level": "b",
"kind": "scenario",
"q": "Your team keeps old log files that nobody reads, but storage cost is growing. What would you do in Azure Storage?",
"answer": "I would move the old logs to a cooler tier, like Cool or Archive, because storage is cheaper there. Instead of doing it by hand, I would create a lifecycle management rule that moves blobs after a number of days without access or modification, and can delete them after the retention period. I would first confirm with the team how long the logs must be kept, so we do not delete anything needed.",
"points": [
"Move rarely read data to Cool or Archive",
"Use lifecycle management rules",
"Confirm retention rules before deleting",
"Archive data needs rehydration"
],
"follow": "What is the catch when you need an Archive file back?",
"mistake": "Deleting the logs without asking about retention."
},
{
"id": "az.ip.11",
"level": "i",
"kind": "concept",
"q": "What is Azure Databricks, and what are the driver and workers in a Spark cluster?",
"answer": "Azure Databricks is a managed analytics platform built on Apache Spark, used for big data processing and machine learning. A Spark cluster has one driver and many workers. The driver runs your program and plans the work. The workers run tasks in parallel on pieces of the data. More workers can finish faster but cost more. For example, when I aggregate a big table, the driver splits the job and the workers each handle some partitions.",
"points": [
"Managed platform on Apache Spark",
"Driver plans and coordinates",
"Workers run tasks in parallel on partitions",
"Cluster size affects speed and cost"
],
"follow": "What is the difference between an all-purpose cluster and a job cluster?",
"mistake": "Saying the workers only store data and do not compute."
},
{
"id": "az.ip.12",
"level": "i",
"kind": "code",
"q": "What does this PySpark code show?",
"code": "df.groupBy(\"city\").count().show()",
"lang": "python",
"answer": "It groups the rows of the DataFrame by the city column, counts the rows in each city, and prints the result as a table. So for each city I see the city name and how many rows it has. The work is only planned until show runs, because show is an action that triggers the actual computation. For example, it could tell me how many orders came from each city.",
"points": [
"groupBy groups rows by a column",
"count gives rows per group",
"show is an action that triggers execution",
"Transformations are lazy"
],
"follow": "What is the difference between a transformation and an action in Spark?",
"mistake": "Thinking show changes the data in the DataFrame."
},
{
"id": "az.ip.13",
"level": "i",
"kind": "concept",
"q": "Explain the medallion architecture in a lakehouse.",
"answer": "The medallion architecture organises lakehouse data into three layers, usually as Delta tables. Bronze holds raw data as it arrived. Silver holds cleaned and validated data, for example duplicates removed and types fixed. Gold holds business-ready tables, like daily sales per city, for reports. Data moves step by step from bronze to gold, which makes problems easy to trace. For example, if a report is wrong, I check silver and then bronze to find the cause.",
"points": [
"Bronze raw, silver cleaned, gold business-ready",
"Quality improves layer by layer",
"Easy to trace and reprocess",
"Usually built with Delta tables"
],
"follow": "Why keep the raw bronze data instead of only the clean data?",
"mistake": "Saying gold is the raw layer."
},
{
"id": "az.ip.14",
"level": "i",
"kind": "code",
"q": "What does this code do to the table?",
"code": "df.write.format(\"delta\").mode(\"overwrite\").saveAsTable(\"silver.orders\")",
"lang": "python",
"answer": "It writes the DataFrame as a Delta table named silver.orders. The overwrite mode replaces the existing data in that table with the new data. Delta keeps a transaction log, so the earlier version is still available through time travel until it is cleaned up. I would use overwrite only for a full reload, and use append or merge when I only want to add or update new rows.",
"points": [
"format delta writes a Delta table",
"overwrite replaces existing data",
"Delta transaction log keeps versions",
"Use append or merge for incremental loads"
],
"follow": "How would you read the previous version of this Delta table?",
"mistake": "Thinking overwrite adds rows to the existing ones."
},
{
"id": "az.ip.15",
"level": "i",
"kind": "code",
"q": "What does this query do in a Synapse serverless SQL pool?",
"code": "SELECT TOP 10 *\nFROM OPENROWSET(\n  BULK 'https://myaccount.dfs.core.windows.net/lake/sales/*.parquet',\n  FORMAT = 'PARQUET'\n) AS rows;",
"lang": "sql",
"answer": "It reads up to 10 rows directly from Parquet files in the data lake, without loading them into a table first. OPENROWSET with BULK points to the file path, and FORMAT says the files are Parquet. Serverless SQL pool is good for quick exploration because there is no cluster to manage. For example, I can check a raw folder before building a pipeline. For new warehouse projects, Microsoft now suggests Microsoft Fabric, but this pattern is still common in Synapse.",
"points": [
"OPENROWSET reads files in place",
"FORMAT PARQUET tells the file type",
"Serverless needs no cluster to manage",
"Good for exploring the lake"
],
"follow": "What is the difference between dedicated and serverless SQL pools?",
"mistake": "Thinking the data gets copied into a table by this query."
},
{
"id": "az.ip.16",
"level": "i",
"kind": "scenario",
"q": "Sensors send thousands of events per second. Which Azure services would you use to ingest and process them?",
"answer": "I would use Event Hubs to ingest the events, because it is built to receive large streams. Then I would process them with Stream Analytics, or Spark Structured Streaming in Databricks, to filter or aggregate in near real time. The results can go to the data lake, a database, or another event hub. For live dashboards, Microsoft now recommends Fabric Real-Time Intelligence. For example, Stream Analytics can compute the average temperature per minute for each sensor using a tumbling window and store it.",
"points": [
"Event Hubs ingests streams",
"Stream Analytics or Spark processes them",
"Output to lake, database or another event hub; Fabric Real-Time Intelligence for live dashboards",
"Use windows for time-based aggregates"
],
"follow": "What is a consumer group in Event Hubs?",
"mistake": "Using a Data Factory copy for real-time streams."
},
{
"id": "az.ip.17",
"level": "i",
"kind": "concept",
"q": "Why use Azure Key Vault and managed identities instead of putting passwords in code?",
"answer": "Key Vault stores secrets, keys and certificates securely with access control and audit logs. A managed identity gives an Azure resource its own identity, so it can reach Key Vault or storage without any password in code. Passwords in code can leak through source control. For example, my Data Factory uses its managed identity to read a database password from Key Vault, and nobody ever sees that password.",
"points": [
"Key Vault stores secrets safely",
"Managed identity removes stored credentials",
"Access is controlled and logged",
"Never commit secrets to Git"
],
"follow": "What permission does the identity need on the Key Vault?",
"mistake": "Saying it is fine to keep a password in a config file in Git."
},
{
"id": "az.ip.18",
"level": "i",
"kind": "concept",
"q": "Why is Parquet usually better than CSV for analytics, and what is partitioning?",
"answer": "Parquet is a columnar, compressed format that stores the schema with the data. Queries read only the columns they need, so they are faster and use less storage than CSV. Partitioning splits data into folders by a column value, like year and month, so a query can skip folders it does not need. For example, a query for one month reads only that month's folder instead of the whole table.",
"points": [
"Parquet is columnar and compressed",
"Stores schema, reads only needed columns",
"Partition by a column into folders",
"Pick a partition column with a sensible number of values"
],
"follow": "What goes wrong if you partition by a column with millions of unique values?",
"mistake": "Saying Parquet is a text format you can open in Notepad."
},
{
"id": "az.ip.19",
"level": "a",
"kind": "concept",
"q": "What is Microsoft Fabric and what is OneLake?",
"answer": "Microsoft Fabric is a unified analytics platform that brings data engineering, data warehousing, real-time analytics and Power BI into one product. OneLake is its single logical data lake; every Fabric tenant gets exactly one. Fabric engines store tables there in the open Delta Parquet format, and Iceberg tables are also supported. This reduces copies of data. For example, a lakehouse table made by a data engineer can be used directly by a Power BI report.",
"points": [
"Unified analytics platform with Power BI",
"OneLake is one logical lake per tenant",
"Tables in open formats: Delta Parquet (Iceberg also supported)",
"Less duplication, shared governance"
],
"follow": "What is a shortcut in OneLake?",
"mistake": "Saying Fabric is only a reporting tool."
},
{
"id": "az.ip.20",
"level": "a",
"kind": "scenario",
"q": "A new analyst team needs read-only access to one table in Unity Catalog. How do you give it?",
"answer": "I would create or use an account-level group for the analysts and grant privileges to the group, not to each person. They need USE CATALOG on the catalog, USE SCHEMA on the schema, and SELECT on the table. This follows least privilege, because they cannot change or see other tables. For example, I run the grants once for the group and then simply add new members to the group.",
"points": [
"Grant to groups, not individuals",
"USE CATALOG, USE SCHEMA and SELECT",
"Least privilege",
"Three-level namespace: catalog, schema, table"
],
"follow": "How can you see where a table's data comes from in Unity Catalog?",
"mistake": "Granting only SELECT and forgetting the USE privileges on the parents."
},
{
"id": "az.ip.21",
"level": "a",
"kind": "scenario",
"q": "How would you promote a Data Factory pipeline from dev to production safely?",
"answer": "I would develop in a dev factory connected to Git, using feature branches and pull requests. After merging, I publish from the collaboration branch, which produces deployment templates. A release pipeline then deploys them to test and production, with parameters overriding values like linked service connection details. Production uses its own Key Vault secrets. For example, the same pipeline reads from a test database in test and the real one in production.",
"points": [
"Git integration with branches and pull requests",
"Publish creates ARM templates",
"Release pipeline deploys per environment",
"Parameters for environment-specific values"
],
"follow": "Why not edit the production factory directly?",
"mistake": "Editing directly in production and calling it done."
},
{
"id": "az.ip.22",
"level": "a",
"kind": "code",
"q": "What does this Azure Pipelines YAML do?",
"code": "trigger:\n  - main\npool:\n  vmImage: ubuntu-latest\nsteps:\n  - script: echo Hello",
"lang": "yaml",
"answer": "It tells Azure Pipelines to run whenever someone pushes to the main branch. The job runs on a Microsoft-hosted Ubuntu agent, and its single step runs a script that prints a message. In real data projects, the steps would validate code, run tests and deploy resources. For example, I would add steps to deploy a Bicep file after the tests pass.",
"points": [
"trigger starts the run on pushes to main",
"pool selects the agent image",
"steps list tasks to run",
"Real pipelines add test and deploy steps"
],
"follow": "How would you stop deployment to production until someone approves?",
"mistake": "Thinking YAML runs only on a laptop."
},
{
"id": "az.ip.23",
"level": "a",
"kind": "scenario",
"q": "Your Databricks cost has gone up a lot this month. What would you check and change?",
"answer": "First I would check Cost Management to see which resources grew. For Databricks, common causes are clusters left running and clusters bigger than needed. I would set auto-termination on interactive clusters, use job clusters for scheduled work because they stop when the job ends, and size clusters properly. I would also delete unused resources and add budget alerts. For example, a forgotten cluster running all weekend is a typical cause.",
"points": [
"Use Cost Management to find the source",
"Auto-termination for idle clusters",
"Job clusters for scheduled work",
"Right-size and set budget alerts"
],
"follow": "What is the trade-off of making a cluster too small?",
"mistake": "Cutting cost by deleting data without checking."
},
{
"id": "az.ip.24",
"level": "a",
"kind": "concept",
"q": "What is Bicep and why use infrastructure as code?",
"answer": "Bicep is a simple language for declaring Azure resources, and it compiles to ARM templates. Infrastructure as code means you describe resources in files, keep them in Git and deploy them the same way every time. This avoids manual clicks, makes environments repeatable, and lets you review changes. For example, one Bicep file can create the same storage account in dev and in production with different parameters.",
"points": [
"Declarative language for Azure resources",
"Compiles to ARM templates",
"Repeatable and reviewable in Git",
"Parameters for different environments"
],
"follow": "What does it mean that deployment is idempotent?",
"mistake": "Saying Bicep is a programming language for data pipelines."
}
];
