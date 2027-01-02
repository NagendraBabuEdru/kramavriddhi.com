/* Kramavriddhi Learn Interview Prep: de (24 questions). English only. Reviewed on 2027-01-02. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["de"] = [
{
"id": "de.ip.01",
"level": "b",
"kind": "concept",
"q": "What is the difference between a data engineer, a data analyst and a data scientist?",
"answer": "A data engineer builds and looks after the pipelines that collect, clean and store data, so that others can trust it. A data analyst uses that data to answer business questions with SQL, reports and dashboards. A data scientist builds models that predict something, like which customers may leave. In a small company one person may do two of these jobs. For example, I build the daily sales table, and the analyst makes the sales dashboard from it.",
"points": [
"Engineer: pipelines and reliable data",
"Analyst: reports and business questions",
"Scientist: models and predictions",
"Small teams often mix the roles"
],
"follow": "What does an analytics engineer do?",
"mistake": "Saying a data engineer mainly makes dashboards."
},
{
"id": "de.ip.02",
"level": "b",
"kind": "concept",
"q": "What is the difference between ETL and ELT?",
"answer": "Both move data from a source to a place for analysis. In ETL, I extract the data, transform it on a separate system, and then load the clean result into the warehouse. In ELT, I load the raw data first and transform it inside the warehouse, mostly with SQL. ELT is common in the cloud, because the warehouse has enough power and the raw data stays there if I need to run the logic again. ETL still fits when private data must be masked before it is stored.",
"points": [
"ETL: transform before loading",
"ELT: load raw data, transform inside",
"ELT keeps the raw data for a rerun",
"ETL when data must be masked first"
],
"follow": "Which tools would you use for the T in ELT?",
"mistake": "Saying ELT means that no transformation is needed."
},
{
"id": "de.ip.03",
"level": "b",
"kind": "concept",
"q": "When would you choose batch processing, and when streaming?",
"answer": "Batch processing collects data and handles it together at set times, for example every night at 2 AM. Streaming handles each event within seconds after it happens. I choose batch when the report is read once a day, because it is simpler, cheaper and easier to run again. I choose streaming when waiting is a problem, like fraud checks on card payments or live tracking of a delivery. So I always ask first how fresh the data really needs to be.",
"points": [
"Batch: many records at set times",
"Streaming: each event within seconds",
"Batch is simpler and cheaper",
"Ask how fresh the data must be"
],
"follow": "What is micro-batching?",
"mistake": "Choosing streaming only because it sounds more modern."
},
{
"id": "de.ip.04",
"level": "b",
"kind": "concept",
"q": "Explain a data warehouse, a data lake and a lakehouse.",
"answer": "A data warehouse stores cleaned, structured tables and is made for fast SQL reports. A data lake stores files of any type in their raw form on cheap storage, like CSV, JSON, images and logs. A lakehouse combines both: the files stay in the lake, and a table format such as Delta Lake or Apache Iceberg adds transactions, schema checks and fast SQL. For example, raw app logs go into the lake, and the monthly sales tables go into the warehouse.",
"points": [
"Warehouse: structured tables for SQL",
"Lake: any file, raw, cheap storage",
"Lakehouse: tables on top of lake files",
"Delta Lake and Iceberg add transactions"
],
"follow": "How do you stop a data lake from becoming a mess?",
"mistake": "Saying a data lake is only a bigger database."
},
{
"id": "de.ip.05",
"level": "b",
"kind": "concept",
"q": "What are fact tables and dimension tables?",
"answer": "A fact table stores events that we measure. In a sales model it has one row for each sale, with numbers such as quantity and amount, and keys to other tables. A dimension table describes the who, what, where and when: customer, product, shop and date. The fact table is long and grows every day, while dimensions are shorter and change slowly. For example, to get sales by city, I sum the amount in the fact table and group by the city in the shop dimension.",
"points": [
"Fact: events with numbers and keys",
"Dimension: who, what, where, when",
"Facts grow fast, dimensions change slowly",
"Together they form a star schema"
],
"follow": "What is the grain of a fact table?",
"mistake": "Saying that a fact table is a list of customers or products."
},
{
"id": "de.ip.06",
"level": "b",
"kind": "concept",
"q": "What does it mean that a pipeline is idempotent, and why is it important?",
"answer": "It means I can run the same job again for the same day, and the result is the same as after one run: no duplicates and nothing missing. This is important because jobs fail and are started again. A plain INSERT is not idempotent, because a second run adds the rows again. I make the job safe by replacing the partition of that day, or by using MERGE on a unique key. I also pass the run date into the job instead of reading today's date.",
"points": [
"Same result when it runs twice",
"Retries and backfills become safe",
"Replace the partition, or MERGE on a key",
"Use the run date, not today's date"
],
"follow": "How would you test that a pipeline is idempotent?",
"mistake": "Using a plain INSERT and hoping that nobody runs the job twice."
},
{
"id": "de.ip.07",
"level": "b",
"kind": "scenario",
"q": "Your nightly job failed because the source API did not answer for a few minutes. What do you do?",
"answer": "First I read the log to be sure that it was only a short outage and not a changed password or address. Then I run the failed task again for the same date and check the row count. For the future, I add automatic retries, for example three tries with a longer pause each time, which is called backoff. If all tries fail, the job sends an alert. For this, the task must be safe to run twice.",
"points": [
"Read the log first",
"Rerun the failed task for the same date",
"Retries with longer and longer pauses",
"Alert when all retries fail"
],
"follow": "Which errors should not be retried?",
"mistake": "Retrying at once in an endless loop, which puts even more load on the API."
},
{
"id": "de.ip.08",
"level": "b",
"kind": "scenario",
"q": "A dashboard shows sales twice as high as the source system. How do you find the cause?",
"answer": "Double numbers usually mean duplicate rows, so I look for order numbers that appear more than once in the target table. Then I look for the reason. Either the same file was loaded twice, or a join matched one sale with two rows in another table. I compare row counts and totals with the source after each step to see where they start to differ. I fix the load so that a rerun is safe, remove the duplicates, and add a test for unique order numbers.",
"points": [
"Look for duplicate keys first",
"Double load, or a join that multiplies rows",
"Compare counts and totals step by step",
"Fix the load, then add a uniqueness test"
],
"follow": "How can a join create duplicate rows?",
"mistake": "Putting DISTINCT into the dashboard query and leaving the cause in place."
},
{
"id": "de.ip.09",
"level": "b",
"kind": "code",
"q": "What does this query return?",
"code": "SELECT d.month, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_date d\n  ON d.date_key = f.date_key\nWHERE d.year = 2026\nGROUP BY d.month;",
"lang": "sql",
"answer": "It returns the total sales for each month of 2026, one row per month. The fact table has one row per sale with a date key, and the join uses this key to find the month and the year in the date dimension. WHERE keeps only the rows of 2026, GROUP BY puts the sales of one month together, and SUM adds them up. Months without any sale do not appear. Without ORDER BY, the order of the months is not guaranteed.",
"points": [
"Join fact and dimension on the key",
"Filter by a column of the dimension",
"One row per month",
"Months without sales are missing"
],
"follow": "How would you also show the months without sales?",
"mistake": "Thinking it returns one row for each sale."
},
{
"id": "de.ip.10",
"level": "b",
"kind": "code",
"q": "Why would a data engineer run this query after every load?",
"code": "SELECT order_id, COUNT(*) AS n\nFROM orders\nGROUP BY order_id\nHAVING COUNT(*) > 1;",
"lang": "sql",
"answer": "It finds order numbers that appear more than once. GROUP BY makes one group for each order number, COUNT counts its rows, and HAVING keeps only the groups with more than one row. In this table every order should appear once, so an empty result means the check has passed. If rows come back, I stop the pipeline or send an alert before wrong totals reach a report. Tools such as dbt can run the same kind of test for me.",
"points": [
"Groups the rows by the key",
"HAVING keeps only repeated keys",
"An empty result is good",
"Run it automatically after each load"
],
"follow": "Which other checks would you run after a load?",
"mistake": "Checking for duplicates only after users complain."
},
{
"id": "de.ip.11",
"level": "i",
"kind": "concept",
"q": "What is the difference between a full load and an incremental load, and what is a watermark?",
"answer": "A full load reads the whole source table every time and replaces the target. It is simple, and it is fine for small tables. An incremental load reads only what is new or changed since the last run, so it is much faster on big tables. To know where to continue, I save a watermark, for example the latest updated_at value that I loaded. The next run reads only rows after this value. I move the watermark only after the load has succeeded.",
"points": [
"Full: read everything and replace",
"Incremental: only new or changed rows",
"Watermark = the last value loaded",
"Move it only after a successful load"
],
"follow": "What happens to rows that arrive late?",
"mistake": "Saving the new watermark before the load has finished."
},
{
"id": "de.ip.12",
"level": "i",
"kind": "concept",
"q": "What is change data capture, and when is it better than a query on an updated_at column?",
"answer": "Change data capture, or CDC, passes on every insert, update and delete of a database. Many tools read these changes from the transaction log. A query on an updated_at column is easier to build, but it does not see deleted rows, it sees only the last state of a row between two runs, and it works only if the application always sets the column. I choose CDC when I need deletes, when data must be fresh within seconds or minutes, or when big queries would slow down the source database.",
"points": [
"Captures inserts, updates and deletes",
"Often read from the transaction log",
"updated_at does not show deletes",
"Less load on the source tables"
],
"follow": "How do you apply a delete event in the target table?",
"mistake": "Saying CDC means copying the whole table every hour."
},
{
"id": "de.ip.13",
"level": "i",
"kind": "concept",
"q": "When do you use CSV, Avro and Parquet?",
"answer": "CSV is plain text without data types. Everybody can open it, so I use it to exchange small files. Avro stores whole rows together with a schema, which fits messages and streaming, where records are written one by one. Parquet stores the data column by column. A report that needs three of fifty columns reads only these three, and similar values next to each other compress well. So I use Parquet for large tables in a lake that are read by many queries.",
"points": [
"CSV: text, no types, small exchanges",
"Avro: rows plus a schema, for messages",
"Parquet: by column, for analysis",
"Column files read less and compress well"
],
"follow": "Why are many very small Parquet files a problem?",
"mistake": "Saying Parquet is only a zipped CSV file."
},
{
"id": "de.ip.14",
"level": "i",
"kind": "scenario",
"q": "A customer moves from Guntur to Pune. The old sales must still count for Guntur. How do you store this?",
"answer": "I use a slowly changing dimension of Type 2. I do not overwrite the city. I close the old row with an end date and add a new row for the same customer with Pune, a start date and a new surrogate key. Old sales keep the key of the Guntur row, and new sales get the key of the Pune row, so every sale counts for the right city. With Type 1 I would overwrite the city, and all old sales would move to Pune.",
"points": [
"SCD Type 2 keeps the history",
"Close the old row, add a new one",
"The new row gets its own surrogate key",
"Type 1 would overwrite the history"
],
"follow": "How do you find the row that was valid on a certain date?",
"mistake": "Updating the city in place, which also changes the old reports."
},
{
"id": "de.ip.15",
"level": "i",
"kind": "scenario",
"q": "You fixed a bug in a transformation, but the last seven days were loaded with the bug. How do you repair them?",
"answer": "I do a backfill: I run the same pipeline with the fixed code again for each of the seven past dates. This works only if the raw data is still there and each run replaces the data of its own day, so I check both first. I start with one day and compare it with the source. Then I run the other days, not all at the same time if the source system is small. At the end I refresh the reports that depend on the table and tell the users.",
"points": [
"Backfill = run again for past dates",
"Needs the raw data and idempotent runs",
"Test one day first",
"Refresh what depends on it, tell the users"
],
"follow": "What does catchup do in Airflow?",
"mistake": "Correcting the wrong rows by hand in the final table."
},
{
"id": "de.ip.16",
"level": "i",
"kind": "scenario",
"q": "The source team renamed a column without telling you, and your pipeline broke. What do you do now, and how do you prevent it?",
"answer": "I ask the source team for the new name, change the mapping in my code, run the failed day again and check the numbers. For the future, the pipeline compares the incoming columns with the expected list at the start, and stops with a clear message if one is missing. With the source team I agree on a data contract: which columns and types they promise, and how early they tell us about a change. A renamed column should never turn into empty values without an alarm.",
"points": [
"Fix the mapping, run the day again",
"Check the schema at the start",
"Stop with a clear message",
"Agree on a data contract"
],
"follow": "Which schema changes are safe, and which ones break things?",
"mistake": "Loading the table anyway, with empty values in the missing column."
},
{
"id": "de.ip.17",
"level": "i",
"kind": "code",
"q": "On which line does Spark do the real work, and why?",
"code": "df = spark.read.parquet(\"sales\")\nbig = df.filter(df.amount > 1000)\ntop = big.groupBy(\"city\").count()\ntop.show()",
"lang": "python",
"answer": "On the last line, with show. The first line only looks at the schema of the files. Filter and groupBy with count are transformations: Spark adds them to a plan and returns at once. Show is an action, because it needs a result, so now Spark runs the whole plan. This is called lazy evaluation. Spark sees all steps together and can optimise them, for example apply the filter while it reads the files, so that less data is loaded.",
"points": [
"Transformations only build a plan",
"An action starts the work",
"Here show is the action",
"Spark can optimise the whole plan"
],
"follow": "Can you name two other actions?",
"mistake": "Thinking the filter runs as soon as its line is reached."
},
{
"id": "de.ip.18",
"level": "i",
"kind": "code",
"q": "These are four tasks of one Airflow DAG. In which order do they run?",
"code": "extract >> [clean, check] >> load",
"lang": "python",
"answer": "Extract runs first. When it has succeeded, clean and check can run at the same time, because they do not wait for each other. Load starts only when both have succeeded, because that is the default trigger rule. If check fails, load does not run and is marked as upstream failed. The arrows only set the order; they do not move data between the tasks. Small values can be passed with XComs, and large data belongs in storage.",
"points": [
"extract first, load last",
"clean and check can run in parallel",
"load waits until both succeed",
"Arrows set the order, not the data"
],
"follow": "What does the trigger rule all_done change?",
"mistake": "Thinking load starts as soon as one of the two tasks is done."
},
{
"id": "de.ip.19",
"level": "a",
"kind": "concept",
"q": "Explain topics, partitions and consumer groups in Kafka.",
"answer": "A topic is a named stream of events, for example orders. Kafka splits it into partitions, and each partition keeps its events in order, with a number called the offset. Events with the same key go to the same partition, so all events of one order stay in order. The consumers of one group share the partitions, and each partition is read by only one consumer of the group. So more partitions allow more consumers to work in parallel. A second group reads the same topic independently.",
"points": [
"Topic = named stream of events",
"Order is kept only inside a partition",
"Same key goes to the same partition",
"One consumer per partition in a group"
],
"follow": "What happens if a group has more consumers than partitions?",
"mistake": "Promising one order for the whole topic."
},
{
"id": "de.ip.20",
"level": "a",
"kind": "concept",
"q": "A Kafka consumer can get the same message twice. Why, and how do you handle it?",
"answer": "A consumer usually processes an event first and commits its offset afterwards. If it crashes in between, it reads the same event again after the restart. This is called at least once: nothing is lost, but duplicates are possible. So I make the processing idempotent: I write with an upsert on a unique event id, or I skip ids that are already stored. If I commit the offset before the work is done, a crash can lose events, which is called at most once.",
"points": [
"Crash before the commit: read again",
"At least once: no loss, maybe duplicates",
"Upsert on a unique event id",
"Commit first: events can be lost"
],
"follow": "Where does a consumer group store its offsets?",
"mistake": "Assuming that Kafka gives exactly once processing without extra work."
},
{
"id": "de.ip.21",
"level": "a",
"kind": "concept",
"q": "What is dbt, and which problem does it solve?",
"answer": "dbt does the T in ELT. I write each table or view as a SELECT statement in its own file, called a model, and dbt creates it in the warehouse. With the ref function one model uses another, so dbt knows the right order and can draw the lineage. It also runs tests, such as unique and not null, and builds documentation. The models are text files, so they are in Git and get a review. dbt does not bring data in from source systems; another tool does that.",
"points": [
"Models are SELECT statements in files",
"ref gives the order and the lineage",
"Tests such as unique and not_null",
"It transforms; it does not extract"
],
"follow": "What is an incremental model in dbt?",
"mistake": "Saying dbt copies the data from the source systems."
},
{
"id": "de.ip.22",
"level": "a",
"kind": "scenario",
"q": "A Spark job that took 10 minutes now takes 2 hours. How do you investigate?",
"answer": "First I ask what changed: more data, new code or a smaller cluster. Then I open the Spark UI and look for the slowest stage. If a few tasks run much longer than the others, the data is skewed, for example one key has most of the rows. If a lot of data is shuffled, I filter earlier, select fewer columns, or broadcast the small table of a join. Thousands of tiny input files are another common reason. I change one thing at a time and measure again.",
"points": [
"Ask what changed",
"Spark UI: find the slowest stage",
"Skew, shuffle or many small files",
"Filter early, broadcast the small table",
"Change one thing, then measure"
],
"follow": "What is data skew, and how do you reduce it?",
"mistake": "Only adding more machines without looking at the Spark UI."
},
{
"id": "de.ip.23",
"level": "a",
"kind": "scenario",
"q": "Design a pipeline that gives the sales team yesterday's sales every morning at 7.",
"answer": "I first ask about the sources, the amount of data, and what happens if it is late. Then I plan a nightly batch. A scheduler such as Airflow starts it after midnight. The first step saves the raw files by date. The next one cleans them, removes duplicates and merges them into the fact table. Tests check row counts, duplicates and empty amounts before the report table is updated. Every task has retries and is safe to rerun. If the data is not ready at 6, I get an alert, so there is time to act.",
"points": [
"Ask about sources, size and deadline",
"Raw, clean, then report tables",
"Scheduler, retries, safe to rerun",
"Tests before publishing",
"Alert before the deadline"
],
"follow": "What changes if they want new numbers every five minutes?",
"mistake": "Naming ten tools before asking what the team needs."
},
{
"id": "de.ip.24",
"level": "a",
"kind": "code",
"q": "What does this statement do, and what happens when it runs twice with the same data?",
"code": "MERGE INTO customers t\nUSING new_rows s ON t.id = s.id\nWHEN MATCHED THEN\n  UPDATE SET city = s.city\nWHEN NOT MATCHED THEN\n  INSERT (id, city)\n  VALUES (s.id, s.city);",
"lang": "sql",
"answer": "It brings the rows of new_rows into customers in one statement, which is called an upsert. If the id already exists, it updates the city. If the id is new, it inserts a row. When it runs again with the same data, nothing is added twice: every id now matches and gets the same city again. So the load is idempotent. Each id should be in new_rows only once, because most databases stop with an error when two source rows match the same target row.",
"points": [
"Match: update; no match: insert",
"This is called an upsert",
"Safe to run again",
"Each id only once in the source"
],
"follow": "How would you also handle customers that were deleted?",
"mistake": "Thinking a second run adds the same customers again."
}
];
