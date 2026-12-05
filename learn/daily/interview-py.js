/* Kramavriddhi Learn Interview Prep: py (24 questions). English only. Reviewed on 2026-12-05. Ids never change (progress is saved by id). Built by learn/_src/iv_build.py. */
window.KV_IV = window.KV_IV || {};
window.KV_IV["py"] = [
{
"id": "py.ip.01",
"level": "b",
"kind": "concept",
"q": "What is a variable in Python?",
"answer": "A variable is a name that points to a value stored in memory. We create it by assigning with the equals sign, and Python works out the type by itself. We can point the same name to a new value later. For example, age = 21 creates a name age that refers to the number 21. Later I can write age = 22, and the name now refers to 22.",
"points": [
"A name that refers to a value",
"Created by assignment, no declaration needed",
"Type comes from the value",
"Can be reassigned later"
],
"follow": "Can one variable hold a number first and then a string?",
"mistake": "Saying a variable is a box with a fixed type like in some other languages."
},
{
"id": "py.ip.02",
"level": "b",
"kind": "concept",
"q": "What is the difference between = and == in Python?",
"answer": "A single equals sign assigns a value to a name. A double equals sign compares two values and gives True or False. We use assignment to store data and comparison inside conditions. For example, marks = 60 stores 60 in marks, while marks == 60 asks whether marks is equal to 60. Writing a single equals sign inside an if condition is a syntax error.",
"points": [
"= assigns",
"== compares and returns True or False",
"Comparison is used in if and while",
"Single = in a condition gives a syntax error"
],
"follow": "What does the != operator do?",
"mistake": "Thinking both mean the same thing and can be swapped."
},
{
"id": "py.ip.03",
"level": "b",
"kind": "code",
"q": "What does this code print?",
"code": "print(10 // 3, 10 % 3, 10 / 4)",
"lang": "python",
"answer": "It prints 3 1 2.5. Double slash is floor division, so ten divided by three gives 3 and drops the decimal part. Percent is the remainder, so ten divided by three leaves 1. A single slash is true division and always gives a float, so ten divided by four gives 2.5. print shows the three values separated by spaces.",
"points": [
"// is floor division",
"% is remainder",
"/ always gives a float",
"print separates values with a space"
],
"follow": "What would -7 // 2 give?",
"mistake": "Expecting 3.33 from 10 // 3, forgetting that // drops the decimal part."
},
{
"id": "py.ip.04",
"level": "b",
"kind": "concept",
"q": "What is the difference between a list and a dictionary?",
"answer": "A list keeps items in order and we reach them by position, starting from zero. A dictionary stores key and value pairs and we reach a value by its key. Keys must be unique and of a type that cannot change, like a string or a number. Use a list for a sequence like marks of students. Use a dictionary when each value has a label, like name, age and city of one student.",
"points": [
"List is ordered, accessed by index",
"Dictionary maps keys to values",
"Keys must be unique and hashable",
"Pick by how you will look the data up"
],
"follow": "What happens if you read a dictionary key that does not exist?",
"mistake": "Saying dictionaries have no order at all; since Python 3.7 they keep insertion order."
},
{
"id": "py.ip.05",
"level": "b",
"kind": "scenario",
"q": "A user types their age with input(), and your program crashes when you write age + 1. What is wrong and how do you fix it?",
"answer": "The function input always returns a string, even if the user types digits. Adding a number to a string raises a TypeError. I would convert it first with int, for example age = int(input()). Then age + 1 works. If the user might type letters, I would wrap the conversion in try and except for ValueError and ask again.",
"points": [
"input() returns a string",
"String plus int gives TypeError",
"Convert with int()",
"Handle bad input with try/except ValueError"
],
"follow": "How would you ask the user again until they enter a valid number?",
"mistake": "Blaming the user's typing instead of converting the type."
},
{
"id": "py.ip.06",
"level": "b",
"kind": "concept",
"q": "Why are strings called immutable in Python?",
"answer": "Immutable means a string cannot be changed after it is created. Methods like upper or replace do not edit the original; they return a new string. So if I write name.upper() and do not store the result, nothing changes. I must write name = name.upper() to keep it. Lists, in contrast, can be changed in place.",
"points": [
"Strings cannot be modified in place",
"Methods return a new string",
"Store the result in a name",
"Lists are mutable"
],
"follow": "What happens if you try text[0] = 'A' on a string?",
"mistake": "Calling name.upper() and expecting name itself to change."
},
{
"id": "py.ip.07",
"level": "b",
"kind": "code",
"q": "What does this code print?",
"code": "nums = [1, 2, 3, 4, 5]\nprint(nums[1:4])",
"lang": "python",
"answer": "It prints [2, 3, 4]. Slicing uses start and stop positions, and the stop position is not included. Positions start from zero, so position 1 is the number 2 and position 3 is the number 4. The slice stops before position 4. The result is a new list, and the original list is not changed.",
"points": [
"Index starts at 0",
"Start is included, stop is excluded",
"Slice returns a new list",
"Original list is unchanged"
],
"follow": "How do you get the last two items using a negative index?",
"mistake": "Thinking the slice includes position 4 and printing [2, 3, 4, 5]."
},
{
"id": "py.ip.08",
"level": "b",
"kind": "concept",
"q": "When would you use a for loop and when a while loop?",
"answer": "Use a for loop when you know what you are looping over, like each item in a list or a range of numbers. Use a while loop when you repeat until a condition changes and you do not know how many times. For example, a for loop prints each student's name, while a while loop keeps asking for a password until it is correct.",
"points": [
"for iterates over a sequence",
"while repeats while a condition is True",
"Use while when count is unknown",
"while needs something that changes the condition"
],
"follow": "How do you stop a loop early?",
"mistake": "Using while for everything and forgetting to update the condition."
},
{
"id": "py.ip.09",
"level": "b",
"kind": "scenario",
"q": "Your while loop runs forever and the program hangs. What do you check?",
"answer": "First I stop it with Control plus C. Then I check whether the condition can ever become False. Most often I forgot to change the variable inside the loop, for example I never add one to the counter. I would print the variable inside the loop to see how it changes, and fix the update line. A break statement can also exit when needed.",
"points": [
"Stop with Ctrl+C",
"Check the loop condition",
"Make sure the variable is updated inside the loop",
"Print to debug",
"break can exit the loop"
],
"follow": "What is the difference between break and continue?",
"mistake": "Rerunning the program again and again without finding the missing update."
},
{
"id": "py.ip.10",
"level": "b",
"kind": "concept",
"q": "What is the difference between print and return in a function?",
"answer": "Print shows a value on the screen, but the function gives nothing back to the caller. Return sends a value back so the caller can store or use it. If a function has no return, it gives back None. For example, a function that adds two numbers should return the sum, so I can use it later in other calculations.",
"points": [
"print only displays",
"return gives a value back",
"No return means None",
"Returned values can be reused"
],
"follow": "What does a function return if it has no return statement?",
"mistake": "Using print inside the function and then trying to store the result in a variable."
},
{
"id": "py.ip.11",
"level": "i",
"kind": "concept",
"q": "What is the difference between a list, a tuple and a set?",
"answer": "A list is ordered and can be changed. A tuple is ordered but cannot be changed after creation. A set is unordered, has no index, keeps only unique items and is fast for membership checks. I use a list for a changing collection, a tuple for fixed data like a latitude and longitude pair, and a set to remove duplicates, for example from a list of email addresses.",
"points": [
"List: ordered and mutable",
"Tuple: ordered and immutable",
"Set: unique items, no index",
"Set is good for removing duplicates"
],
"follow": "Can a list be a key in a dictionary? Why not?",
"mistake": "Saying a set keeps the original order of items."
},
{
"id": "py.ip.12",
"level": "i",
"kind": "concept",
"q": "Why should you catch a specific exception instead of a bare except?",
"answer": "A bare except catches every error, including ones you did not expect like a typing mistake or a keyboard interrupt, and hides real bugs. Catching a specific type like ValueError or FileNotFoundError handles only the problem you planned for. Other errors still show up so you can fix them. I also keep the try block small so I know which line failed.",
"points": [
"Specific exceptions handle known problems",
"Bare except hides real bugs",
"Unexpected errors should still surface",
"Keep the try block small"
],
"follow": "What does the finally block do?",
"mistake": "Writing except: pass to make the error message go away."
},
{
"id": "py.ip.13",
"level": "i",
"kind": "concept",
"q": "What are *args and **kwargs in a function?",
"answer": "Star args collects extra positional arguments into a tuple. Double star kwargs collects extra keyword arguments into a dictionary. They let a function accept a flexible number of inputs. For example, def total(*args) can add any count of numbers, and def show(**kwargs) can print any name and value pairs. The names args and kwargs are only a convention.",
"points": [
"*args gives a tuple",
"**kwargs gives a dictionary",
"Flexible number of arguments",
"Names are convention, the stars matter"
],
"follow": "In what order must normal, *args and keyword arguments appear?",
"mistake": "Thinking args and kwargs are special reserved words."
},
{
"id": "py.ip.14",
"level": "i",
"kind": "scenario",
"q": "You run a teammate's project and get ModuleNotFoundError for a package. What do you do?",
"answer": "That means the package is not installed in the Python I am using. I would first check I am inside the right virtual environment. Then I install what the project needs with pip, ideally from its requirements file using pip install -r requirements.txt. I do not install into the system Python. If the name is still missing, I check for a spelling mistake in the import.",
"points": [
"Package is not installed in this environment",
"Activate the project's virtual environment",
"pip install -r requirements.txt",
"Check spelling of the import"
],
"follow": "Why do we use a separate virtual environment for each project?",
"mistake": "Installing everything into the global Python and breaking other projects."
},
{
"id": "py.ip.15",
"level": "i",
"kind": "scenario",
"q": "You read a JSON response and the key 'city' is sometimes missing, so your code crashes with KeyError. How do you handle it?",
"answer": "I would use the get method on the dictionary, because get returns None, or a default I choose, instead of raising an error. For example, data.get('city', 'Unknown'). Another option is checking with the in keyword before reading, or using try and except KeyError. I prefer get for optional fields because the code stays short and clear.",
"points": [
"dict.get() returns a default",
"'key' in data checks first",
"try/except KeyError also works",
"Use get for optional fields"
],
"follow": "How do you load JSON text into a Python dictionary?",
"mistake": "Using square brackets and assuming every key is always present."
},
{
"id": "py.ip.16",
"level": "i",
"kind": "scenario",
"q": "You open a file to read it, but sometimes your program forgets to close it when an error happens. How do you make this safe?",
"answer": "I use the with statement, as in with open('data.txt') as f. When the block ends, Python closes the file automatically, even if an error happens inside. This avoids leaked file handles and half written data. I also handle FileNotFoundError with try and except in case the file is missing, and I pass the encoding when reading text.",
"points": [
"with closes the file automatically",
"Works even when an error occurs",
"Avoids leaked file handles",
"Handle FileNotFoundError separately"
],
"follow": "What is the difference between opening a file with mode 'w' and mode 'a'?",
"mistake": "Calling close manually and skipping it when an error occurs earlier."
},
{
"id": "py.ip.17",
"level": "i",
"kind": "code",
"q": "What does this code print, and what is the problem with it?",
"code": "def add(x, items=[]):\n    items.append(x)\n    return items\nprint(add(1))\nprint(add(2))",
"lang": "python",
"answer": "It prints [1] and then [1, 2]. The default list is created once when the function is defined, not on every call, so both calls share the same list. That is a surprising bug. The safe pattern is to use None as the default and create a new list inside the function when the value is None.",
"points": [
"Default values are evaluated once",
"The list is shared between calls",
"Use None as default",
"Create the list inside the function"
],
"follow": "Is the same problem possible with a default of 0 or a string?",
"mistake": "Expecting [1] both times because each call looks independent."
},
{
"id": "py.ip.18",
"level": "i",
"kind": "code",
"q": "What does this list comprehension print?",
"code": "print([x * x for x in range(6) if x % 2 == 0])",
"lang": "python",
"answer": "It prints [0, 4, 16]. The comprehension loops over numbers zero to five, keeps only the even ones because of the if condition, and squares each one. The even numbers are 0, 2 and 4, and their squares are 0, 4 and 16. A comprehension is a short way to write a loop that builds a list.",
"points": [
"range(6) gives 0 to 5",
"if filters items",
"Expression on the left builds each value",
"Same as a for loop with append"
],
"follow": "How would you write the same thing with a normal for loop?",
"mistake": "Printing the squares of all numbers, forgetting the if filter."
},
{
"id": "py.ip.19",
"level": "a",
"kind": "concept",
"q": "What is a generator and how is it different from a list?",
"answer": "A generator is a function that uses yield to produce values one at a time, only when asked. A list builds all values in memory at once. A generator is lazy, so it uses very little memory and suits big files or endless streams. The drawback is that you can loop over it only once. For example, reading a huge log file line by line.",
"points": [
"yield produces values lazily",
"Uses little memory",
"Can be iterated only once",
"Good for large or endless data"
],
"follow": "How do you make a generator expression?",
"mistake": "Thinking a generator stores all values and can be reused many times."
},
{
"id": "py.ip.20",
"level": "a",
"kind": "concept",
"q": "What is a decorator in Python?",
"answer": "A decorator is a function that takes another function and returns a new function that adds behaviour around it. We apply it with the at sign above the function definition. It lets us add things like logging, timing or access checks without changing the original code. For example, a timer decorator can measure how long any function takes.",
"points": [
"Wraps a function to add behaviour",
"Written with @name above def",
"Does not change original code",
"Common uses: logging, timing, auth"
],
"follow": "Why is functools.wraps used inside a decorator?",
"mistake": "Saying a decorator changes the source code of the function permanently."
},
{
"id": "py.ip.21",
"level": "a",
"kind": "concept",
"q": "Do type hints stop you from passing the wrong type at runtime?",
"answer": "No. Type hints are notes for people and tools. Python does not check them while the program runs. A separate tool like mypy, or an editor, reads them and warns about mistakes before you run the code. For example, def add(a: int, b: int) -> int still runs if I pass strings. Hints make code easier to read and maintain.",
"points": [
"Not enforced at runtime",
"Checked by tools like mypy and editors",
"Improve readability",
"Optional to use"
],
"follow": "What does Optional[str] or str | None mean?",
"mistake": "Believing that Python raises an error when the wrong type is passed."
},
{
"id": "py.ip.22",
"level": "a",
"kind": "scenario",
"q": "You wrote a function that calculates a discount. How would you test it with pytest?",
"answer": "I would create a test file starting with test_ and write functions starting with test_. Each one calls my discount function with known inputs and uses a plain assert for the expected result. I cover normal values, zero, and bad input like a negative price, using pytest.raises to expect an error. Then I run the pytest command and read the report.",
"points": [
"Files and functions start with test_",
"Use plain assert",
"Cover normal, edge and error cases",
"pytest.raises checks exceptions",
"Run with the pytest command"
],
"follow": "What is a fixture in pytest?",
"mistake": "Testing only the happy path with one normal value."
},
{
"id": "py.ip.23",
"level": "a",
"kind": "scenario",
"q": "You load a CSV with pandas and some rows have missing values and duplicates. How do you clean it?",
"answer": "I first inspect the data with head, info and isna().sum() to see where values are missing. For missing values I either drop rows with dropna or fill them with fillna, depending on the column. For duplicates I use drop_duplicates. I then check the shape again to confirm. I keep the original file unchanged and save the cleaned data as a new file.",
"points": [
"Inspect with head, info, isna().sum()",
"dropna or fillna by column",
"drop_duplicates removes repeated rows",
"Verify and save a new file"
],
"follow": "How do you choose between dropping and filling missing values?",
"mistake": "Dropping all rows with any missing value without checking how much data is lost."
},
{
"id": "py.ip.24",
"level": "a",
"kind": "code",
"q": "What does this code print?",
"code": "def gen():\n    yield 1\n    yield 2\ng = gen()\nprint(next(g), next(g))",
"lang": "python",
"answer": "It prints 1 2. Calling the function does not run it; it returns a generator object. Each next call runs the function until the next yield and returns that value. The first next gives 1 and the second gives 2. A third next would raise StopIteration because the function ends.",
"points": [
"Calling a generator function returns a generator",
"next() runs until the next yield",
"Values come one at a time",
"StopIteration at the end"
],
"follow": "How would you get all the values from a generator without calling next yourself?",
"mistake": "Thinking the function runs fully and returns a list at the first call."
}
];
