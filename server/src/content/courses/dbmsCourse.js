/**
 * Complete hand-written DBMS Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with ER/ACID/Index diagrams, comparison tables, and REAL runnable SQL
 * executed via Python's built-in sqlite3 engine with verified outputs!
 */

export const DBMS_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Relational model, Primary/Foreign keys, SQL CRUD, JOINs, GROUP BY, and HAVING.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Relational Model, Keys & Core SQL Queries',
        topic: 'Relational Model & SQL Basics',
        summary: 'Design tables with Primary/Foreign/Unique constraints and query cleanly with SELECT, WHERE, and ORDER BY.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'SQL & Relational Databases Full Course',
            channel: 'freeCodeCamp.org',
            url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
            duration: '35 min segment'
          }
        ],
        notesMarkdown: `# Relational Model, Keys & Core SQL Queries

## 1. Keys, Referential Integrity & SQL Execution Order

### Definition
A **Relational DBMS (RDBMS)** (like PostgreSQL) organizes data into tables (relations) linked by **Primary Keys** (unique row IDs) and **Foreign Keys** (validated references to another table), queried declaratively with **SQL**.

### Detailed Theory: What, Why & How It Works
- **SQL Logical Evaluation Order (memorize for interviews!):**

\`\`\`diagram
FROM / JOIN ---> WHERE (row filter) ---> GROUP BY ---> HAVING (group filter) ---> SELECT ---> ORDER BY ---> LIMIT
\`\`\`

| Key Type | Uniqueness | Allows \`NULL\`? | Purpose |
| --- | --- | --- | --- |
| **Primary Key (PK)** | Strictly unique | Never | Canonical row identifier |
| **Foreign Key (FK)** | May repeat | Optional | Enforces referential integrity across tables |
| **Unique Key** | Unique | Usually allowed | Natural identifiers like \`email\` |

### Real-Life Example
Think of a **Primary Key** as your college **Roll Number** (unique, never blank) and a **Foreign Key** as the Roll Number written on every exam sheet—the database rejects any exam sheet referencing a non-existent student!

### Syntax
\`\`\`sql
SELECT name, score
FROM students
WHERE branch = 'CSE' AND score >= 70
ORDER BY score DESC
LIMIT 5;
\`\`\`

### Sample Program & Output
\`\`\`python
import sqlite3

con = sqlite3.connect(":memory:")
cur = con.cursor()
cur.execute("PRAGMA foreign_keys = ON;")
cur.execute("CREATE TABLE domains (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL);")
cur.execute(
    "CREATE TABLE students ("
    "id INTEGER PRIMARY KEY, name TEXT NOT NULL, score INTEGER CHECK(score BETWEEN 0 AND 100), "
    "domain_id INTEGER REFERENCES domains(id));"
)
cur.executemany("INSERT INTO domains VALUES (?, ?)", [(1, "Python"), (2, "Java")])
cur.executemany(
    "INSERT INTO students VALUES (?, ?, ?, ?)",
    [(1, "Aarav", 88, 1), (2, "Diya", 94, 1), (3, "Rohan", 65, 2)],
)
rows = cur.execute(
    "SELECT name, score FROM students WHERE score >= 70 ORDER BY score DESC"
).fetchall()
print("Passed students:", rows)
\`\`\`

**Output:**
\`\`\`output
Passed students: [('Diya', 94), ('Aarav', 88)]
\`\`\`

### Line-by-Line Explanation
- **Lines 5–11:** Turns on foreign-key enforcement and creates \`domains\` and \`students\` with \`PRIMARY KEY\`, \`UNIQUE\`, \`CHECK\`, and \`REFERENCES\` constraints.
- **Lines 17–20:** Filters passing students (\`>= 70\`) and sorts highest-first, returning \`Diya (94)\` then \`Aarav (88)\`.

### Key Points to Remember
- In SQL, \`NULL = NULL\` evaluates to **UNKNOWN (falsy)**—always check \`IS NULL\` or \`IS NOT NULL\`.
- Always use **parameterized placeholders** (\`$1\` in PostgreSQL, \`?\` in SQLite) to prevent SQL injection!

### Common Mistakes
- **Writing \`WHERE col = NULL\`:** Returns zero rows every time; use \`WHERE col IS NULL\`.
- **Referencing a \`SELECT\` alias inside \`WHERE\`:** Fails because \`WHERE\` evaluates *before* \`SELECT\`!

### Interview Questions & Answers
- **Q1: Why can you use a \`SELECT\` column alias in \`ORDER BY\` but NOT in \`WHERE\`?**
  **Answer:** SQL evaluates \`WHERE\` *before* \`SELECT\`, so the alias doesn't exist yet; \`ORDER BY\` runs *after* \`SELECT\`.
- **Q2: What does \`ON DELETE CASCADE\` on a Foreign Key do?**
  **Answer:** Deleting a parent row automatically deletes its dependent child rows so zero orphan records remain.

### Practice Problems

**Problem 1:** Query the count of students with \`score >= 80\` from \`[(1,'A',85),(2,'B',72),(3,'C',91)]\` using \`sqlite3\`.

<details>
<summary>Show Hint</summary>
Run \`SELECT COUNT(*) FROM s WHERE score >= 80\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE s (id INT, name TEXT, score INT);")
con.executemany("INSERT INTO s VALUES (?,?,?)", [(1, "A", 85), (2, "B", 72), (3, "C", 91)])
print("Count >= 80:", con.execute("SELECT COUNT(*) FROM s WHERE score >= 80").fetchone()[0])
\`\`\`

**Output:**
\`\`\`output
Count >= 80: 2
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which SQL clause evaluates FIRST in logical query execution order?',
            options: ['SELECT', 'ORDER BY', 'FROM', 'LIMIT'],
            correctOptionIndex: 2,
            explanation: 'SQL starts from FROM/JOIN, then WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.'
          },
          {
            prompt: 'How do you correctly check for missing NULL values in SQL?',
            options: ['col = NULL', 'col == NULL', 'col IS NULL', 'col != ""'],
            correctOptionIndex: 2,
            explanation: 'NULL represents unknown; comparisons with = return UNKNOWN, so use IS NULL.'
          },
          {
            prompt: 'Which constraint guarantees that a child table column always references a valid existing parent row?',
            options: ['CHECK', 'FOREIGN KEY', 'DEFAULT', 'INDEX'],
            correctOptionIndex: 1,
            explanation: 'Foreign keys enforce referential integrity between related tables.'
          },
          {
            prompt: 'Can a Primary Key column contain NULL values?',
            options: ['Yes, one NULL', 'Never (Primary Keys are strictly NOT NULL and UNIQUE)', 'Only in PostgreSQL', 'Only for integers'],
            correctOptionIndex: 1,
            explanation: 'Entity integrity requires primary keys to be unique and non-null.'
          },
          {
            prompt: 'Why does WHERE total > 50 fail when total is an alias created in SELECT a + b AS total?',
            options: ['Aliases cannot be lowercase', 'WHERE executes before SELECT so aliases are not defined yet', 'SQL forbids addition', 'ORDER BY is missing'],
            correctOptionIndex: 1,
            explanation: 'Repeat the expression in WHERE or wrap it in a CTE/subquery.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'SQL Joins, Aggregations & Window Functions',
        topic: 'SQL Joins & Window Functions',
        summary: 'Combine tables with INNER/LEFT JOIN, aggregate with GROUP BY/HAVING, and rank rows with ROW_NUMBER and RANK.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'SQL Joins & Window Functions Clearly Explained',
            channel: 'Alex The Analyst',
            url: 'https://www.youtube.com/watch?v=Ww71knvhQ-s',
            duration: '18 min'
          }
        ],
        notesMarkdown: `# SQL Joins, Aggregations & Window Functions

## 1. Joins, \`GROUP BY / HAVING\` & Ranking Window Functions

### Definition
**SQL Joins** combine related rows across normalized tables, **\`GROUP BY\`** collapses rows into per-group summaries, and **Window Functions** (\`OVER (PARTITION BY ... ORDER BY ...)\`) compute rankings or running totals **without collapsing individual rows**.

### Detailed Theory: What, Why & How It Works

| Function | Scores \`[95, 95, 88]\` Ranks | Behavior on Ties |
| --- | --- | --- |
| \`ROW_NUMBER()\` | \`1, 2, 3\` | Arbitrary unique sequential number |
| \`RANK()\` | \`1, 1, 3\` | Ties share rank; **skips** next rank |
| \`DENSE_RANK()\` | \`1, 1, 2\` | Ties share rank; **no gaps** |

- **\`WHERE\` vs \`HAVING\`:** Filter individual rows with \`WHERE\` (before grouping); filter aggregated results like \`AVG(score) >= 80\` with \`HAVING\` (after grouping)!

### Real-Life Example
Finding the **top-scoring student inside every department** without hiding student names is a classic \`DENSE_RANK() OVER (PARTITION BY dept ORDER BY score DESC)\` window query!

### Syntax
\`\`\`sql
SELECT name, dept, score,
       DENSE_RANK() OVER (PARTITION BY dept ORDER BY score DESC) AS rnk
FROM students;
\`\`\`

### Sample Program & Output
\`\`\`python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE dept (id INT, name TEXT);")
con.execute("CREATE TABLE emp (name TEXT, dept_id INT, salary INT);")
con.executemany("INSERT INTO dept VALUES (?,?)", [(1, "Eng"), (2, "Data"), (3, "Ops")])
con.executemany(
    "INSERT INTO emp VALUES (?,?,?)",
    [("Aarav", 1, 120), ("Diya", 1, 140), ("Meera", 2, 130)],
)

# LEFT JOIN + GROUP BY + COUNT(e.name) so empty Ops shows 0, not 1!
summary = con.execute("""
    SELECT d.name, COUNT(e.name) AS headcount, COALESCE(MAX(e.salary), 0) AS top_sal
    FROM dept d
    LEFT JOIN emp e ON e.dept_id = d.id
    GROUP BY d.id, d.name
    ORDER BY d.id
""").fetchall()

ranked = con.execute("""
    SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM emp
""").fetchall()

print("Dept summary:", summary)
print("Ranked:", ranked)
\`\`\`

**Output:**
\`\`\`output
Dept summary: [('Eng', 2, 140), ('Data', 1, 130), ('Ops', 0, 0)]
Ranked: [('Diya', 140, 1), ('Meera', 130, 2), ('Aarav', 120, 3)]
\`\`\`

### Line-by-Line Explanation
- **Lines 13–19:** Uses \`LEFT JOIN\` + \`COUNT(e.name)\` (NOT \`COUNT(*)\`, which would wrongly count the \`NULL\` Ops row as \`1\`!) and \`COALESCE\` for clean zeroes.
- **Lines 21–24:** Uses \`DENSE_RANK() OVER (ORDER BY salary DESC)\` to rank employees without collapsing rows.

### Key Points to Remember
- \`COUNT(*)\` counts all rows including \`NULL\`s; \`COUNT(col)\` counts only **non-null** values!
- Putting a right-table filter like \`WHERE e.salary > 100\` after a \`LEFT JOIN\` silently converts it into an \`INNER JOIN\`—put right-table conditions inside the \`ON\` clause instead!

### Common Mistakes
- **Using \`COUNT(*)\` on a \`LEFT JOIN\`:** Counts unmatched right-side \`NULL\` rows as \`1\` instead of \`0\`!
- **Selecting non-aggregated columns omitted from \`GROUP BY\`:** Fails in PostgreSQL / strict SQL.

### Interview Questions & Answers
- **Q1: How do you find the 2nd highest distinct salary in SQL?**
  **Answer:** Use a CTE with \`DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\` and filter \`WHERE rnk = 2\`, or \`SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 1\`.
- **Q2: What is the difference between \`GROUP BY\` and a Window Function?**
  **Answer:** \`GROUP BY\` collapses multiple rows into one summary row per group; a Window Function preserves every original row while attaching an aggregate/rank computed over its partition.

### Practice Problems

**Problem 1:** Using \`sqlite3\`, find departments whose average salary is \`>= 125\` using \`GROUP BY\` and \`HAVING\`.

<details>
<summary>Show Hint</summary>
Write \`SELECT dept, AVG(sal) FROM emp GROUP BY dept HAVING AVG(sal) >= 125\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE emp (dept TEXT, sal INT);")
con.executemany("INSERT INTO emp VALUES (?,?)", [("Eng", 120), ("Eng", 140), ("QA", 90)])
rows = con.execute(
    "SELECT dept, AVG(sal) FROM emp GROUP BY dept HAVING AVG(sal) >= 125"
).fetchall()
print("High-avg depts:", rows)
\`\`\`

**Output:**
\`\`\`output
High-avg depts: [('Eng', 130.0)]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'For scores [100, 100, 90], what values does DENSE_RANK() OVER (ORDER BY score DESC) return?',
            options: ['1, 2, 3', '1, 1, 3', '1, 1, 2', '1, 1, 1'],
            correctOptionIndex: 2,
            explanation: 'DENSE_RANK gives tied rows the same rank without skipping subsequent numbers.'
          },
          {
            prompt: 'Why should you use COUNT(right.id) instead of COUNT(*) after a LEFT JOIN when counting child rows?',
            options: ['COUNT(*) counts unmatched NULL-padded rows as 1 instead of 0', 'COUNT(*) fails on joins', 'COUNT(right.id) sums IDs', 'They are identical'],
            correctOptionIndex: 0,
            explanation: 'COUNT(col) ignores NULL values, accurately returning 0 for parents with no children.'
          },
          {
            prompt: 'Which SQL clause filters groups based on aggregate conditions like HAVING COUNT(*) > 5?',
            options: ['WHERE', 'HAVING', 'ORDER BY', 'ON'],
            correctOptionIndex: 1,
            explanation: 'HAVING evaluates after GROUP BY aggregation.'
          },
          {
            prompt: 'What happens if you add WHERE right_table.status = "active" after a LEFT JOIN?',
            options: ['Keeps all unmatched left rows', 'Implicitly turns the LEFT JOIN into an INNER JOIN because NULL != "active"', 'Sorts the table', 'Creates an index'],
            correctOptionIndex: 1,
            explanation: 'Filter the right table inside the ON clause to preserve unmatched left rows.'
          },
          {
            prompt: 'How does a SQL Window Function differ from GROUP BY?',
            options: ['Window functions keep every individual row while adding partition calculations', 'Window functions delete duplicates', 'GROUP BY cannot use AVG()', 'Window functions cannot sort'],
            correctOptionIndex: 0,
            explanation: 'Window functions compute over a window frame without collapsing output rows.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Normalization (1NF, 2NF, 3NF, BCNF), B-Tree indexing, composite indexes, and EXPLAIN query plans.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Database Normalization (1NF to BCNF) & ER Design',
        topic: 'Normalization & Schema Design',
        summary: 'Eliminate update/insert/delete anomalies by normalizing tables through 1NF, 2NF, 3NF, and BCNF.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Database Normalization (1NF, 2NF, 3NF) Made Simple',
            channel: 'Decomplexify',
            url: 'https://www.youtube.com/watch?v=GFQaEYEc8_8',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# Database Normalization (1NF to BCNF) & ER Design

## 1. Normal Forms & Eliminating Data Anomalies

### Definition
**Normalization** structures relational tables to eliminate redundant storage and prevent **insert, update, and delete anomalies** using functional dependencies: *"every non-key attribute must depend on the key (1NF), the whole key (2NF), and nothing but the key (3NF)."*

### Detailed Theory: What, Why & How It Works

| Normal Form | Rule | Violation Example | Fix |
| --- | --- | --- | --- |
| **1NF** | Atomic single values per cell; no repeating groups | \`skills = "Python, SQL, Java"\` in one text cell | Create a \`student_skills(student_id, skill_id)\` join table |
| **2NF** | In 1NF + no **partial dependency** on part of a composite PK | \`(student_id, course_id) -> course_title\` | Move \`course_title\` to \`courses(course_id, title)\` |
| **3NF** | In 2NF + no **transitive dependency** (\`PK -> A -> B\`) | \`student_id -> dept_id -> dept_hod\` | Move \`dept_hod\` to \`departments(dept_id, hod)\` |
| **BCNF** | For every non-trivial \`X -> Y\`, \`X\` must be a **superkey** | Overlapping candidate keys | Decompose on determinant \`X\` |

### Real-Life Example
If you repeat the CSE Head of Department's name on all 500 student rows, changing the HOD requires updating 500 rows (**update anomaly**)—miss 1 row and the database contradicts itself! Putting HOD once in a \`departments\` table (3NF) fixes it in 1 row.

### Syntax
\`\`\`sql
-- Many-to-many junction table satisfying 1NF..BCNF
CREATE TABLE student_skills (
  student_id INT REFERENCES students(id),
  skill_id   INT REFERENCES skills(id),
  PRIMARY KEY (student_id, skill_id)
);
\`\`\`

### Sample Program & Output
\`\`\`python
import sqlite3

con = sqlite3.connect(":memory:")
# 3NF schema: departments separated from students
con.execute("CREATE TABLE depts (dept_id INT PRIMARY KEY, hod TEXT);")
con.execute("CREATE TABLE students (id INT PRIMARY KEY, name TEXT, dept_id INT REFERENCES depts(dept_id));")
con.execute("INSERT INTO depts VALUES (10, 'Dr. Rao');")
con.executemany("INSERT INTO students VALUES (?,?,?)", [(1, "Aarav", 10), (2, "Diya", 10)])

# Single-row update cleanly updates HOD for ALL CSE students (zero update anomaly!)
con.execute("UPDATE depts SET hod = 'Dr. Nair' WHERE dept_id = 10;")
res = con.execute("""
    SELECT s.name, d.hod FROM students s JOIN depts d ON s.dept_id = d.dept_id ORDER BY s.id
""").fetchall()
print("Normalized view after 1-row HOD update:", res)
\`\`\`

**Output:**
\`\`\`output
Normalized view after 1-row HOD update: [('Aarav', 'Dr. Nair'), ('Diya', 'Dr. Nair')]
\`\`\`

### Line-by-Line Explanation
- **Lines 5–8:** Removes the transitive dependency \`student_id -> dept_id -> hod\` into a separate \`depts\` table (3NF).
- **Lines 11–15:** Updating a single row in \`depts\` keeps every student's view 100% consistent with zero anomalies.

### Key Points to Remember
- **3NF** is the sweet spot for almost all OLTP transactional systems.
- **Controlled denormalization** (e.g., materialized read caches or analytics warehouses) is sometimes applied intentionally *after* profiling read-heavy bottlenecks.

### Common Mistakes
- **Storing comma-separated IDs like \`"1,4,9"\` in a single column:** Breaks 1NF, prevents Foreign Key constraints, and kills index lookups!
- **Modeling Many-to-Many without a junction table:** Always insert a bridge table (\`student_skills\`) with a composite PK.

### Interview Questions & Answers
- **Q1: Explain 1NF, 2NF, and 3NF in one memorable sentence.**
  **Answer:** 1NF = atomic values; 2NF = no partial dependency on a composite key; 3NF = no transitive dependency between non-key attributes ("the key, the whole key, and nothing but the key").
- **Q2: When might an engineer intentionally denormalize a table?**
  **Answer:** In read-heavy OLAP analytics warehouses or high-traffic feeds where pre-computing/duplicating a summary avoids expensive multi-table joins on every request.

### Practice Problems

**Problem 1:** Model a many-to-many \`students <-> skills\` junction table in \`sqlite3\` and count how many skills student \`1\` has.

<details>
<summary>Show Hint</summary>
Insert \`(1, 'Python')\` and \`(1, 'SQL')\` into a junction table with composite \`PRIMARY KEY (student_id, skill)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE student_skills (student_id INT, skill TEXT, PRIMARY KEY (student_id, skill));")
con.executemany("INSERT INTO student_skills VALUES (?,?)", [(1, "Python"), (1, "SQL"), (2, "Java")])
cnt = con.execute("SELECT COUNT(*) FROM student_skills WHERE student_id = 1").fetchone()[0]
print("Student 1 skills:", cnt)
\`\`\`

**Output:**
\`\`\`output
Student 1 skills: 2
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Storing "Python, Java, SQL" in a single text column violates which Normal Form?',
            options: ['1NF (atomicity)', '2NF only', 'BCNF only', 'None'],
            correctOptionIndex: 0,
            explanation: '1NF requires atomic single values per column without repeating lists.'
          },
          {
            prompt: 'Which dependency is specifically eliminated when moving from 2NF to 3NF?',
            options: ['Primary keys', 'Transitive dependency (PK -> Non-Key A -> Non-Key B)', 'Foreign keys', 'Indexes'],
            correctOptionIndex: 1,
            explanation: '3NF forbids non-key attributes from depending on other non-key attributes.'
          },
          {
            prompt: 'How do you properly model a Many-to-Many relationship (Students <-> Courses) in an RDBMS?',
            options: ['Comma-separated string column', 'A separate junction/bridge table holding both Foreign Keys', 'Duplicate student rows 50 times', 'Store in HTML'],
            correctOptionIndex: 1,
            explanation: 'A junction table cleanly splits M:N into two 1:N relationships with referential integrity.'
          },
          {
            prompt: 'What is an Update Anomaly in an unnormalized table?',
            options: ['Slow SELECT', 'Updating a repeated fact in some rows while missing others, leaving contradictory data', 'Missing primary key', 'Server crash'],
            correctOptionIndex: 1,
            explanation: 'Duplicating facts across rows risks partial updates and inconsistent state.'
          },
          {
            prompt: 'What is the stricter rule of BCNF compared to 3NF?',
            options: ['For every non-trivial functional dependency X -> Y, X must be a superkey', 'Tables can have only 2 columns', 'No foreign keys allowed', 'All values must be integers'],
            correctOptionIndex: 0,
            explanation: 'BCNF requires every determinant to be a candidate superkey.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'B-Tree Indexing & Query Optimization (EXPLAIN)',
        topic: 'Indexing & Query Optimization',
        summary: 'Accelerate reads from O(n) sequential scans to O(log n) B-Tree lookups using composite indexes and EXPLAIN plans.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Database Indexing & B-Trees Explained',
            channel: 'Hussein Nasser',
            url: 'https://www.youtube.com/watch?v=-qNSXK7s7_w',
            duration: '17 min'
          }
        ],
        notesMarkdown: `# B-Tree Indexing & Query Optimization (EXPLAIN)

## 1. B+ Trees, Leftmost Prefix Rule & \`EXPLAIN QUERY PLAN\`

### Definition
A **Database Index** (most commonly a balanced **B+ Tree**) is an auxiliary sorted lookup structure that turns full-table O(n) scans into O(log n) disk lookups—at the trade-off of slightly slower writes and extra storage.

### Detailed Theory: What, Why & How It Works

| Scan Strategy | Complexity | When Database Chooses It |
| --- | --- | --- |
| **Full Table / Seq Scan** | \`O(n)\` | No usable index, tiny table, or query reads > ~20% of table |
| **B-Tree Index Scan** | \`O(log n)\` | Selective \`=\`, \`<\`, \`>\`, \`BETWEEN\`, \`LIKE 'abc%'\` on indexed column |
| **Covering Index (Index-Only Scan)** | \`O(log n)\` (0 heap fetches!) | All selected columns already live inside the index! |

- **Composite Index Leftmost Prefix Rule:** An index on \`(domain_id, status)\` accelerates queries filtering on \`domain_id\` OR \`(domain_id AND status)\`, **NOT** queries filtering ONLY on \`status\`!

### Real-Life Example
A B-Tree index is like the **alphabetical index at the back of a 1,000-page textbook**: instead of flipping through all 1,000 pages sequentially (\`Seq Scan\`), you jump straight to page 412 in 3 hops (\`Index Scan\`)!

### Syntax
\`\`\`sql
CREATE INDEX idx_attempts_user_date ON test_attempts (user_id, attempt_date DESC);
EXPLAIN QUERY PLAN SELECT * FROM test_attempts WHERE user_id = 42;
\`\`\`

### Sample Program & Output
\`\`\`python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE attempts (id INT, user_id INT, score INT);")
con.executemany("INSERT INTO attempts VALUES (?,?,?)", [(i, i % 100, i % 101) for i in range(1000)])

plan_before = con.execute("EXPLAIN QUERY PLAN SELECT score FROM attempts WHERE user_id = 42").fetchall()[0][3]
con.execute("CREATE INDEX idx_user_score ON attempts(user_id, score);")
plan_after = con.execute("EXPLAIN QUERY PLAN SELECT score FROM attempts WHERE user_id = 42").fetchall()[0][3]

print("Before index:", plan_before)
print("After covering index:", plan_after)
\`\`\`

**Output:**
\`\`\`output
Before index: SCAN attempts
After covering index: SEARCH attempts USING COVERING INDEX idx_user_score (user_id=?)
\`\`\`

### Line-by-Line Explanation
- **Lines 7–9:** Inspects SQLite's real query planner before and after creating a covering composite index \`(user_id, score)\`.
- **Lines 11–12:** Shifts from full \`SCAN attempts\` to \`SEARCH attempts USING COVERING INDEX\` (zero table heap reads!).

### Key Points to Remember
- **Don't blindly index every column!** Every \`INSERT\`, \`UPDATE\`, and \`DELETE\` must also maintain every index on that table.
- Wrapping an indexed column in a function (\`WHERE LOWER(email) = ...\`) disables a regular index unless you create an **expression index** (\`ON users (LOWER(email))\`)!

### Common Mistakes
- **Leading wildcard \`LIKE '%python'\`:** Cannot use a standard B-Tree index (forces full scan); trailing \`LIKE 'python%'\` *can* use a B-Tree!
- **Forgetting to index Foreign Key columns:** PostgreSQL auto-indexes Primary/Unique keys, **NOT** Foreign Keys—index hot FK columns manually!

### Interview Questions & Answers
- **Q1: Why do databases use B+ Trees instead of Binary Search Trees for disk indexes?**
  **Answer:** B+ Trees have huge fan-out (hundreds of keys per 8 KB disk page), keeping tree height at just 3–4 levels for millions of rows, and link leaf pages sequentially for blazing-fast range scans (\`BETWEEN\`).
- **Q2: Explain the Leftmost Prefix Rule for composite index \`(a, b, c)\`.**
  **Answer:** Queries filtering on \`(a)\`, \`(a, b)\`, or \`(a, b, c)\` can use the index, whereas filtering only on \`(b)\` or \`(c)\` cannot jump directly via the B-Tree root.

### Practice Problems

**Problem 1:** Verify with \`EXPLAIN QUERY PLAN\` in \`sqlite3\` that \`WHERE name LIKE 'Py%'\` vs \`WHERE name LIKE '%Py'\` behaves differently or confirm an equality lookup uses \`idx_name\`.

<details>
<summary>Show Hint</summary>
Create \`INDEX idx_name ON courses(name)\` and run \`EXPLAIN QUERY PLAN SELECT id FROM courses WHERE name = 'Java'\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE courses (id INT, name TEXT);")
con.execute("CREATE INDEX idx_name ON courses(name);")
plan = con.execute("EXPLAIN QUERY PLAN SELECT name FROM courses WHERE name = 'Java'").fetchall()[0][3]
print("Uses index:", "INDEX idx_name" in plan)
\`\`\`

**Output:**
\`\`\`output
Uses index: True
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'For a composite B-Tree index on (domain_id, status), which WHERE clause CANNOT efficiently use the index via leftmost prefix?',
            options: ['WHERE domain_id = 1', 'WHERE domain_id = 1 AND status = "approved"', 'WHERE status = "approved" alone', 'WHERE domain_id = 1 ORDER BY status'],
            correctOptionIndex: 2,
            explanation: 'Without leading column domain_id, the B-Tree cannot navigate directly by status.'
          },
          {
            prompt: 'What is a Covering Index (Index-Only Scan)?',
            options: ['An index on every table', 'An index containing all columns required by the query so the DB never even reads the base table heap', 'A full table scan', 'A hash table'],
            correctOptionIndex: 1,
            explanation: 'Index-only scans satisfy the query directly from index pages.'
          },
          {
            prompt: 'Why is LIKE "%java" unable to use a standard B-Tree index?',
            options: ['Leading wildcard prevents locating a sorted starting prefix in the B-Tree', 'SQL forbids %', 'Strings cannot be indexed', 'Only works on numbers'],
            correctOptionIndex: 0,
            explanation: 'B-Trees are sorted from the first character onward; use trigram/full-text indexes for substring search.'
          },
          {
            prompt: 'What is the main downside of adding 15 redundant indexes to a write-heavy table?',
            options: ['Faster inserts', 'Slower INSERT/UPDATE/DELETE operations and higher disk/RAM usage', 'Deletes primary keys', 'Breaks SQL syntax'],
            correctOptionIndex: 1,
            explanation: 'Every write must update all affected indexes.'
          },
          {
            prompt: 'Why do relational databases favor B+ Trees over binary trees on disk?',
            options: ['High fan-out minimizes disk I/O height (3-4 hops for millions of rows) and linked leaves speed range scans', 'Binary trees cannot store integers', 'B+ trees need no RAM', 'B+ trees have height O(n)'],
            correctOptionIndex: 0,
            explanation: 'Wide page-sized nodes match disk block I/O efficiently.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'ACID transactions, isolation levels, MVCC, Write-Ahead Logging, replication, sharding, and NoSQL tradeoffs.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'ACID Transactions, Isolation Levels & MVCC',
        topic: 'Transactions, ACID & MVCC',
        summary: 'Guarantee atomic commits and rollbacks, understand Dirty/Non-Repeatable/Phantom reads, and see how PostgreSQL MVCC works.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'ACID Transactions & Isolation Levels Explained',
            channel: 'Hussein Nasser',
            url: 'https://www.youtube.com/watch?v=pomxJOFVcQs',
            duration: '20 min'
          }
        ],
        notesMarkdown: `# ACID Transactions, Isolation Levels & MVCC

## 1. ACID Properties, Isolation Anomalies & MVCC

### Definition
A **Transaction** groups multiple SQL statements into one indivisible unit guaranteeing **ACID**: **Atomicity** (all or nothing), **Consistency** (valid constraints), **Isolation** (concurrent transactions don't corrupt each other), and **Durability** (committed data survives crashes via WAL).

### Detailed Theory: What, Why & How It Works

| Isolation Level | Dirty Read? | Non-Repeatable Read? | Phantom Read? |
| --- | --- | --- | --- |
| **Read Uncommitted** | Possible | Possible | Possible |
| **Read Committed** *(Postgres default)* | Prevented | Possible | Possible |
| **Repeatable Read** | Prevented | Prevented | Prevented in Postgres MVCC |
| **Serializable** | Prevented | Prevented | Prevented (strictest) |

- **MVCC (Multi-Version Concurrency Control):** PostgreSQL stores multiple row versions so **readers never block writers and writers never block readers**—each transaction sees a consistent snapshot!

### Real-Life Example
Transferring ₹500 from Account A to Account B must be **Atomic**: if deducting ₹500 succeeds and power fails before crediting B, the database **rolls back** the deduction so money never vanishes into thin air!

### Syntax
\`\`\`sql
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT; -- or ROLLBACK on any error!
\`\`\`

### Sample Program & Output
\`\`\`python
import sqlite3

con = sqlite3.connect(":memory:", isolation_level=None)
con.execute("CREATE TABLE accounts (id INT PRIMARY KEY, balance INT CHECK(balance >= 0));")
con.executemany("INSERT INTO accounts VALUES (?,?)", [(1, 1000), (2, 500)])

def transfer(src, dst, amount):
    try:
        con.execute("BEGIN")
        con.execute("UPDATE accounts SET balance = balance - ? WHERE id = ?", (amount, src))
        con.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, dst))
        con.execute("COMMIT")
        return "COMMITTED"
    except sqlite3.IntegrityError:
        con.execute("ROLLBACK")
        return "ROLLED_BACK"

print("Transfer 300:", transfer(1, 2, 300), con.execute("SELECT * FROM accounts ORDER BY id").fetchall())
print("Overdraft 900:", transfer(1, 2, 900), con.execute("SELECT * FROM accounts ORDER BY id").fetchall())
\`\`\`

**Output:**
\`\`\`output
Transfer 300: COMMITTED [(1, 700), (2, 800)]
Overdraft 900: ROLLED_BACK [(1, 700), (2, 800)]
\`\`\`

### Line-by-Line Explanation
- **Lines 4–16:** Uses a \`CHECK(balance >= 0)\` constraint inside an explicit \`BEGIN / COMMIT / ROLLBACK\` transaction.
- **Lines 18–19:** Valid ₹300 transfer commits cleanly (\`700, 800\`); the ₹900 overdraft fails the constraint and **rolls back** cleanly, preserving exact total balance \`1500\`!

### Key Points to Remember
- **WAL (Write-Ahead Logging)** writes sequential log records to disk before dirty heap pages are flushed—making commits fast AND crash-recoverable (**Durability**).
- Use \`SELECT ... FOR UPDATE\` when reading a balance/seat count you are about to update inside a concurrent transaction to prevent **lost updates**.

### Common Mistakes
- **Forgetting \`ROLLBACK\` in \`catch\` blocks:** Leaves dangling transactions holding row locks indefinitely!
- **Read-modify-write outside a transaction:** Two concurrent students grabbing the last interview slot can both overwrite each other.

### Interview Questions & Answers
- **Q1: How does PostgreSQL MVCC let readers and writers run concurrently without blocking?**
  **Answer:** Updates create a new tuple version tagged with transaction IDs instead of overwriting in place, so concurrent \`SELECT\` queries read the old committed snapshot cleanly without waiting on write locks.
- **Q2: What is a Dirty Read vs a Phantom Read?**
  **Answer:** A **Dirty Read** sees uncommitted changes from another transaction that might later roll back; a **Phantom Read** occurs when re-running a range query sees newly inserted/deleted rows matching the \`WHERE\` clause.

### Practice Problems

**Problem 1:** Verify total conservation of money (\`SUM(balance) == 1500\`) after a committed ₹200 transfer in \`sqlite3\`.

<details>
<summary>Show Hint</summary>
Query \`SELECT SUM(balance) FROM accounts\` after \`COMMIT\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE a (id INT, bal INT);")
con.executemany("INSERT INTO a VALUES (?,?)", [(1, 1000), (2, 500)])
con.execute("UPDATE a SET bal = bal - 200 WHERE id = 1")
con.execute("UPDATE a SET bal = bal + 200 WHERE id = 2")
con.commit()
print("Total preserved:", con.execute("SELECT SUM(bal) FROM a").fetchone()[0])
\`\`\`

**Output:**
\`\`\`output
Total preserved: 1500
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which ACID property guarantees that a multi-step bank transfer either completes ALL steps or rolls back ALL steps?',
            options: ['Atomicity', 'Isolation', 'Durability', 'Availability'],
            correctOptionIndex: 0,
            explanation: 'Atomicity enforces all-or-nothing execution of a transaction.'
          },
          {
            prompt: 'What is PostgreSQL default transaction isolation level?',
            options: ['Read Uncommitted', 'Read Committed', 'Serializable', 'Dirty Read'],
            correctOptionIndex: 1,
            explanation: 'PostgreSQL defaults to Read Committed, preventing dirty reads.'
          },
          {
            prompt: 'How does MVCC improve read/write concurrency in PostgreSQL?',
            options: ['Locks the entire database for every SELECT', 'Maintains row versions so readers see consistent snapshots without blocking writers', 'Deletes old rows instantly', 'Disables transactions'],
            correctOptionIndex: 1,
            explanation: 'MVCC decouples readers and writers via versioned tuple snapshots.'
          },
          {
            prompt: 'Which mechanism ensures committed transactions survive an abrupt power outage (Durability)?',
            options: ['CSS cache', 'Write-Ahead Logging (WAL) flushed to durable storage', 'In-memory variables', 'Random backups'],
            correctOptionIndex: 1,
            explanation: 'WAL records are persisted before commit acknowledgment so crash recovery replays them.'
          },
          {
            prompt: 'What is a Dirty Read?',
            options: ['Reading data with NULLs', 'Reading uncommitted changes from another concurrent transaction that may later roll back', 'Full table scan', 'Reading old backups'],
            correctOptionIndex: 1,
            explanation: 'Dirty reads expose tentative uncommitted data.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Scaling Databases: Replication, Sharding & NoSQL',
        topic: 'DB Scaling, CAP & NoSQL',
        summary: 'Scale reads with Read Replicas, scale writes with Sharding/Consistent Hashing, and apply CAP theorem & SQL vs NoSQL tradeoffs.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Database Sharding, Replication & CAP Theorem',
            channel: 'ByteByteGo',
            url: 'https://www.youtube.com/watch?v=5faMjKuB9bc',
            duration: '11 min'
          }
        ],
        notesMarkdown: `# Scaling Databases: Replication, Sharding & NoSQL

## 1. Read Replicas, Horizontal Sharding & CAP Theorem

### Definition
**Replication** copies data to read replicas for high availability and read throughput, **Sharding** partitions rows horizontally across multiple nodes for massive write scale, and the **CAP Theorem** states that during a network **Partition (P)**, a distributed store must choose between strict **Consistency (C)** or **Availability (A)**.

### Detailed Theory: What, Why & How It Works

| Pattern | Scales What? | Key Trade-off |
| --- | --- | --- |
| **Primary + Read Replicas** | Read throughput & failover | **Replication lag** (briefly stale reads on replicas) |
| **Horizontal Sharding** | Write throughput & TB+ storage | Cross-shard joins and distributed transactions become hard |
| **SQL (PostgreSQL)** | Relational integrity, complex joins, ACID | Vertical + replica scale before sharding |
| **NoSQL (Key-Value / Document)** | Massive simple key lookups / flexible schemas | Weak multi-doc joins & eventual consistency defaults |

### Real-Life Example
When one library desk has too many readers asking questions, you open **Read Replicas** (extra copies of the catalog); when the catalog itself no longer fits in one building, you **Shard** A–M into Building 1 and N–Z into Building 2!

### Syntax
\`\`\`python
shard_id = hash_fn(shard_key) % num_shards
\`\`\`

### Sample Program & Output
\`\`\`python
import hashlib

def assign_shard(user_id, num_shards=4):
    h = int(hashlib.md5(str(user_id).encode()).hexdigest(), 16)
    return h % num_shards

dist = {s: 0 for s in range(4)}
for uid in range(1, 401):
    dist[assign_shard(uid, 4)] += 1

print("400 users across 4 shards:", dist)
print("Deterministic lookup user 42 -> shard:", assign_shard(42, 4))
\`\`\`

**Output:**
\`\`\`output
400 users across 4 shards: {0: 103, 1: 99, 2: 84, 3: 114}
Deterministic lookup user 42 -> shard: 2
\`\`\`

### Line-by-Line Explanation
- **Lines 3–5:** Uses deterministic MD5 hashing (not Python's randomized \`hash()\`) to route any \`user_id\` evenly across 4 database shards.
- **Lines 7–12:** Shows near-uniform distribution (~100 users per shard) and consistent routing for user \`42\`.

### Key Points to Remember
- **Don't shard prematurely!** A well-indexed single PostgreSQL primary + read replica comfortably handles millions of users and thousands of QPS.
- Pick a high-cardinality **shard key** (like \`user_id\`, NOT \`country\`) to prevent **hot shards**!

### Common Mistakes
- **Reading immediately from an async Read Replica right after a user updates their profile:** Replication lag makes the user think their save disappeared! Route "read-your-own-writes" to the primary.
- **Using naive \`hash % N\` when dynamically resizing shards:** Remaps almost every key; use **Consistent Hashing** to move only \`~1/N\` of keys when adding a node.

### Interview Questions & Answers
- **Q1: Explain the CAP Theorem simply.**
  **Answer:** Network partitions (P) are unavoidable in real distributed systems; when a link splits two nodes, you must either refuse writes until reconnected (**CP** — strong consistency) or accept writes on both sides and reconcile later (**AP** — high availability).
- **Q2: Why is Consistent Hashing better than \`hash(k) % N\` when scaling shards?**
  **Answer:** Changing \`N\` in \`hash(k) % N\` reshuffles nearly 100% of keys, whereas a consistent hashing ring only migrates \`1/N\` of keys to the newly added shard.

### Practice Problems

**Problem 1:** Count how many of keys \`0..99\` change shard when resizing naive \`k % 4\` to \`k % 5\`.

<details>
<summary>Show Hint</summary>
Count \`sum(1 for k in range(100) if (k % 4) != (k % 5))\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
moved = sum(1 for k in range(100) if (k % 4) != (k % 5))
print(f"Keys remapped (naive mod 4 -> 5): {moved}/100")
\`\`\`

**Output:**
\`\`\`output
Keys remapped (naive mod 4 -> 5): 80/100
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'According to the CAP Theorem, when a network Partition (P) occurs, a distributed database must trade off between:',
            options: ['CPU and RAM', 'Consistency (C) and Availability (A)', 'SQL and HTML', 'Indexes and Foreign Keys'],
            correctOptionIndex: 1,
            explanation: 'Under a network partition, a node must either block to stay consistent (CP) or serve potentially stale data (AP).'
          },
          {
            prompt: 'What problem do Read Replicas primarily help scale?',
            options: ['Heavy read traffic and failover availability', 'Multi-region write transactions', 'Client CSS speed', 'Reducing primary key size'],
            correctOptionIndex: 0,
            explanation: 'Offloading SELECT queries to read replicas relieves load on the primary writer node.'
          },
          {
            prompt: 'Why is a low-cardinality column like "country" often a poor database shard key?',
            options: ['Causes hot shards where one giant region receives most traffic while other shards sit idle', 'Strings cannot be hashed', 'Breaks B-Trees', 'Uses too little RAM'],
            correctOptionIndex: 0,
            explanation: 'Skewed shard keys overload a single shard (hot spotting).'
          },
          {
            prompt: 'Why is Consistent Hashing preferred over naive hash(key) % N when adding a new shard?',
            options: ['Moves only ~1/N of keys instead of reshuffling nearly the entire dataset', 'Eliminates network latency', 'Removes the need for backups', 'Uses no hash function'],
            correctOptionIndex: 0,
            explanation: 'Consistent hashing minimizes costly data migration during cluster scaling.'
          },
          {
            prompt: 'How do you fix the "user saved profile, refreshed immediately, and saw old data" bug caused by Read Replica lag?',
            options: ['Delete the cache', 'Route immediate post-write reads for that user to the Primary node (read-your-writes)', 'Disable replication', 'Use slower SQL'],
            correctOptionIndex: 1,
            explanation: 'Reading from the primary right after a write guarantees read-your-own-writes consistency.'
          }
        ]
      }
    ]
  }
];
