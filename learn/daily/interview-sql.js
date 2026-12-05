/* Kramavriddhi Learn Interview Prep: sql (24 questions). English only. Reviewed on 2026-12-05. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["sql"] = [
{
"id": "sql.ip.01",
"level": "b",
"kind": "concept",
"q": "What are a table, a row, a column and a primary key?",
"answer": "A table stores data about one kind of thing, like students. Each row is one record, like one student. Each column is one property, like name or marks. A primary key is a column, or a set of columns, whose value is unique for every row and never NULL, like student id. It lets us find exactly one row and link tables together.",
"points": [
"Table = one kind of entity",
"Row = one record",
"Column = one attribute",
"Primary key is unique and not null"
],
"follow": "Can a table have two primary keys?",
"mistake": "Saying a name column can be the primary key, although two students can share a name."
},
{
"id": "sql.ip.02",
"level": "b",
"kind": "concept",
"q": "Why is SELECT * not recommended in real projects?",
"answer": "SELECT star returns every column, even those we do not need. This wastes network and memory, makes queries slower on wide tables, and can break code when someone adds or reorders columns. It may also expose private columns. It is fine for a quick look while learning, but in real queries I name the columns I need.",
"points": [
"Returns unneeded columns",
"Slower and heavier",
"Breaks when table changes",
"Can expose private data",
"Fine for quick exploration"
],
"follow": "How do you quickly peek at a table without reading all rows?",
"mistake": "Saying SELECT * is always wrong, even for a quick check."
},
{
"id": "sql.ip.03",
"level": "b",
"kind": "concept",
"q": "What is the difference between COUNT(*) and COUNT(column)?",
"answer": "COUNT star counts all rows in the result, including rows with NULL values. COUNT of a column counts only the rows where that column is not NULL. So if a table has 10 students and 2 have no phone number, COUNT star gives 10 and COUNT of phone gives 8. This is a common reason for totals that do not match.",
"points": [
"COUNT(*) counts rows",
"COUNT(col) skips NULLs",
"Example: 10 rows, 2 NULL gives 10 and 8",
"Mismatched totals often come from NULLs"
],
"follow": "What does COUNT(DISTINCT city) return?",
"mistake": "Thinking both always return the same number."
},
{
"id": "sql.ip.04",
"level": "b",
"kind": "concept",
"q": "How do you filter rows with a pattern, like names starting with 'A'?",
"answer": "I use LIKE in the WHERE clause. The percent sign matches any number of characters and the underscore matches exactly one. So name LIKE 'A%' finds names starting with A, and name LIKE '%a' finds names ending with a. Text values go in single quotes. Case rules depend on the database: in PostgreSQL LIKE is case sensitive and ILIKE ignores case, while in SQLite LIKE ignores case for English letters by default.",
"points": [
"LIKE with wildcards",
"% means any number of characters",
"_ means one character",
"Strings use single quotes",
"Case rules depend on the database (PostgreSQL vs SQLite)"
],
"follow": "How do you match a name that contains a percent sign?",
"mistake": "Using = with a percent sign, like name = 'A%', which only matches that exact text."
},
{
"id": "sql.ip.05",
"level": "b",
"kind": "concept",
"q": "Is the order of rows guaranteed if you do not use ORDER BY?",
"answer": "No. Without ORDER BY a database may return rows in any order, and that order can change after updates or on a different server. If the order matters, like top scorers first, I must write ORDER BY. By default it sorts ascending, and I add DESC for highest first. I can sort by several columns separated by commas.",
"points": [
"No order without ORDER BY",
"Default is ASC",
"DESC for largest first",
"Multiple sort columns allowed"
],
"follow": "How do you sort by city, then by marks highest first?",
"mistake": "Assuming the rows always come back in the order they were inserted."
},
{
"id": "sql.ip.06",
"level": "b",
"kind": "concept",
"q": "How do you check for missing values in SQL?",
"answer": "A missing value is NULL, which means unknown. We cannot test it with an equals sign, because comparing anything with NULL gives unknown, not true. We write IS NULL to find missing values and IS NOT NULL to find present ones. For example, WHERE phone IS NULL finds students without a phone number.",
"points": [
"NULL means unknown",
"= NULL never matches",
"Use IS NULL / IS NOT NULL",
"Example: WHERE phone IS NULL"
],
"follow": "What does NULL + 5 give?",
"mistake": "Writing WHERE phone = NULL and wondering why nothing comes back."
},
{
"id": "sql.ip.07",
"level": "b",
"kind": "scenario",
"q": "Your manager asks for the five highest-paid employees. How do you write the query?",
"answer": "I select the columns I need from the employees table, sort by salary in descending order, and limit the result to five rows. In PostgreSQL, MySQL and SQLite that is ORDER BY salary DESC LIMIT 5. In SQL Server the keyword is TOP instead. I also think about ties, because two people may have the same fifth salary.",
"points": [
"ORDER BY salary DESC",
"LIMIT 5 (TOP in SQL Server)",
"Name only needed columns",
"Think about ties"
],
"follow": "How would you handle two people with the same fifth-highest salary?",
"mistake": "Using LIMIT 5 without ORDER BY and getting any five rows."
},
{
"id": "sql.ip.08",
"level": "b",
"kind": "scenario",
"q": "A report must list students from Guntur or Pune who scored above 60. Your query WHERE city = 'Guntur' OR city = 'Pune' AND marks > 60 also shows Guntur students with low marks. What is wrong?",
"answer": "AND is applied before OR, so the database reads it as city is Guntur, or city is Pune with marks above 60. That is why every Guntur student appears, even with low marks. I fix it with brackets: WHERE (city = 'Guntur' OR city = 'Pune') AND marks > 60. Another clean way is city IN ('Guntur', 'Pune'). I always use brackets when I mix AND and OR.",
"points": [
"AND is evaluated before OR",
"The query groups the conditions wrongly",
"Use brackets around the OR part",
"IN is a cleaner alternative",
"Always bracket mixed AND/OR"
],
"follow": "How would you test the fixed query to be sure it is right?",
"mistake": "Thinking SQL reads conditions strictly from left to right."
},
{
"id": "sql.ip.09",
"level": "b",
"kind": "code",
"q": "A students table has 4 rows, and the city is NULL for one of them. What does this query return?",
"code": "SELECT COUNT(*), COUNT(city)\nFROM students;",
"lang": "sql",
"answer": "It returns 4 and 3. COUNT star counts all four rows. COUNT of city counts only rows where city is not NULL, so it skips the one missing city and gives three. Two numbers come back in one row because there are two aggregate expressions. This is why a count of a column can be smaller than the count of rows when the column has missing values, and why I always check for NULL first.",
"points": [
"COUNT(*) counts all rows",
"COUNT(city) ignores NULL",
"Two aggregates, one row"
],
"follow": "How would you count the rows where city is missing?",
"mistake": "Answering 4 and 4."
},
{
"id": "sql.ip.10",
"level": "b",
"kind": "code",
"q": "Explain what this query returns.",
"code": "SELECT name\nFROM students\nWHERE marks >= 60\nORDER BY marks DESC\nLIMIT 2;",
"lang": "sql",
"answer": "It returns the names of students who scored 60 or more. The rows are sorted by marks from highest to lowest, and only the top two names are shown. WHERE filters the rows first, then ORDER BY sorts what is left, and LIMIT cuts the result to two rows. So it gives the two best students among those who scored at least 60. If fewer than two students qualify, it simply returns fewer rows, and the result is never padded.",
"points": [
"WHERE filters first",
"ORDER BY sorts the remaining rows",
"DESC is highest first",
"LIMIT 2 keeps two rows"
],
"follow": "What if three students share the highest mark?",
"mistake": "Thinking LIMIT is applied before WHERE."
},
{
"id": "sql.ip.11",
"level": "i",
"kind": "concept",
"q": "What is the difference between WHERE and HAVING?",
"answer": "WHERE filters individual rows before grouping. HAVING filters groups after GROUP BY and aggregation. So I use WHERE for conditions on a normal column, like city equals Guntur, and HAVING for conditions on an aggregate, like COUNT greater than five. WHERE is applied earlier, so it also reduces the work done by the database.",
"points": [
"WHERE filters rows before grouping",
"HAVING filters groups after aggregation",
"HAVING can use COUNT, SUM",
"WHERE cannot use aggregates"
],
"follow": "Can you use both in one query?",
"mistake": "Putting an aggregate like COUNT(*) > 5 inside WHERE."
},
{
"id": "sql.ip.12",
"level": "i",
"kind": "concept",
"q": "What is the difference between INNER JOIN and LEFT JOIN?",
"answer": "INNER JOIN returns only rows that have a match in both tables. LEFT JOIN returns all rows from the left table, and fills columns from the right table with NULL when there is no match. The ON clause states how rows match, like customer id. For example, customers LEFT JOIN orders shows every customer, even those who never ordered, while INNER JOIN shows only customers who ordered.",
"points": [
"INNER: only matching rows",
"LEFT: all left rows, NULL when no match",
"ON states the matching condition",
"Choose by whether unmatched rows matter"
],
"follow": "What does a FULL OUTER JOIN return?",
"mistake": "Saying LEFT JOIN and INNER JOIN give the same result."
},
{
"id": "sql.ip.13",
"level": "i",
"kind": "concept",
"q": "What is the difference between DELETE, TRUNCATE and DROP?",
"answer": "DELETE removes rows, and with a WHERE clause I can choose which ones. TRUNCATE removes all rows quickly but keeps the table structure. DROP removes the whole table, structure and data. Rollback rules depend on the database: in PostgreSQL TRUNCATE can be rolled back inside a transaction, but in MySQL it commits at once. Before a DELETE, I always write the WHERE and test it with a SELECT first.",
"points": [
"DELETE removes chosen rows",
"TRUNCATE empties the table, keeps structure",
"DROP removes the table itself",
"Rollback: PostgreSQL yes, MySQL no"
],
"follow": "How do you protect yourself before running a DELETE?",
"mistake": "Using DROP when you only wanted to remove the rows."
},
{
"id": "sql.ip.14",
"level": "i",
"kind": "scenario",
"q": "You need a list of customers who have never placed an order. How do you find them?",
"answer": "I use LEFT JOIN from customers to orders on the customer id, and then keep only the rows where the order id is NULL. That NULL means no matching order was found. Another way is WHERE NOT EXISTS with a subquery on orders. Both give the same answer. I prefer the LEFT JOIN for beginners because it is easy to read.",
"points": [
"LEFT JOIN customers to orders",
"Filter WHERE orders.id IS NULL",
"NOT EXISTS is an alternative",
"INNER JOIN cannot show unmatched rows"
],
"follow": "Why does NOT IN sometimes give wrong results with NULLs?",
"mistake": "Using INNER JOIN, which drops exactly the customers you want."
},
{
"id": "sql.ip.15",
"level": "i",
"kind": "scenario",
"q": "You ran UPDATE on a table and forgot the WHERE clause, so every row changed. What do you do?",
"answer": "I stay calm and stop running anything else. If I started a transaction and have not committed, I roll back. If it is already committed, I tell my senior and restore from a backup or use the database's point-in-time recovery. To avoid this, I write the WHERE first, test it with a SELECT, and run changes inside a transaction.",
"points": [
"Stop and tell the team",
"ROLLBACK if not committed",
"Restore from backup otherwise",
"Test with SELECT first",
"Use transactions"
],
"follow": "What does a transaction guarantee?",
"mistake": "Quietly trying to fix the data by hand and hiding the mistake."
},
{
"id": "sql.ip.16",
"level": "i",
"kind": "scenario",
"q": "After joining orders with order_items, your total revenue is doubled. What could be wrong?",
"answer": "This looks like a one-to-many join. One order has many items, so the order amount repeats on every item row, and summing it counts it several times. I would check the row count after the join. Then I either sum the item amounts, or aggregate the items first in a subquery and join that result, so each order appears once.",
"points": [
"One-to-many join repeats rows",
"Order-level amount counted several times",
"Compare row counts before and after",
"Aggregate before joining"
],
"follow": "How can COUNT(DISTINCT order_id) help here?",
"mistake": "Blaming the SUM function instead of checking the join."
},
{
"id": "sql.ip.17",
"level": "i",
"kind": "code",
"q": "Explain what this query does.",
"code": "SELECT customer_id, COUNT(*) AS n\nFROM orders\nWHERE status <> 'cancelled'\nGROUP BY customer_id\nHAVING COUNT(*) > 2;",
"lang": "sql",
"answer": "It groups the orders by customer id, counts the orders in each group, and keeps only customers with more than two orders. WHERE removed cancelled orders before grouping, and HAVING filtered the groups after counting. So the result is customers who have placed three or more orders that were not cancelled.",
"points": [
"WHERE filters rows first",
"GROUP BY makes one row per customer",
"COUNT(*) per group",
"HAVING filters the groups"
],
"follow": "Why can't we write COUNT(*) > 2 in the WHERE clause?",
"mistake": "Saying HAVING runs before GROUP BY."
},
{
"id": "sql.ip.18",
"level": "i",
"kind": "code",
"q": "Customers LEFT JOIN orders, but this query shows only customers who have orders. Why?",
"code": "SELECT c.name, o.id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.status = 'paid';",
"lang": "sql",
"answer": "The WHERE condition on the orders table removes the rows where orders columns are NULL, because NULL is never equal to 'paid'. So the unmatched customers disappear and the LEFT JOIN behaves like an INNER JOIN. To keep them, I move the condition into the ON clause, so it filters the orders before the join.",
"points": [
"WHERE runs after the join",
"NULL fails the condition",
"Result acts like INNER JOIN",
"Move the filter to ON"
],
"follow": "How would you write the corrected query?",
"mistake": "Thinking LEFT JOIN always keeps all left rows whatever the WHERE says."
},
{
"id": "sql.ip.19",
"level": "a",
"kind": "concept",
"q": "What is the difference between GROUP BY and a window function?",
"answer": "GROUP BY collapses rows, giving one row per group. A window function calculates over a set of related rows but keeps every original row. For example, SUM OVER partition by department shows each employee together with their department total. Window functions are good for ranking, running totals and comparing a row with the previous one.",
"points": [
"GROUP BY reduces rows",
"Window functions keep all rows",
"OVER with PARTITION BY and ORDER BY",
"Used for rank, running total, LAG"
],
"follow": "What is the difference between RANK and ROW_NUMBER?",
"mistake": "Saying window functions need GROUP BY to work."
},
{
"id": "sql.ip.20",
"level": "a",
"kind": "concept",
"q": "What is a CTE and why would you use one instead of a subquery?",
"answer": "A CTE, or common table expression, is a named temporary result defined with WITH at the top of a query. It exists only for that statement. It makes long queries easier to read because I can build the logic in steps and reuse the same result several times. A subquery can do the same, but nested ones are harder to follow. A recursive CTE can also walk a tree, like a manager chain.",
"points": [
"Defined with WITH",
"Temporary for one statement",
"Readable, step by step",
"Can be referenced more than once",
"Recursive CTEs exist"
],
"follow": "Is a CTE stored on disk like a table?",
"mistake": "Saying a CTE is a permanent table."
},
{
"id": "sql.ip.21",
"level": "a",
"kind": "concept",
"q": "What is a star schema, and what are fact and dimension tables?",
"answer": "A star schema is a design for analytics. In the centre is a fact table that holds measurable events, like sales with amount and quantity. Around it are dimension tables that describe them, like date, product and customer. The fact table links to each dimension by keys. It makes reporting queries simple and fast, with a few joins.",
"points": [
"Fact table: measures and keys",
"Dimension tables: descriptive attributes",
"Fact joins to dimensions by keys",
"Simple joins, fast reporting"
],
"follow": "How is a snowflake schema different?",
"mistake": "Putting descriptive text like product name in the fact table over and over."
},
{
"id": "sql.ip.22",
"level": "a",
"kind": "scenario",
"q": "A query on a table with millions of rows is slow. How do you investigate?",
"answer": "I run EXPLAIN to see the plan and check for a full table scan on the filter column. If the WHERE or JOIN column has no index, I can create one, because an index lets the database jump to rows. I also select fewer columns and avoid functions on the indexed column. I remember that too many indexes slow down inserts and updates.",
"points": [
"Use EXPLAIN to read the plan",
"Look for full table scans",
"Index the filter and join columns",
"Avoid wrapping indexed columns in functions",
"Indexes cost write speed"
],
"follow": "What is the difference between a clustered and a non-clustered index?",
"mistake": "Adding an index on every column to be safe."
},
{
"id": "sql.ip.23",
"level": "a",
"kind": "scenario",
"q": "You must show the latest order for each customer. How would you write it?",
"answer": "I would use a window function. In a CTE I number each customer's orders with ROW_NUMBER, partitioned by customer id and ordered by order date descending. Then in the outer query I keep only the rows where the number is 1. This gives exactly one row per customer. Plain GROUP BY with MAX date loses the other columns of that order.",
"points": [
"ROW_NUMBER() OVER (PARTITION BY customer ORDER BY date DESC)",
"Wrap in a CTE",
"Filter row number = 1",
"GROUP BY MAX loses other columns"
],
"follow": "What would you use if ties on the date should both be kept?",
"mistake": "Using GROUP BY customer_id and selecting other columns that are not grouped."
},
{
"id": "sql.ip.24",
"level": "a",
"kind": "code",
"q": "What does this query return?",
"code": "SELECT name, dept FROM (\n  SELECT name, dept,\n    ROW_NUMBER() OVER (PARTITION BY dept\n      ORDER BY salary DESC) AS rn\n  FROM emp) t\nWHERE rn = 1;",
"lang": "sql",
"answer": "It returns the highest-paid person in each department. ROW_NUMBER numbers the rows inside each department, starting from 1 for the highest salary, because of PARTITION BY dept and ORDER BY salary DESC. The outer query keeps only the rows with number 1. If two people share the top salary, only one of them is returned.",
"points": [
"PARTITION BY splits by department",
"ORDER BY salary DESC puts highest first",
"rn = 1 keeps the top row",
"Ties are cut off by ROW_NUMBER"
],
"follow": "How would you return both people if the top salary is tied?",
"mistake": "Thinking it returns every employee with a rank number."
}
];
