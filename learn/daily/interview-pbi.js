/* Kramavriddhi Learn Interview Prep: pbi (24 questions). English only. Reviewed on 2027-01-02. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["pbi"] = [
{
"id": "pbi.ip.01",
"level": "b",
"kind": "concept",
"q": "What are the main parts of Power BI?",
"answer": "Power BI Desktop is a Windows program where I connect to data, clean it, build the model and design the report. The Power BI service is the website where I publish, share and refresh reports. The mobile apps show them on a phone. Inside Desktop, I use Power Query to clean data and DAX for calculations. If the data is on the company network, a gateway connects it with the service. For example, I build in Desktop, publish to a workspace, and my manager reads the report on the phone.",
"points": [
"Desktop: build the report",
"Service: publish, share, refresh",
"Mobile apps: read on a phone",
"Power Query cleans, DAX calculates",
"Gateway for data on your own network"
],
"follow": "Which things can you do only in the service?",
"mistake": "Saying you share a report with the team from Desktop, without the service."
},
{
"id": "pbi.ip.02",
"level": "b",
"kind": "concept",
"q": "What is the difference between Import and DirectQuery?",
"answer": "With Import, Power BI copies the data into the model and keeps it compressed in memory. Reports are fast, but the data is only as new as the last refresh. With DirectQuery, the data stays in the source, and each visual sends a query to it. The numbers are current, but the report is only as fast as the source, and some features are limited. I start with Import. I choose DirectQuery when the data is too large to copy or must be almost live.",
"points": [
"Import: a copy in memory, fast",
"Import needs a refresh",
"DirectQuery: asks the source each time",
"DirectQuery for very large or live data"
],
"follow": "Can one model use both modes?",
"mistake": "Saying DirectQuery is always better because it is live."
},
{
"id": "pbi.ip.03",
"level": "b",
"kind": "concept",
"q": "What is the difference between a report and a dashboard in Power BI?",
"answer": "A report can have many pages with visuals that work together. I can filter, use slicers and drill down, and all visuals use one semantic model. A dashboard exists only in the Power BI service. It is a single page with tiles that are pinned from one or more reports, and it gives a quick overview. A click on a tile usually opens the report behind it. For example, a manager looks at the dashboard in the morning and opens the report only when a number looks strange.",
"points": [
"Report: many pages, filters, one model",
"Dashboard: one page of pinned tiles",
"Dashboards exist only in the service",
"A tile opens the report behind it"
],
"follow": "When would you build a dashboard instead of one more report page?",
"mistake": "Using the two words for the same thing."
},
{
"id": "pbi.ip.04",
"level": "b",
"kind": "concept",
"q": "When do you use Power Query, and when DAX?",
"answer": "Power Query cleans and shapes data before it is loaded: remove columns, change types, merge tables, replace errors. Its steps are written in the language M and run at each refresh. DAX works on the loaded model. It calculates results such as total sales or growth for the filters that the user chooses. My rule is to prepare rows and columns in Power Query or in the source, and to use DAX measures for the calculations. For example, I split a full name in Power Query, but I calculate profit percent in DAX.",
"points": [
"Power Query: clean before the load (M)",
"It runs at each refresh",
"DAX: calculate after the load",
"DAX reacts to the filters of the user"
],
"follow": "What is query folding?",
"mistake": "Cleaning bad data with long DAX formulas."
},
{
"id": "pbi.ip.05",
"level": "b",
"kind": "concept",
"q": "In Power Query, what is the difference between Merge and Append?",
"answer": "Append puts rows under each other. I use it when two tables have the same columns, like the sales of January and the sales of February. Merge puts columns next to each other and works like a join in SQL. I choose a matching column, such as customer id, and bring the city from the customer table into the sales table. I also choose the join kind; the default is left outer, which keeps all rows of the first table. After a merge I check the number of rows.",
"points": [
"Append: more rows, same columns",
"Merge: more columns, like a SQL join",
"Merge needs a matching column",
"Default join: left outer",
"Check the row count afterwards"
],
"follow": "Why can a merge give you more rows than before?",
"mistake": "Using Merge to put the files of twelve months together."
},
{
"id": "pbi.ip.06",
"level": "b",
"kind": "concept",
"q": "What is the difference between a slicer and the Filters pane?",
"answer": "A slicer is a visual on the page. Every reader sees it and can choose, for example, a year or a region. The Filters pane is at the side and has three levels: this visual, this page and all pages. I use a slicer for choices that readers make often, and the pane for filters that should always be active, like leaving out test orders. I can lock or hide a filter in the pane. But hiding a filter does not protect data; for that I need row-level security.",
"points": [
"Slicer: a visible choice on the page",
"Filters pane: visual, page, all pages",
"Filters can be locked or hidden",
"Hiding a filter is not security"
],
"follow": "How do you make one slicer work on several pages?",
"mistake": "Hiding a filter and thinking that the data is now protected."
},
{
"id": "pbi.ip.07",
"level": "b",
"kind": "scenario",
"q": "After loading an Excel file, you cannot sum the Amount column. What do you check?",
"answer": "Most likely the column was loaded as text. I open Power Query and look at the small icon in the column header: ABC means text, and 123 or 1.2 means a number. I change the type to a number. If errors appear, some cells contain letters, spaces or a currency sign, so I clean them first and then change the type. I also check the decimal sign. If the file writes 1.234,50, I change the type with the right locale. After Close and Apply, the column can be summed.",
"points": [
"The column type is probably text",
"Look at the icon in Power Query",
"Clean the cells, then change the type",
"The locale decides comma or point"
],
"follow": "Why is a fixed decimal number a good type for money?",
"mistake": "Removing all rows with errors without looking at them."
},
{
"id": "pbi.ip.08",
"level": "b",
"kind": "scenario",
"q": "A manager wants to see at a glance how sales are going. Which visuals do you choose for the page?",
"answer": "First I ask which questions the page must answer. For the main number I use a card, for example sales this month compared with the target. For the change over time I use a line chart by month. To compare regions or products I use a bar chart, sorted from large to small. One or two slicers, like year and region, are enough. I avoid pie charts with many slices and too many colours, and I put the most important number at the top left.",
"points": [
"Ask for the questions first",
"A card for the main number",
"Lines for time, bars to compare",
"Few slicers, few colours"
],
"follow": "When is a table better than a chart?",
"mistake": "Putting fifteen visuals on one page because the data is there."
},
{
"id": "pbi.ip.09",
"level": "b",
"kind": "code",
"q": "What does this DAX measure calculate, and why does it use DIVIDE?",
"code": "Profit % =\nDIVIDE(\n    SUM(Sales[Profit]),\n    SUM(Sales[Amount])\n)",
"lang": "text",
"answer": "It divides the total profit by the total sales, so it shows how much of the sales is profit. Because it is a measure, it is calculated again for each row or bar of a visual, for example for each region, and also for the total. DIVIDE is safer than the slash sign. If the sales are zero or empty, it returns a blank instead of a strange value like infinity. A third argument can give another result, such as 0. I format the measure as a percentage.",
"points": [
"Total profit divided by total sales",
"Calculated again for every filter",
"DIVIDE gives a blank when dividing by zero",
"A third argument changes that result"
],
"follow": "Why should you not add up the percentages of single rows?",
"mistake": "Calculating a percentage in each row and then summing it."
},
{
"id": "pbi.ip.10",
"level": "b",
"kind": "code",
"q": "What does this Power Query step do?",
"code": "= Table.SelectRows(\n    Source,\n    each [Amount] > 0\n      and [Country] = \"India\"\n)",
"lang": "text",
"answer": "It is a filter step, written in the language M. From the table Source it keeps only the rows where Amount is greater than zero and Country is India. The other rows are not loaded into the model. The word each means that the condition is tested for every row. I do not have to type this step: when I filter with the arrow in a column header, Power Query writes it for me. M is case sensitive, so india in small letters would not match.",
"points": [
"Keeps only the matching rows",
"each = test every row",
"Also made by clicking the filter arrow",
"Text comparison is case sensitive"
],
"follow": "Can a report reader switch this filter off?",
"mistake": "Thinking it deletes the rows in the source file."
},
{
"id": "pbi.ip.11",
"level": "i",
"kind": "concept",
"q": "When do you create a calculated column, and when a measure?",
"answer": "A calculated column is worked out for each row at refresh and stored in the model, so it needs memory. I use it when I want to group, sort or filter by the result, for example an age group. A measure is calculated when a visual needs it, for the filters that are active now, and it is not stored. I use it for totals, averages and ratios, such as total sales or profit percent. If I can make the column in Power Query or in the source, I prefer that.",
"points": [
"Column: per row, stored at refresh",
"Measure: calculated when needed",
"Column to group, sort or filter",
"Measure for totals and ratios"
],
"follow": "Can you put a measure into a slicer?",
"mistake": "Building totals and percentages as calculated columns."
},
{
"id": "pbi.ip.12",
"level": "i",
"kind": "concept",
"q": "Why is a star schema recommended for a Power BI model?",
"answer": "In a star schema, a fact table with the events, like sales, is in the middle, and dimension tables like date, product and customer are around it. Each dimension has a one-to-many relationship to the fact table, and filters go from the dimension to the facts. The model is small and fast, and the DAX stays simple. With one very wide table, or with tables that are connected in circles, totals become unclear. I use filters in both directions only when there is no other way.",
"points": [
"Facts in the middle, dimensions around",
"One-to-many, filters in one direction",
"Faster model, simpler DAX",
"Avoid filters in both directions"
],
"follow": "What do you do when two fact tables need the same date table?",
"mistake": "Loading everything as one very wide table."
},
{
"id": "pbi.ip.13",
"level": "i",
"kind": "concept",
"q": "What are row context and filter context in DAX?",
"answer": "Row context means that the formula works on one row at a time. It exists in a calculated column and inside functions such as SUMX. Filter context is the set of filters that is active when a measure is calculated. They come from slicers, from the Filters pane, and from the row and column of a matrix. CALCULATE can change the filter context, for example to show only the sales of one region. That is why the same measure gives a different number in every cell of a matrix.",
"points": [
"Row context: one row at a time",
"In calculated columns and SUMX",
"Filter context: the active filters",
"CALCULATE changes the filter context"
],
"follow": "What does SUMX do differently from SUM?",
"mistake": "Thinking a measure always knows its current row."
},
{
"id": "pbi.ip.14",
"level": "i",
"kind": "scenario",
"q": "Each regional manager must see only the sales of their own region. How do you build this?",
"answer": "I use row-level security. In Power BI Desktop I create a role with a DAX filter on the region table. For a few regions, I can make one role for each. For many managers, I use one dynamic role: a table connects email addresses with regions, and the filter compares the email with USERPRINCIPALNAME. I test it with View as. After publishing, I add the people to the role in the service. They get only read access, because the filter does not apply to people who can edit in the workspace.",
"points": [
"Row-level security with roles",
"Dynamic role: USERPRINCIPALNAME",
"Test with View as",
"Add the people in the service",
"Applies to readers, not to editors"
],
"follow": "What does a reader see who is in no role?",
"mistake": "Making one copy of the report for every region."
},
{
"id": "pbi.ip.15",
"level": "i",
"kind": "scenario",
"q": "A published report still shows last week's numbers. How do you find the reason?",
"answer": "I open the refresh history of the semantic model in the service. If there was no refresh, no schedule is set, or Power BI switched it off after several failures. If the refresh failed, I read the error. Typical reasons are an expired password, a gateway that is offline, or a column that was renamed in the source. If all refreshes were fine, I check the source itself and the filters in the report. After the fix I refresh once by hand, and I check who gets the mail about failed refreshes.",
"points": [
"Look at the refresh history",
"Schedule missing or switched off",
"Password, gateway or renamed column",
"Refresh by hand, check who gets the alerts"
],
"follow": "When do you need an on-premises data gateway?",
"mistake": "Publishing the report again every morning instead of finding the cause."
},
{
"id": "pbi.ip.16",
"level": "i",
"kind": "scenario",
"q": "In a table visual, the Profit % of each product is right, but the total row shows 340%. What is wrong?",
"answer": "The total adds up the percentages of the single products, and that makes no sense. It happens when Profit % is a calculated column and the visual sums it. I remove the column and write a measure that divides the total profit by the total sales with DIVIDE. A measure is calculated again for the total row, over all products together, so it shows the right percentage. In general, ratios should be measures, because percentages of single rows cannot be added up.",
"points": [
"The total sums the row percentages",
"Cause: a calculated column with Sum",
"Use a measure with DIVIDE",
"A measure is calculated again for the total"
],
"follow": "Would the average of the row percentages be right?",
"mistake": "Hiding the total row instead of fixing the formula."
},
{
"id": "pbi.ip.17",
"level": "i",
"kind": "code",
"q": "You put this DAX measure into a table next to the region names. What does each row show?",
"code": "South Sales =\nCALCULATE(\n    [Total Sales],\n    Region[Name] = \"South\"\n)",
"lang": "text",
"answer": "Every row shows the same number: the sales of South. CALCULATE changes the filters before it calculates Total Sales. The new filter on the region name replaces the filter that comes from the row, so the row North also shows the sales of South. Filters on other columns, like the year from a slicer, stay active. If I want the value only in the South row and blanks in the others, I put the condition inside KEEPFILTERS.",
"points": [
"CALCULATE changes the filters",
"It replaces a filter on the same column",
"Filters on other columns stay active",
"KEEPFILTERS keeps the row filter too"
],
"follow": "How would you calculate the share of South in all sales?",
"mistake": "Expecting each row to show the sales of its own region."
},
{
"id": "pbi.ip.18",
"level": "i",
"kind": "code",
"q": "What does this DAX measure show, and what does the model need for it?",
"code": "Sales LY =\nCALCULATE(\n    [Total Sales],\n    SAMEPERIODLASTYEAR(\n        'Date'[Date])\n)",
"lang": "text",
"answer": "It shows the sales of the same period one year earlier. If a visual shows March 2026, the measure calculates March 2025. SAMEPERIODLASTYEAR moves the dates back by one year, and CALCULATE uses them as the new filter. For this I need a separate date table with every day and no gaps. I mark it as a date table and connect it to the sales table. In the visual I use the year and the month of the date table, not of the sales table.",
"points": [
"Same period, one year back",
"CALCULATE uses the moved dates as filter",
"Needs a marked date table without gaps",
"Use its columns in the visuals"
],
"follow": "How do you calculate the growth in percent from this?",
"mistake": "Using the order date of the sales table, where days are missing."
},
{
"id": "pbi.ip.19",
"level": "a",
"kind": "concept",
"q": "Compare Direct Lake with Import and DirectQuery.",
"answer": "Import copies data into the model. It is fast, but it needs a refresh. DirectQuery asks the source for each visual. It is current, but often slower. Direct Lake is a storage mode in Microsoft Fabric. It reads the Delta tables in OneLake and loads only the needed columns into memory. So it can be nearly as fast as Import, without copying all the data at each refresh. It needs a Fabric capacity and well-prepared Delta tables. I choose it when large tables are already in Fabric.",
"points": [
"Import: a copy, fast, needs a refresh",
"DirectQuery: live, depends on the source",
"Direct Lake: reads Delta tables in OneLake",
"Needs Fabric and well-prepared tables"
],
"follow": "In Direct Lake on SQL, why can a query fall back to DirectQuery?",
"mistake": "Saying Direct Lake works with any database."
},
{
"id": "pbi.ip.20",
"level": "a",
"kind": "concept",
"q": "How do you bring a Power BI report from development to production safely?",
"answer": "I never change the live report directly. I use separate workspaces for development, test and production. A deployment pipeline copies the content from one stage to the next, and rules can set another data source for each stage. I save my work as a Power BI project, with the ending .pbip, so that the model and the report are text files. Then I can keep them in Git and review changes. In the test stage, somebody compares the numbers. Readers get access only to production, usually through an app.",
"points": [
"Separate workspaces for each stage",
"Deployment pipeline with rules",
".pbip files in Git for reviews",
"Readers see only production"
],
"follow": "What can a deployment rule change?",
"mistake": "Editing the live report in the browser while people use it."
},
{
"id": "pbi.ip.21",
"level": "a",
"kind": "concept",
"q": "Which workspace roles are there, and why does row-level security not limit a Contributor?",
"answer": "There are four roles. An Admin manages everything, also the people. A Member can share content and add other people with lower roles. A Contributor can create and change content. A Viewer can only look at it. Row-level security limits only people who have read access. Anyone who can edit the model can also see its data, so the filter does not apply to Admins, Members and Contributors. Readers should therefore be Viewers or use an app, and only developers get a higher role.",
"points": [
"Admin, Member, Contributor, Viewer",
"RLS limits only people with read access",
"People who can edit see all rows",
"Readers: Viewer role or an app"
],
"follow": "How do you test what a certain reader will see?",
"mistake": "Making everybody a Contributor so that nobody is blocked."
},
{
"id": "pbi.ip.22",
"level": "a",
"kind": "scenario",
"q": "One report page needs 20 seconds to open. How do you make it faster?",
"answer": "I measure first. In Power BI Desktop I record the page with Performance analyzer. It shows which visual is slow, and whether the time goes into the DAX query or into the display. Then I reduce: fewer visuals on the page, no table with thousands of rows, fewer slicers. If a measure is slow, I simplify it, for example with variables. I also check the model: a star schema, only the needed columns, no filters in both directions. With DirectQuery, I also look at the source, for example at missing indexes.",
"points": [
"Performance analyzer shows the slow part",
"Fewer visuals on the page",
"Simplify slow measures",
"Star schema, only needed columns",
"DirectQuery: tune the source too"
],
"follow": "How do variables make a measure faster?",
"mistake": "Guessing and changing five things at the same time."
},
{
"id": "pbi.ip.23",
"level": "a",
"kind": "scenario",
"q": "Your Import model has become very large, and the refresh takes hours. What do you do?",
"answer": "I first remove what nobody uses. Columns with many different values need the most memory, for example a time with seconds or a long comment. I load only the years that people need. Then I set up incremental refresh, so that only the latest days are loaded again and the older partitions stay. For this, the filter on the date should fold, which means that the source does the filtering. For very large details, I can leave them in DirectQuery and add a small aggregation table for the totals.",
"points": [
"Remove unused and high-variety columns",
"Load only the years that are needed",
"Incremental refresh for the latest days",
"The date filter should fold to the source",
"Aggregation table for very large details"
],
"follow": "Which two parameters does incremental refresh need?",
"mistake": "Buying a bigger capacity before cleaning up the model."
},
{
"id": "pbi.ip.24",
"level": "a",
"kind": "code",
"q": "Explain this DAX measure. What does it show when there were no sales last year?",
"code": "Growth % =\nVAR Cur = [Total Sales]\nVAR Prev = [Sales LY]\nRETURN\n    DIVIDE(Cur - Prev, Prev)",
"lang": "text",
"answer": "It calculates the growth compared with last year. The variables hold the sales of this year and of last year. RETURN gives the result: the difference divided by last year. Each variable is calculated only once and has a clear name, so the measure is easier to read and often faster. If there were no sales last year, Prev is blank, and DIVIDE returns a blank. The visual then stays empty instead of showing infinity. I format the measure as a percentage.",
"points": [
"VAR stores a value, RETURN gives the result",
"Difference divided by last year",
"Calculated once, easier to read",
"No sales last year: blank"
],
"follow": "Does the value of a variable change inside CALCULATE?",
"mistake": "Thinking a variable changes its value later in the measure."
}
];
