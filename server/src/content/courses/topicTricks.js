/**
 * Curated, topic-specific Tricks & Shortcuts appended cleanly into every lesson
 * that doesn't already include a "Tricks & Shortcuts" or "Formulas & Shortcuts" heading.
 */

const TRICKS_BY_TOPIC = {
  'Python Fundamentals': `- **Swap two variables without a temp variable:** \`a, b = b, a\` uses tuple unpacking in 1 line.
- **Chain comparisons cleanly:** Write \`70 <= score <= 100\` instead of \`score >= 70 and score <= 100\`.
- **Reverse any string or list quickly:** \`s[::-1]\` reverses cleanly via negative-step slicing.`,

  'Functions & Collections': `- **Fast frequency counting:** \`collections.Counter(items)\` counts every item in O(n) with \`.most_common(k)\` built in.
- **Merge two dicts cleanly (Python 3.9+):** \`merged = d1 | d2\` returns a new merged dict without mutating \`d1\`.`,

  'Python OOP & Exceptions': `- **Cut boilerplate 80%:** Use \`@dataclass(frozen=True)\` for clean immutable value objects with auto \`__init__\`, \`__repr__\`, and \`__eq__\`.
- **Re-raise preserving full traceback:** Inside \`except\`, write bare \`raise\` (not \`raise err\`) to keep the original stack trace intact.`,

  'Files, Iterators & Decorators': `- **Read large files in O(1) RAM:** Iterate \`for line in f:\` directly instead of \`f.readlines()\`.
- **Chain multiple iterables lazily:** \`itertools.chain(a, b)\` avoids allocating a combined list.`,

  'Asyncio & Memory Management': `- **Fan-out concurrent I/O safely:** Bound concurrency with \`asyncio.Semaphore(10)\` so you don't overwhelm downstream APIs.
- **Cut object RAM by ~40%:** Add \`__slots__ = ('x', 'y')\` on classes with millions of small instances.`,

  'Testing & Production Tooling': `- **Table-driven subtests:** Use \`with self.subTest(case=case):\` in \`unittest\` so one failing input doesn't hide other failing test cases.`,

  'Java Fundamentals': `- **Fast int-to-String:** \`String.valueOf(n)\` avoids unnecessary temporary \`StringBuilder\` allocation from \`"" + n\`.
- **Numeric readability:** Write \`1_000_000\` with underscores—Java ignores them at compile time!`,

  'Java Arrays & Methods': `- **Print any 1D array instantly:** \`Arrays.toString(arr)\` (and \`Arrays.deepToString(matrix)\` for 2D!).`,

  'Java OOP & Exceptions': `- **Java 16+ Records:** Use \`record Point(int x, int y) {}\` to generate an immutable class with \`equals\`, \`hashCode\`, and \`toString\` in 1 line!`,

  'Java Collections': `- **1-line frequency map:** \`counts.merge(key, 1, Integer::sum);\` is even cleaner than \`getOrDefault\`.
- **Descending sort in 1 line:** \`list.sort(Comparator.reverseOrder());\`.`,

  'Java Streams & Lambdas': `- **Grouping + Counting in 1 pipeline:** \`items.stream().collect(Collectors.groupingBy(Item::type, Collectors.counting()))\`.`,

  'Java Concurrency & JVM': `- **Parallel async fan-out:** Combine multiple \`CompletableFuture\` tasks with \`CompletableFuture.allOf(f1, f2).join()\`.`,

  'DSA Arrays & Complexity': `- **Mental Big-O time budget:** In 1 second of interview/CP execution, ~\`10^7\` simple operations pass comfortably -> \`n <= 10^5\` needs \`O(n log n)\` or \`O(n)\`!
- **Avoid binary-search midpoint overflow:** Write \`mid = left + (right - left) // 2\`.`,

  'Linked Lists, Stacks & Queues': `- **Find middle node in 1 pass:** Advance \`slow\` by 1 and \`fast\` by 2; when \`fast\` hits the end, \`slow\` is at the exact middle!`,

  'Trees & BST': `- **Spot DFS vs BFS instantly:** Shortest hops / level-by-level -> **BFS (Queue)**; path sum / subtree height / BST order -> **DFS (Recursion/Stack)**.`,

  'Hashing & Heaps': `- **O(1) anagram signature:** For lowercase English letters, a 26-element count tuple \`tuple(counts)\` runs in O(L) (faster than sorting O(L log L)!).`,

  'Graphs & Shortest Paths': `- **Grid BFS directions shortcut:** Loop \`for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):\` instead of writing 4 separate \`if\` blocks!`,

  'Dynamic Programming & Greedy': `- **Spot DP vs Greedy fast:** Try building a 3-element counterexample against Greedy—if Greedy fails once (like coins \`[1,3,4]\` for \`6\`), switch straight to DP!`,

  'HTML & CSS Layouts': `- **Center anything in 2 lines:** \`display: grid; place-items: center;\` centers both horizontally and vertically cleanly.`,

  'JavaScript ES6+ & Async': `- **Parallelize independent awaits:** Replace \`const a = await f1(); const b = await f2();\` with \`const [a, b] = await Promise.all([f1(), f2()]);\` to cut latency in half!`,

  'React & Frontend State': `- **Avoid stale closure bugs:** Always pass a callback \`setCount((c) => c + 1)\` when the new state depends on the previous state.`,

  'Node.js & REST APIs': `- **Guard every early return:** Write \`return res.status(400).json(...)\` so execution never accidentally falls through and tries to send a second response.`,

  'Full Stack Auth & Security': `- **Defense-in-depth SQL scoping:** Always include \`AND user_id = $2\` in single-record \`UPDATE\`/\`DELETE\` queries to eliminate IDOR in 1 clause.`,

  'Full Stack Production & Caching': `- **Quick latency win:** Check the biggest JS bundle chunk and slow SQL \`EXPLAIN ANALYZE\` before reaching for complex distributed caches.`,

  'Data Cleaning & Statistics': `- **Spotting skew in 1 second:** If \`Mean >> Median\`, data is right-skewed (high outliers); if \`Mean << Median\`, data is left-skewed.`,

  'EDA & Feature Engineering': `- **Prevent leakage automatically:** Always wrap imputer + scaler + model inside a single Pipeline fit strictly on \`X_train\`.`,

  'ETL & Data Aggregation': `- **Sanity-check every join:** Compare \`COUNT(*)\` before and after a \`LEFT JOIN\`—if row count jumped unexpectedly, your right table has duplicate keys!`,

  'Hypothesis Testing & A/B Testing': `- **Quick 95% Z-threshold:** Memorize \`|Z| >= 1.96\` for two-sided \`alpha = 0.05\` significance!`,

  'Time-Series Forecasting': `- **Always benchmark against Naive Baseline:** Compare your fancy model against \`y_hat(t) = y(t - 1)\` first—if it doesn't beat naive persistence, keep iterating!`,

  'Data Quality & Drift Monitoring': `- **PSI quick rule of thumb:** \`< 0.1\` = stable, \`0.1–0.25\` = watch closely, \`> 0.25\` = significant drift alert.`,

  'Linear Regression & Gradient Descent': `- **Spot learning-rate issues fast:** Loss oscillates/explodes -> cut \`lr\` by 10x; loss barely budges -> raise \`lr\` by 3x or normalize features.`,

  'Classification & Metrics': `- **Precision vs Recall memory hook:** **P**recision = denominator is **P**redicted positives (\`TP + FP\`); **R**ecall = denominator is **R**eal positives (\`TP + FN\`)!`,

  'Trees, Ensembles & CV': `- **Bagging vs Boosting hook:** **Ba**gging = **Ba**llot in parallel (cuts **Va**riance); **Bo**osting = **B**uild sequentially on errors (cuts **B**ias).`,

  'Clustering & Dimensionality Reduction': `- **PCA component count trick:** Plot cumulative explained variance and pick the smallest \`k\` reaching \`90%–95%\`.`,

  'Deep Learning Fundamentals': `- **Sanity-check any neural net:** First verify it can **overfit 1 tiny batch of 10 samples to ~0 loss**—if it can't, you have a bug in shapes, loss, or learning rate!`,

  'Transformers, LLMs & RAG': `- **Cut hallucinations fast:** Instruct the model to cite chunk IDs and explicitly say "I don't know from the provided context" when retrieval scores are low.`,

  'Cloud Fundamentals & SLA': `- **Nines mental math:** \`99.9%\` ≈ 8.8 hrs/yr, \`99.99%\` ≈ 52 min/yr, \`99.999%\` ≈ 5 min/yr (each extra 9 cuts allowed downtime by 10x!).`,

  'Cloud Networking & Storage': `- **Fast CIDR host trick:** Subtract prefix from \`32\` to get host bits \`h\`, then \`2^h - 2\` (\`/24 -> 2^8-2 = 254\`, \`/26 -> 2^6-2 = 62\`).`,

  'Docker & Containers': `- **Order Dockerfile layers by stability:** OS -> \`package.json\` -> \`npm ci\` -> source code -> fast 2-second rebuilds!`,

  'Kubernetes & Scaling': `- **Readiness vs Liveness hook:** **Readiness** = "Don't send me traffic yet"; **Liveness** = "Restart me, I'm stuck!"`,

  'CI/CD & Infrastructure as Code': `- **Always run \`terraform plan\` in PR checks** so reviewers inspect every resource diff before \`terraform apply\`.`,

  'Observability & Cloud Resilience': `- **Four Golden Signals mnemonic (LETS):** **L**atency, **E**rrors, **T**raffic, **S**aturation.`,

  'Security Fundamentals & CIA Triad': `- **Hash vs Encrypt rule:** Need to get the original text back later (resumes)? **Encrypt (AES-GCM)**. Only need to verify a match later (passwords/OTPs)? **Hash (bcrypt/Argon2)**.`,

  'Applied Cryptography & TLS': `- **TLS 1.3 handshake trick:** Asymmetric ECDHE agrees on the key once; fast symmetric AES-GCM encrypts all payload bytes.`,

  'OWASP Web Security': `- **Spot XSS vs SQLi defenses:** SQLi -> **Parameterized queries**; XSS -> **Output escaping + CSP**; IDOR -> **Server-side ownership check** (\`AND user_id = $2\`).`,

  'Network Defense & Rate Limiting': `- **Dual-key rate limiting:** Key login/OTP limiters by BOTH IP and normalized mobile/email so shared campus Wi-Fi NATs stay fair.`,

  'AppSec & Supply Chain Security': `- **Pin dependencies in CI:** Run \`npm ci\` + \`npm audit --audit-level=high\` on every pull request.`,

  'Incident Response & Privacy': `- **Collect less, risk less:** Immediately purge transient raw audio/temp files after processing so they can never leak.`,

  'Embedded C & Bitwise Registers': `- **Bitmask shorthand:** Set = \`|=\`, Clear = \`&= ~\`, Toggle = \`^=\`, Read = \`(reg >> n) & 1U\`.`,

  'GPIO, ADC & PWM': `- **Avoid float math on tiny 8-bit MCUs:** Scale millivolts in integer math (\`(adc_raw * 3300UL) / 4095UL\`) for 10x faster, smaller firmware!`,

  'UART, I2C & SPI Protocols': `- **Bus pick in 3 seconds:** Debug console/GPS -> **UART**; many slow sensors on 2 wires -> **I2C**; fast screen/SD card -> **SPI**.`,

  'Interrupts & RTOS': `- **ISR speed rule:** Never block in an ISR—capture the byte/timestamp, set a flag or post to an RTOS queue, and return in microseconds.`,

  'MQTT & IoT Protocols': `- **Wildcard hook:** \`+\` = **1** level (\`home/+/temp\`); \`#\` = **everything below** (\`home/#\`, always last!).`,

  'IoT Power & Secure OTA': `- **Battery math shortcut:** Cutting active radio awake time from 10s to 2s gives an instant **5x battery boost**!`,

  'OS Processes & Threads': `- **Memory hook:** Threads share **C**ode, **H**eap, and **F**iles; each thread owns its own **S**tack and **R**egisters.`,

  'CPU Scheduling Algorithms': `- **Metrics shortcut:** \`TAT = CT - AT\`, \`WT = TAT - BT\`—always draw a quick Gantt chart first to avoid arithmetic slips!`,

  'Synchronization & Deadlocks': `- **Coffman 4 mnemonic (MHNC):** **M**utual exclusion, **H**old & wait, **N**o preemption, **C**ircular wait—break any ONE to prevent deadlock!`,

  'Virtual Memory & Paging': `- **Page math shortcut:** If page size is \`4 KB = 2^12\`, the lowest **12 bits** of every virtual address are the offset and the upper bits are the page number!`,

  'File Systems & Inodes': `- **Hard vs Soft link hook:** Hard link = direct **inode** twin (survives original delete); Soft link = **path** shortcut (can cross disks).`,

  'Linux Internals & Containers': `- **Container 1-liner:** **Namespaces** = what you can *see*; **Cgroups** = how much you can *use*.`,

  'Relational Model & SQL Basics': `- **SQL eval order mnemonic:** **F**rom -> **W**here -> **G**roup -> **H**aving -> **S**elect -> **O**rder -> **L**imit.`,

  'SQL Joins & Window Functions': `- **RANK vs DENSE_RANK hook:** **DENSE**_RANK has **no gaps** (\`1, 1, 2\`); plain \`RANK\` skips (\`1, 1, 3\`).`,

  'Normalization & Schema Design': `- **3NF exam mantra:** *"The key (1NF), the whole key (2NF), and nothing but the key (3NF)."*`,

  'Indexing & Query Optimization': `- **Composite index ordering trick:** Put equality (\`=\`) columns FIRST and range (\`>\`, \`BETWEEN\`, \`ORDER BY\`) columns LAST in \`(eq_col, range_col)\`!`,

  'Transactions, ACID & MVCC': `- **ACID check:** Atomicity = all-or-nothing; Isolation = concurrent safety (MVCC); Durability = WAL on disk.`,

  'DB Scaling, CAP & NoSQL': `- **Scale order rule:** Index queries -> Read Replicas -> Cache -> Shard only as a last resort!`,

  'OSI & TCP/IP Models': `- **OSI 7-layer mnemonic (top-down):** **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing (App, Pres, Sess, Trans, Net, DataLink, Phys).`,

  'IPv4 Subnetting & Routing': `- **Block-size shortcut:** \`256 - last_mask_octet\` gives exact subnet jump size (e.g., \`.192\` -> \`256 - 192 = 64\`: subnets \`0, 64, 128, 192\`)!`,

  'TCP, UDP & Congestion Control': `- **TCP vs UDP hook:** TCP = **T**rustworthy (ordered, lossless); UDP = **U**ltra-fast (low latency, fire-and-forget).`,

  'DNS & Modern HTTP': `- **HTTP evolution 1-liner:** 1.1 = keep-alive -> 2 = multiplexed over TCP -> 3 = multiplexed over QUIC/UDP (no TCP HoL blocking!).`,

  'Load Balancers & CDNs': `- **L4 vs L7 pick:** Routing by URL path/cookie or terminating TLS? Always **L7**.`,

  'WebSockets, SSE & gRPC': `- **Protocol picker:** 1-way server push -> **SSE**; 2-way real-time chat -> **WebSockets**; fast internal microservices -> **gRPC**.`
};

export function attachTricksSection(markdown, topicName) {
  const md = String(markdown || '');
  if (/^#{2,3}\s+(tricks|formulas?\s*(&|and)\s*shortcuts)\b/im.test(md)) {
    return md;
  }
  const tricks = TRICKS_BY_TOPIC[topicName];
  if (!tricks) return md;

  const block = `### Tricks & Shortcuts\n${tricks}\n\n`;
  if (/^###\s+(interview|exam)/im.test(md)) {
    return md.replace(/^(###\s+(?:interview|exam))/im, `${block}$1`);
  }
  return `${md}\n\n${block}`;
}
