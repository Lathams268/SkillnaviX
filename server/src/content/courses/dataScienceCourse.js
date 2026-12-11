/**
 * Complete hand-written Data Science Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with verified pure Python 3 programs + exact outputs, tables/diagrams,
 * hints & hidden solutions, and gate test questions.
 */

export const DATA_SCIENCE_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Descriptive statistics, data cleaning, missing values, outliers, and exploratory data analysis.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Descriptive Statistics, Outliers & Data Cleaning',
        topic: 'Data Cleaning & Statistics',
        summary: 'Compute mean, median, variance, IQR outlier bounds, and clean messy tabular data reliably.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Statistics Fundamentals for Data Science',
            channel: 'StatQuest with Josh Starmer',
            url: 'https://www.youtube.com/watch?v=qBigTkBLU6g',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# Descriptive Statistics, Outliers & Data Cleaning

## 1. Central Tendency, Dispersion & IQR Outlier Detection

### Definition
**Data cleaning** fixes missing, duplicate, or invalid values before analysis, while **descriptive statistics** summarize a dataset's center (mean, median) and spread (standard deviation, IQR).

### Detailed Theory: What, Why & How It Works
- **Why Median beats Mean on skewed data:** One extreme salary outlier pulls the mean sharply upward, whereas the **median** (50th percentile) stays robust.
- **Tukey's IQR Outlier Rule:** \`IQR = Q3 - Q1\`. Any point below \`Q1 - 1.5 * IQR\` or above \`Q3 + 1.5 * IQR\` is flagged as an outlier.

| Metric | Sensitive to Outliers? | Best For |
| --- | --- | --- |
| **Mean** | Yes (high) | Symmetric bell-shaped distributions |
| **Median** | No (robust) | Skewed data (salaries, house prices, latency) |
| **Std Dev** | Yes | Spread around mean |
| **IQR (Q3 - Q1)** | No (robust) | Skewed spread & outlier detection |

### Real-Life Example
If 9 students in a placement batch get 8 LPA and 1 gets 80 LPA, the mean jumps to 15.2 LPA—misleadingly high—while the median stays at 8 LPA, accurately reflecting the typical student.

### Syntax
\`\`\`python
import statistics
mean_val = statistics.mean(values)
median_val = statistics.median(values)
stdev_val = statistics.stdev(values)
\`\`\`

### Sample Program & Output
\`\`\`python
import statistics

raw = [70, 72, None, 75, 78, 80, 250]
clean = [x for x in raw if x is not None]
med = statistics.median(clean)
imputed = [med if x is None else x for x in raw]

q1, _, q3 = statistics.quantiles(clean, n=4)
iqr = q3 - q1
upper_fence = q3 + 1.5 * iqr
outliers = [x for x in clean if x > upper_fence]

print("Mean:", round(statistics.mean(clean), 2), "| Median:", med)
print("Imputed missing with median:", imputed)
print("Outliers (> upper fence):", outliers)
\`\`\`

**Output:**
\`\`\`output
Mean: 104.17 | Median: 76.5
Imputed missing with median: [70, 72, 76.5, 75, 78, 80, 250]
Outliers (> upper fence): [250]
\`\`\`

### Line-by-Line Explanation
- **Lines 3–6:** Strips \`None\` values, computes the robust median (\`76.5\`), and imputes missing entries with the median.
- **Lines 8–11:** Computes quartiles via \`statistics.quantiles\`, derives Tukey's upper fence, and flags \`250\` as an outlier.

### Key Points to Remember
- Always inspect missingness patterns before dropping rows—dropping can bias small datasets.
- Compute imputation statistics (median/mean) **only on the training split** to avoid data leakage.

### Common Mistakes
- **Imputing missing numbers with \`0\`:** Turns missing temperatures or ages into artificial zeros that distort models.
- **Reporting only the mean for skewed metrics:** Always pair mean with median and IQR/p95.

### Interview Questions & Answers
- **Q1: When should you impute missing values with the median instead of the mean?**
  **Answer:** Whenever the feature distribution is skewed or contains outliers, because the median resists extreme values.
- **Q2: What is data leakage during preprocessing?**
  **Answer:** Using information from the test set (like computing global mean/scaling across train+test before splitting) so test metrics look artificially inflated.

### Practice Problems

**Problem 1:** Compute mean and median for \`[10, 12, 14, 16, 100]\` rounded to 1 decimal place.

<details>
<summary>Show Hint</summary>
Call \`statistics.mean(nums)\` and \`statistics.median(nums)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import statistics
nums = [10, 12, 14, 16, 100]
print(f"Mean={statistics.mean(nums):.1f}, Median={statistics.median(nums):.1f}")
\`\`\`

**Output:**
\`\`\`output
Mean=30.4, Median=14.0
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which measure of center is most resistant to extreme outliers?',
            options: ['Arithmetic Mean', 'Median', 'Range', 'Variance'],
            correctOptionIndex: 1,
            explanation: 'Median depends only on middle rank order and ignores extreme values.'
          },
          {
            prompt: 'What is the Interquartile Range (IQR)?',
            options: ['Max - Min', 'Q3 - Q1', 'Mean - Median', 'Q2 / Q1'],
            correctOptionIndex: 1,
            explanation: 'IQR spans the middle 50% of data: Q3 minus Q1.'
          },
          {
            prompt: 'When computing scaling or imputation statistics for ML, which split should they be fit on?',
            options: ['Full dataset before split', 'Training set only', 'Test set only', 'Random noise'],
            correctOptionIndex: 1,
            explanation: 'Fitting transformers on the full dataset leaks test statistics into training.'
          },
          {
            prompt: 'Why is filling missing exam scores with 0 usually wrong?',
            options: ['Zero is not an int', 'It biases the average downward by treating missingness as a 0% score', 'Python forbids 0', 'It breaks CSV files'],
            correctOptionIndex: 1,
            explanation: 'Missing data is not equivalent to a real measurement of zero.'
          },
          {
            prompt: 'According to Tukey rule, values above what threshold are flagged as high outliers?',
            options: ['Q3 + 0.5 * IQR', 'Q3 + 1.5 * IQR', 'Mean + 0.5', 'Q1 + IQR'],
            correctOptionIndex: 1,
            explanation: 'Tukey upper fence is Q3 + 1.5 * IQR.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Exploratory Data Analysis & Feature Scaling',
        topic: 'EDA & Feature Engineering',
        summary: 'Detect correlations, normalize features with Min-Max and Z-score scaling, and one-hot encode categories.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Feature Engineering & Scaling Explained',
            channel: 'Krish Naik',
            url: 'https://www.youtube.com/watch?v=mnKm3YP56PY',
            duration: '16 min'
          }
        ],
        notesMarkdown: `# Exploratory Data Analysis & Feature Scaling

## 1. Correlation, Scaling (Min-Max vs Z-Score) & Encoding

### Definition
**Exploratory Data Analysis (EDA)** uncovers patterns and correlations before modeling, while **feature engineering** transforms raw columns (scaling numeric ranges, one-hot encoding categories) into clean numeric signals algorithms can learn from.

### Detailed Theory: What, Why & How It Works

| Scaler | Formula | Output Range | Best For |
| --- | --- | --- | --- |
| **Min-Max Normalization** | \`(x - min) / (max - min)\` | \`[0, 1]\` | Bounded inputs, images, neural nets |
| **Z-Score Standardization** | \`(x - mean) / std\` | Mean \`0\`, Std \`1\` | Linear/logistic regression, SVM, PCA, KNN |

- **Why scaling matters:** Distance-based models (KNN, K-Means) and gradient descent get dominated by large-magnitude columns (e.g., Salary \`800000\` vs CGPA \`8.5\`) unless features share comparable scale.

### Real-Life Example
Comparing a student's height in millimeters (\`1720\`) and CGPA (\`8.6\`) without scaling makes height 200x louder than CGPA in a distance formula—standardizing puts both on equal footing.

### Syntax
\`\`\`python
z_scores = [(x - mu) / sigma for x in values]
min_max = [(x - lo) / (hi - lo) for x in values]
\`\`\`

### Sample Program & Output
\`\`\`python
import math

xs = [10, 20, 30, 40, 50]
mu = sum(xs) / len(xs)
sigma = math.sqrt(sum((x - mu) ** 2 for x in xs) / len(xs))
z = [round((x - mu) / sigma, 2) for x in xs]
mm = [(x - min(xs)) / (max(xs) - min(xs)) for x in xs]

# One-hot encode branch categories
categories = ["CSE", "ECE", "ME"]
row = "ECE"
one_hot = [1 if c == row else 0 for c in categories]

print("Z-scores:", z)
print("Min-Max:", mm)
print("One-hot ECE:", one_hot)
\`\`\`

**Output:**
\`\`\`output
Z-scores: [-1.41, -0.71, 0.0, 0.71, 1.41]
Min-Max: [0.0, 0.25, 0.5, 0.75, 1.0]
One-hot ECE: [0, 1, 0]
\`\`\`

### Line-by-Line Explanation
- **Lines 3–7:** Computes population mean \`30\`, std \`14.14\`, Z-scores centered at \`0\`, and Min-Max values in \`[0, 1]\`.
- **Lines 10–12:** Converts nominal category \`"ECE"\` into binary indicator vector \`[0, 1, 0]\` without implying false numeric ordering.

### Key Points to Remember
- **Correlation does not imply causation**—two variables can move together due to a hidden confounding factor.
- Use **One-Hot Encoding** for nominal categories (\`"CSE"\`, \`"ECE"\`); use **Ordinal Encoding** only when categories have natural order (\`"Basic" < "Intermediate" < "Advanced"\`).

### Common Mistakes
- **Label-encoding nominal categories as \`0, 1, 2\` for linear regression:** Tricks the model into thinking \`ME (2) = 2 * ECE (1)\`.
- **Scaling tree-based models unnecessarily:** Decision Trees / Random Forests split on thresholds and are invariant to monotonic scaling.

### Interview Questions & Answers
- **Q1: Which algorithms require feature scaling and which do not?**
  **Answer:** Distance/gradient-based models (KNN, K-Means, SVM, Linear/Logistic Regression, Neural Nets, PCA) require scaling; tree models (Decision Trees, Random Forest, XGBoost) generally do not.
- **Q2: What does Pearson correlation \`r = -0.95\` mean?**
  **Answer:** A very strong negative linear relationship: as X increases, Y decreases nearly linearly.

### Practice Problems

**Problem 1:** Normalize \`[50, 75, 100]\` into \`[0, 1]\` using Min-Max scaling.

<details>
<summary>Show Hint</summary>
Apply \`(x - 50) / (100 - 50)\` to each value.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
vals = [50, 75, 100]
lo, hi = min(vals), max(vals)
print([(x - lo) / (hi - lo) for x in vals])
\`\`\`

**Output:**
\`\`\`output
[0.0, 0.5, 1.0]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What are the mean and standard deviation of a Z-score standardized feature?',
            options: ['Mean 1, Std 0', 'Mean 0, Std 1', 'Mean 0.5, Std 0.5', 'Mean 100, Std 10'],
            correctOptionIndex: 1,
            explanation: 'Z-score subtracts the mean and divides by standard deviation, yielding mean 0 and std 1.'
          },
          {
            prompt: 'Which encoding avoids introducing artificial numerical ordering for nominal categories like City?',
            options: ['One-Hot Encoding', 'Multiplying by 100', 'Random floats', 'Log transform'],
            correctOptionIndex: 0,
            explanation: 'One-hot encoding creates independent binary indicator columns per category.'
          },
          {
            prompt: 'Which family of algorithms is largely invariant to feature scaling?',
            options: ['K-Nearest Neighbors', 'K-Means Clustering', 'Decision Trees & Random Forests', 'Support Vector Machines'],
            correctOptionIndex: 2,
            explanation: 'Trees split on feature rank thresholds rather than Euclidean distances.'
          },
          {
            prompt: 'What does Min-Max scaling map values into?',
            options: ['[-inf, +inf]', '[0, 1]', '[-10, 10]', 'Integers only'],
            correctOptionIndex: 1,
            explanation: '(x - min) / (max - min) maps the minimum to 0 and maximum to 1.'
          },
          {
            prompt: 'What does a Pearson correlation of 0 guarantee?',
            options: ['Variables are completely independent', 'No LINEAR correlation (a non-linear pattern may still exist)', 'Data is empty', 'Both variables are equal'],
            correctOptionIndex: 1,
            explanation: 'Pearson r measures only linear relationships; e.g., y = x^2 centered at 0 has r = 0.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Data aggregation pipelines, group-by analytics, hypothesis testing, p-values, and A/B experiments.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Group-By Analytics, Joins & ETL Pipelines',
        topic: 'ETL & Data Aggregation',
        summary: 'Design idempotent Extract-Transform-Load pipelines, inner/left joins, and grouped aggregations.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'ETL Pipelines & Data Wrangling Explained',
            channel: 'IBM Technology',
            url: 'https://www.youtube.com/watch?v=OW5OgzTd1SA',
            duration: '10 min'
          }
        ],
        notesMarkdown: `# Group-By Analytics, Joins & ETL Pipelines

## 1. Extract-Transform-Load (ETL) & Relational Joins

### Definition
An **ETL pipeline** extracts raw records from sources, cleans/joins/aggregates them during **Transform**, and loads clean analytical tables—while **Group-By** summarizes metrics per segment (department, date, domain).

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Raw CSV / APIs ---> [ Extract ] ---> [ Clean, Dedupe, Join, Aggregate ] ---> [ Load Analytics Table ]
\`\`\`

| Join Type | Rows Kept | Missing Right Match |
| --- | --- | --- |
| **INNER JOIN** | Only matching keys in both tables | Dropped |
| **LEFT JOIN** | All left rows + matching right rows | Filled with \`NULL\` |

### Real-Life Example
Computing average placement readiness per branch requires joining \`students\` with \`test_attempts\` via a **LEFT JOIN** (so students with 0 attempts aren't silently erased!) and grouping by branch.

### Syntax
\`\`\`python
from collections import defaultdict
groups = defaultdict(list)
for row in rows:
    groups[row["branch"]].append(row["score"])
\`\`\`

### Sample Program & Output
\`\`\`python
from collections import defaultdict

students = [
    {"id": 1, "branch": "CSE"},
    {"id": 2, "branch": "CSE"},
    {"id": 3, "branch": "ECE"},
]
scores = {1: 88, 2: 76}  # student 3 has no attempt yet

# Left-join + group-by average
by_branch = defaultdict(list)
for s in students:
    sc = scores.get(s["id"])
    if sc is not None:
        by_branch[s["branch"]].append(sc)
    else:
        by_branch[s["branch"]]  # preserve branch key

summary = {
    b: (round(sum(vals) / len(vals), 1) if vals else None)
    for b, vals in sorted(by_branch.items())
}
print("Branch avg scores:", summary)
\`\`\`

**Output:**
\`\`\`output
Branch avg scores: {'CSE': 82.0, 'ECE': None}
\`\`\`

### Line-by-Line Explanation
- **Lines 10–18:** Performs a left-join lookup by \`student.id\` so \`ECE\` remains visible with \`None\` instead of disappearing silently.
- **Lines 20–24:** Computes branch averages cleanly and sorts keys for deterministic reporting.

### Key Points to Remember
- Make ETL jobs **idempotent**: running the same day's batch twice must not double-count rows (use unique dedupe keys / \`UPSERT\`).
- Check row counts **before and after every join**—many-to-many joins silently multiply rows and inflate sums!

### Common Mistakes
- **Using INNER JOIN when counting total users:** Drops inactive users and exaggerates engagement rates.
- **Unintended join fan-out:** Joining a 1-row user table to a 10-row attempts table before summing user fees multiplies fees by 10x!

### Interview Questions & Answers
- **Q1: What is the difference between ETL and ELT?**
  **Answer:** **ETL** transforms data on a staging server before loading into the warehouse; **ELT** loads raw data directly into a scalable cloud warehouse (BigQuery/Snowflake) and transforms it inside using SQL/dbt.
- **Q2: Why is idempotency crucial in scheduled data pipelines?**
  **Answer:** Network failures cause retries; an idempotent job produces the exact same final table state whether run once or three times.

### Practice Problems

**Problem 1:** Aggregate total revenue per product from \`[("Book", 300), ("Pen", 50), ("Book", 450)]\`.

<details>
<summary>Show Hint</summary>
Accumulate \`totals[item] = totals.get(item, 0) + price\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
sales = [("Book", 300), ("Pen", 50), ("Book", 450)]
totals = {}
for item, price in sales:
    totals[item] = totals.get(item, 0) + price
print(sorted(totals.items()))
\`\`\`

**Output:**
\`\`\`output
[('Book', 750), ('Pen', 50)]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which join preserves ALL rows from the left table even when no matching row exists on the right?',
            options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NATURAL ONLY'],
            correctOptionIndex: 1,
            explanation: 'LEFT JOIN retains every left row and fills unmatched right columns with NULL.'
          },
          {
            prompt: 'What does it mean for an ETL pipeline job to be idempotent?',
            options: ['It deletes the DB every run', 'Re-running it with the same input produces the exact same output without duplicates', 'It only runs on Mondays', 'It skips validation'],
            correctOptionIndex: 1,
            explanation: 'Idempotency makes retries safe by preventing duplicate rows or double counting.'
          },
          {
            prompt: 'What is a common danger when joining two tables that share duplicate join keys (many-to-many)?',
            options: ['Syntax error', 'Row fan-out that silently inflates SUM() totals', 'Tables become read-only', 'Keys sort backwards'],
            correctOptionIndex: 1,
            explanation: 'Unexpected many-to-many joins multiply rows and distort downstream aggregations.'
          },
          {
            prompt: 'How does ELT differ from traditional ETL?',
            options: ['ELT loads raw data into the warehouse first, then transforms in place', 'ELT has no extract step', 'ELT forbids SQL', 'They are identical'],
            correctOptionIndex: 0,
            explanation: 'ELT leverages modern cloud warehouse compute to transform after loading.'
          },
          {
            prompt: 'Which SQL clause filters groups AFTER aggregation (e.g., branches with AVG(score) > 75)?',
            options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
            correctOptionIndex: 1,
            explanation: 'WHERE filters individual rows before grouping; HAVING filters aggregated groups.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Hypothesis Testing, p-Values & A/B Experiments',
        topic: 'Hypothesis Testing & A/B Testing',
        summary: 'Formulate null/alternative hypotheses, interpret p-values and confidence intervals, and avoid A/B peeking traps.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'p-Values and Hypothesis Testing Clearly Explained',
            channel: 'StatQuest with Josh Starmer',
            url: 'https://www.youtube.com/watch?v=vemZtEM63GY',
            duration: '12 min'
          }
        ],
        notesMarkdown: `# Hypothesis Testing, p-Values & A/B Experiments

## 1. Null Hypothesis, Z-Test & Statistical Significance

### Definition
**Hypothesis testing** uses probability to test whether an observed difference between two groups (like Variant A vs Variant B) is real or likely due to random chance under the **null hypothesis ($H_0$)**.

### Detailed Theory: What, Why & How It Works
- **Key terms:**
  - **Null Hypothesis ($H_0$):** No real difference (\`p_B = p_A\`).
  - **p-value:** The probability of seeing a result at least as extreme as observed *assuming $H_0$ is true*. If \`p < alpha\` (commonly \`0.05\`), we reject $H_0$.
  - **Type I Error ($\alpha$):** False positive (shipping a change that actually has no effect).
  - **Type II Error ($\beta$):** False negative (missing a genuine improvement; Power = \`1 - beta\`).

| Reality \\ Decision | Fail to Reject $H_0$ | Reject $H_0$ |
| --- | --- | --- |
| **$H_0$ True (No effect)** | Correct | **Type I Error (False Positive, $\alpha$)** |
| **$H_0$ False (Real lift)** | **Type II Error (False Negative, $\beta$)** | Correct (**Power = $1-\beta$**) |

### Real-Life Example
Before launching a new Study Notes layout to 10,000 students, you split users 50/50 into Control (A) and Treatment (B) and run a two-proportion Z-test to verify whether the higher quiz pass rate in B is statistically significant rather than lucky noise.

### Syntax
\`\`\`python
import math
# Two-sided p-value from Z-statistic using complementary error function
p_value = math.erfc(abs(z_stat) / math.sqrt(2))
\`\`\`

### Sample Program & Output
\`\`\`python
import math

def two_prop_z_test(conv_a, n_a, conv_b, n_b):
    p_a, p_b = conv_a / n_a, conv_b / n_b
    p_pool = (conv_a + conv_b) / (n_a + n_b)
    se = math.sqrt(p_pool * (1 - p_pool) * (1 / n_a + 1 / n_b))
    z = (p_b - p_a) / se
    p_val = math.erfc(abs(z) / math.sqrt(2))
    return p_a, p_b, z, p_val

pa, pb, z, pval = two_prop_z_test(300, 1000, 355, 1000)
print(f"Rate A={pa:.3f}, Rate B={pb:.3f}, z={z:.2f}, p={pval:.4f}")
print("Significant at alpha=0.05:", pval < 0.05)
\`\`\`

**Output:**
\`\`\`output
Rate A=0.300, Rate B=0.355, z=2.62, p=0.0088
Significant at alpha=0.05: True
\`\`\`

### Line-by-Line Explanation
- **Lines 3–9:** Computes conversion rates, pooled standard error, Z-statistic (\`2.62\`), and exact two-sided p-value via \`math.erfc\`.
- **Lines 11–13:** Since \`p = 0.0088 < 0.05\`, the 5.5% lift is statistically significant!

### Key Points to Remember
- **p-value is NOT the probability that $H_0$ is true**—it is \`P(data as extreme | H0 is true)\`.
- Always fix sample size *before* starting an A/B test; stopping early the moment \`p < 0.05\` ("peeking") inflates false positives dramatically.
- Distinguish **statistical significance** from **practical significance** (a 0.05% lift with 10M users may be significant yet useless).

### Common Mistakes
- **Multiple testing without correction:** Testing 20 metrics at \`alpha = 0.05\` yields ~1 false positive by pure chance!
- **Sample Ratio Mismatch (SRM):** If a 50/50 split delivers 53% to A and 47% to B, your randomization is buggy—do not trust the test!

### Interview Questions & Answers
- **Q1: What is a p-value in plain English?**
  **Answer:** Assuming there is truly no difference ($H_0$), the p-value is how likely you would see an effect at least as big as yours purely by random luck.
- **Q2: Why is peeking at an A/B test every day and stopping once \`p < 0.05\` invalid?**
  **Answer:** Repeated significance tests inflate the overall Type I error rate well above 5%; use pre-committed sample sizes or sequential testing methods.

### Practice Problems

**Problem 1:** Compute the 95% confidence interval \`p +/- 1.96 * sqrt(p*(1-p)/n)\` for \`p = 0.60\` with \`n = 400\`.

<details>
<summary>Show Hint</summary>
Calculate \`margin = 1.96 * math.sqrt(0.6 * 0.4 / 400)\` and print \`(p - margin, p + margin)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
p, n = 0.60, 400
margin = 1.96 * math.sqrt(p * (1 - p) / n)
print(f"95% CI: [{p - margin:.3f}, {p + margin:.3f}]")
\`\`\`

**Output:**
\`\`\`output
95% CI: [0.552, 0.648]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What is a Type I Error in hypothesis testing?',
            options: ['Missing a real effect', 'Rejecting a true null hypothesis (false positive)', 'Using a large sample', 'Computing the median'],
            correctOptionIndex: 1,
            explanation: 'Type I error (alpha) is concluding an effect exists when H0 is actually true.'
          },
          {
            prompt: 'If alpha = 0.05 and your two-sided p-value is 0.0088, what is the standard decision?',
            options: ['Reject H0 (statistically significant)', 'Fail to reject H0', 'Discard all data', 'Increase alpha to 0.5'],
            correctOptionIndex: 0,
            explanation: 'Because 0.0088 < 0.05, the result is statistically significant at the 5% level.'
          },
          {
            prompt: 'Why is stopping an A/B test early as soon as p drops below 0.05 problematic?',
            options: ['Makes code slower', 'Inflates the false-positive rate well above alpha', 'Breaks HTTPS', 'Reduces sample variance to 0'],
            correctOptionIndex: 1,
            explanation: 'Repeated peeking creates a multiple-comparisons problem that inflates Type I errors.'
          },
          {
            prompt: 'What is Statistical Power?',
            options: ['alpha', '1 - beta (probability of detecting a true effect when it exists)', 'p-value * 100', 'Mean / Std'],
            correctOptionIndex: 1,
            explanation: 'Power = 1 - beta, commonly targeted at 80% or higher.'
          },
          {
            prompt: 'What does a Sample Ratio Mismatch (SRM) in a 50/50 A/B test indicate?',
            options: ['Huge win for Variant B', 'A bug in traffic splitting/logging that invalidates test results', 'High statistical power', 'Normal behavior'],
            correctOptionIndex: 1,
            explanation: 'Significant deviation from expected 50/50 assignment indicates randomization or instrumentation bias.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Time-series forecasting, moving averages, stationarity, and production data quality monitoring.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Time-Series Analysis & Forecasting',
        topic: 'Time-Series Forecasting',
        summary: 'Decompose trend and seasonality, apply moving averages and exponential smoothing, and use time-ordered splits.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Time Series Forecasting Fundamentals',
            channel: 'Ritvikmath',
            url: 'https://www.youtube.com/watch?v=e8Yw4alG16Q',
            duration: '14 min'
          }
        ],
        notesMarkdown: `# Time-Series Analysis & Forecasting

## 1. Trend, Seasonality, Smoothing & Temporal Validation

### Definition
A **time series** is a sequence of measurements ordered chronologically (\`y_1, y_2, ..., y_t\`), where forecasting predicts future values by modeling **trend**, **seasonality**, and short-term autocorrelation.

### Detailed Theory: What, Why & How It Works
- **Never random-shuffle time series for train/test split!** Random splitting leaks future points into training. Always use **chronological walk-forward splits** (train on past, test on future).
- **Simple Exponential Smoothing (SES):** \`S_t = alpha * y_t + (1 - alpha) * S_{t-1}\` gives exponentially higher weight to recent observations (\`0 < alpha <= 1\`).

| Method | Weights | Captures Trend? | Best For |
| --- | --- | --- | --- |
| **Simple Moving Average (SMA)** | Equal over last \`k\` steps | Lags behind trend | Noisy flat series |
| **Exponential Smoothing (SES)** | Decaying weights (\`alpha\`) | No (Holt's adds trend) | Fast short-term level updates |
| **ARIMA / SARIMA** | Autoregressive + differencing + MA | Yes (via differencing) | Stationary/seasonal univariate series |

### Real-Life Example
Predicting daily active students on SkillnaviX before campus exams combines an upward **trend** (more colleges onboarding) plus weekly **seasonality** (peaks on evenings and weekends).

### Syntax
\`\`\`python
level = series[0]
for y in series[1:]:
    level = alpha * y + (1 - alpha) * level
\`\`\`

### Sample Program & Output
\`\`\`python
def moving_avg(series, k):
    return [round(sum(series[i - k:i]) / k, 2) for i in range(k, len(series) + 1)]

def exp_smooth_forecast(series, alpha=0.4):
    level = series[0]
    for y in series[1:]:
        level = alpha * y + (1 - alpha) * level
    return round(level, 2)

daily_users = [100, 110, 105, 120, 130, 125]
print("3-day SMA:", moving_avg(daily_users, 3))
print("SES next forecast (alpha=0.4):", exp_smooth_forecast(daily_users, 0.4))
\`\`\`

**Output:**
\`\`\`output
3-day SMA: [105.0, 111.67, 118.33, 125.0]
SES next forecast (alpha=0.4): 121.03
\`\`\`

### Line-by-Line Explanation
- **Lines 1–2:** Computes rolling 3-day simple moving averages across consecutive windows.
- **Lines 4–8:** Recursively blends each new observation (\`40%\`) with the prior smoothed level (\`60%\`) to forecast day 7 (\`121.03\`).

### Key Points to Remember
- **Stationarity** (constant mean & variance over time) is required by ARMA/ARIMA; apply first-order differencing \`y_t - y_{t-1}\` to remove linear trends.
- Measure forecast error with **MAE** or **RMSE** (be cautious with MAPE when actual values can be \`0\`).

### Common Mistakes
- **Randomly splitting time-series rows into train/test:** Causes severe future data leakage and fake 99% accuracy!
- **Using MAPE on zero-demand days:** Divides by zero!

### Interview Questions & Answers
- **Q1: Why can't you use standard random K-Fold cross-validation on time-series data?**
  **Answer:** Random folds allow the model to train on Tuesday and Thursday while predicting Wednesday, leaking future information that won't exist in production. Use expanding/rolling walk-forward validation.
- **Q2: What does differencing (\`y_t - y_{t-1}\`) achieve?**
  **Answer:** It removes deterministic linear trends to help make a non-stationary series stationary.

### Practice Problems

**Problem 1:** Compute the first-order differences \`[y[i] - y[i-1]]\` for \`[10, 14, 19, 25]\`.

<details>
<summary>Show Hint</summary>
Use a list comprehension \`[s[i] - s[i - 1] for i in range(1, len(s))]\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
s = [10, 14, 19, 25]
print("First differences:", [s[i] - s[i - 1] for i in range(1, len(s))])
\`\`\`

**Output:**
\`\`\`output
First differences: [4, 5, 6]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why must time-series data NEVER be randomly shuffled before splitting into train and test sets?',
            options: ['Python forbids shuffling lists', 'Future values leak into training, causing unrealistic validation scores', 'It slows down addition', 'It removes seasonality'],
            correctOptionIndex: 1,
            explanation: 'Forecasting models must only train on past timestamps to predict future timestamps.'
          },
          {
            prompt: 'In Simple Exponential Smoothing, what does a higher alpha (closer to 1.0) do?',
            options: ['Weights the most recent observations more heavily', 'Ignores recent data', 'Computes a median', 'Creates negative forecasts'],
            correctOptionIndex: 0,
            explanation: 'Higher alpha reacts faster to recent changes and decays older points more quickly.'
          },
          {
            prompt: 'Which transformation commonly helps turn a trending time series into a stationary series?',
            options: ['First-order differencing (y_t - y_{t-1})', 'Sorting values ascending', 'Multiplying by 2', 'Replacing with zeros'],
            correctOptionIndex: 0,
            explanation: 'Differencing removes linear trends so mean stays roughly constant over time.'
          },
          {
            prompt: 'When does MAPE (Mean Absolute Percentage Error) break down?',
            options: ['When actual values are 0 (division by zero)', 'When values are integers', 'When n > 100', 'Never'],
            correctOptionIndex: 0,
            explanation: 'MAPE divides by actual y_t, which is undefined when y_t = 0.'
          },
          {
            prompt: 'What validation scheme is best for evaluating forecasting models?',
            options: ['Random 5-fold CV', 'Walk-forward (time-series expanding/rolling) validation', 'Train = Test', 'Reverse order'],
            correctOptionIndex: 1,
            explanation: 'Walk-forward validation evaluates multiple chronological cutoffs strictly in time order.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Data Drift, Quality Checks & Analytics Monitoring',
        topic: 'Data Quality & Drift Monitoring',
        summary: 'Monitor schema contracts, freshness, null spikes, and distribution drift (PSI) in production data systems.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Data Drift & Model Monitoring Explained',
            channel: 'Evidently AI',
            url: 'https://www.youtube.com/watch?v=9x8C6oY9q8E',
            duration: '13 min'
          }
        ],
        notesMarkdown: `# Data Drift, Quality Checks & Analytics Monitoring

## 1. Schema Contracts, Data Drift & Population Stability Index (PSI)

### Definition
**Data quality monitoring** automatically validates incoming datasets for schema breaks, null spikes, and staleness, while **data drift** detects when live feature distributions shift away from training baselines.

### Detailed Theory: What, Why & How It Works
- **Two main production shifts:**
  - **Covariate (Data) Drift:** Input distribution \`P(X)\` shifts (e.g., mobile traffic suddenly surges from 30% to 80%).
  - **Concept Drift:** The relationship \`P(Y | X)\` itself changes (e.g., new hiring criteria change which skills get shortlisted).
- **Population Stability Index (PSI):** \`PSI = sum((actual_i - expected_i) * ln(actual_i / expected_i))\`.

| PSI Value | Interpretation | Action |
| --- | --- | --- |
| \`< 0.10\` | Negligible shift | No action needed |
| \`0.10 - 0.25\` | Moderate shift | Investigate features & monitor closely |
| \`> 0.25\` | Significant drift | Alert team & retrain/recalibrate |

### Real-Life Example
A data quality gate is like a **water-quality sensor at a treatment plant**: instead of discovering tainted water after complaints arrive, automated alerts fire the second turbidity (null rate or PSI) crosses a threshold.

### Syntax
\`\`\`python
psi = sum((a - e) * math.log(a / e) for e, a in zip(expected, actual))
\`\`\`

### Sample Program & Output
\`\`\`python
import math

def compute_psi(expected_probs, actual_probs, eps=1e-6):
    total = 0.0
    for e, a in zip(expected_probs, actual_probs):
        e = max(e, eps)
        a = max(a, eps)
        total += (a - e) * math.log(a / e)
    return round(total, 4)

stable = compute_psi([0.50, 0.30, 0.20], [0.48, 0.31, 0.21])
drifted = compute_psi([0.50, 0.30, 0.20], [0.15, 0.35, 0.50])
print("Stable PSI:", stable, "| Alert:", stable > 0.25)
print("Drifted PSI:", drifted, "| Alert:", drifted > 0.25)
\`\`\`

**Output:**
\`\`\`output
Stable PSI: 0.0016 | Alert: False
Drifted PSI: 0.704 | Alert: True
\`\`\`

### Line-by-Line Explanation
- **Lines 3–9:** Clamps probabilities by \`eps\` to avoid \`log(0)\` and sums the symmetric KL-like PSI terms across buckets.
- **Lines 11–14:** Shows a tiny shift yields \`PSI = 0.0016\` (safe), while a major shift yields \`0.704\` (triggers drift alert!).

### Key Points to Remember
- Enforce 4 pillars of data observability: **Freshness, Volume, Schema, and Distribution**.
- Always track **upstream schema contracts** (expected column types, non-null constraints, valid ranges) before writing to warehouse tables.

### Common Mistakes
- **Silently letting \`NULL\` rates jump from 1% to 40%:** Dashboards keep rendering numbers—just completely wrong ones!
- **Forgetting \`eps\` smoothing in PSI/KL calculations:** Empty buckets crash with \`ValueError: math domain error\`.

### Interview Questions & Answers
- **Q1: What is the difference between Data Drift and Concept Drift?**
  **Answer:** Data drift means input feature distributions \`P(X)\` changed; concept drift means the underlying mapping \`P(Y | X)\` between inputs and outcomes changed.
- **Q2: How do you catch broken upstream data before it corrupts dashboards?**
  **Answer:** Run automated data contract checks (row count bounds, schema types, null %, uniqueness, freshness SLA) as a blocking gate in the pipeline.

### Practice Problems

**Problem 1:** Write a null-rate validator that flags a column if \`null_count / total > 0.05\`, testing \`[10, None, 20, 30, 40]\`.

<details>
<summary>Show Hint</summary>
Count \`sum(1 for x in col if x is None)\` and divide by \`len(col)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
col = [10, None, 20, 30, 40]
null_rate = sum(1 for x in col if x is None) / len(col)
print(f"Null rate={null_rate:.2f}, Alert={null_rate > 0.05}")
\`\`\`

**Output:**
\`\`\`output
Null rate=0.20, Alert=True
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which shift occurs when the relationship P(Y | X) between inputs and target changes over time?',
            options: ['Schema drift', 'Concept drift', 'Hardware drift', 'Compression drift'],
            correctOptionIndex: 1,
            explanation: 'Concept drift means the target definition or real-world input-to-output mapping has changed.'
          },
          {
            prompt: 'In Population Stability Index (PSI), what threshold commonly indicates significant distribution drift?',
            options: ['PSI > 0.25', 'PSI > 0.001', 'PSI < 0', 'PSI == 0'],
            correctOptionIndex: 0,
            explanation: 'PSI < 0.10 is negligible, 0.10-0.25 is moderate, and > 0.25 indicates significant drift.'
          },
          {
            prompt: 'Which four dimensions form the core of production data observability?',
            options: ['Colors, fonts, icons, padding', 'Freshness, volume, schema, and distribution', 'Only CPU usage', 'Only SQL syntax'],
            correctOptionIndex: 1,
            explanation: 'Monitoring freshness, volume, schema, and distribution catches silent pipeline failures early.'
          },
          {
            prompt: 'Why add a tiny epsilon (e.g., 1e-6) when computing PSI across histogram buckets?',
            options: ['Makes PSI negative', 'Prevents division by zero and log(0) errors on empty buckets', 'Doubles sample size', 'Rounds to integers'],
            correctOptionIndex: 1,
            explanation: 'Clamping prevents math domain errors if a bucket temporarily has 0% share.'
          },
          {
            prompt: 'What is a Data Contract?',
            options: ['A sales invoice', 'An explicit agreed schema, type, nullability, and SLA specification between data producers and consumers', 'A password policy', 'A sorting algorithm'],
            correctOptionIndex: 1,
            explanation: 'Data contracts prevent surprise upstream breaking changes.'
          }
        ]
      }
    ]
  }
];
