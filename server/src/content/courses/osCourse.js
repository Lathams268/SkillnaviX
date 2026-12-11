/**
 * Complete hand-written Operating Systems Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with state diagrams, comparison tables, verified Python OS algorithm simulations,
 * hints & hidden solutions, and gate test questions.
 */

export const OS_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Processes vs threads, process state transitions, system calls, and CPU scheduling algorithms.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Processes, Threads & Process State Lifecycle',
        topic: 'OS Processes & Threads',
        summary: 'Contrast processes vs threads, kernel/user mode switches, PCBs, and the 5-state process lifecycle.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Processes vs Threads in Operating Systems',
            channel: 'Gate Smashers',
            url: 'https://www.youtube.com/watch?v=4rLW7zg21gI',
            duration: '14 min'
          }
        ],
        notesMarkdown: `# Processes, Threads & Process State Lifecycle

## 1. Process Control Block, State Machine & Threads

### Definition
A **process** is an executing program with its own isolated virtual address space, while a **thread** is a lightweight execution unit *inside* a process that shares code, heap, and open files with sibling threads while keeping its own stack and registers.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
[New] ---> [Ready] <---preempt/quantum---> [Running] ---> [Terminated]
              ^                                |
              | (I/O complete)          (I/O wait / sleep)
              +----------- [Blocked] <---------+
\`\`\`

| Aspect | Process | Thread |
| --- | --- | --- |
| **Address Space** | Isolated virtual memory | Shared heap, code, open files |
| **Private State** | Everything | Own Stack + Program Counter + Registers |
| **Context Switch Cost** | High (TLB/address space switch) | Low (same address space) |
| **Fault Isolation** | One crash does not kill peers | Unhandled segfault kills whole process |

### Real-Life Example
Multiple **browser tabs** (Chrome processes) stay isolated so one crashed webpage doesn't freeze your whole browser, whereas inside a **word processor**, spell-check and autosave run as **threads** sharing the same document memory.

### Syntax
\`\`\`python
# Valid OS 5-state transitions
TRANSITIONS = {"NEW": {"READY"}, "READY": {"RUNNING"}, "RUNNING": {"READY", "BLOCKED", "TERMINATED"}, "BLOCKED": {"READY"}}
\`\`\`

### Sample Program & Output
\`\`\`python
TRANSITIONS = {
    "NEW": {"READY"},
    "READY": {"RUNNING"},
    "RUNNING": {"READY", "BLOCKED", "TERMINATED"},
    "BLOCKED": {"READY"},
    "TERMINATED": set(),
}

def simulate_process(events):
    state = "NEW"
    trace = [state]
    for nxt in events:
        if nxt not in TRANSITIONS[state]:
            raise ValueError(f"Illegal OS transition: {state} -> {nxt}")
        state = nxt
        trace.append(state)
    return " -> ".join(trace)

print(simulate_process(["READY", "RUNNING", "BLOCKED", "READY", "RUNNING", "TERMINATED"]))
\`\`\`

**Output:**
\`\`\`output
NEW -> READY -> RUNNING -> BLOCKED -> READY -> RUNNING -> TERMINATED
\`\`\`

### Line-by-Line Explanation
- **Lines 1–7:** Encodes the valid OS scheduler transitions (notably, a \`BLOCKED\` process cannot jump directly to \`RUNNING\`—it must wait in \`READY\` first!).
- **Lines 9–19:** Validates and traces a complete I/O-waiting process lifecycle.

### Key Points to Remember
- **System calls** (\`read\`, \`write\`, \`fork\`, \`exec\`) trap from **User Mode** into **Kernel Mode** safely via CPU privilege rings.
- A **Zombie process** has finished execution but still holds a PID entry until its parent calls \`wait()\`; an **Orphan process** has lost its parent and is adopted by \`init\`/PID 1.

### Common Mistakes
- **Thinking \`BLOCKED -> RUNNING\` is a direct transition:** When disk I/O completes, the process moves to \`READY\` and waits for the CPU scheduler!
- **Forgetting threads share the Heap:** Unsynchronized heap writes cause race conditions.

### Interview Questions & Answers
- **Q1: What is stored in a Process Control Block (PCB)?**
  **Answer:** PID, process state, program counter, CPU registers, scheduling priority, memory page-table pointers, and open file descriptors.
- **Q2: Why is a thread context switch faster than a process context switch?**
  **Answer:** Threads in the same process share the same virtual address space and page table, avoiding costly TLB flushes.

### Practice Problems

**Problem 1:** Check whether \`["READY", "BLOCKED"]\` is a valid transition sequence starting from \`"NEW"\` (should catch \`ValueError\`).

<details>
<summary>Show Hint</summary>
A process in \`READY\` cannot block on I/O until it is actually \`RUNNING\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
allowed = {"NEW": {"READY"}, "READY": {"RUNNING"}}
state = "NEW"
valid = True
for nxt in ["READY", "BLOCKED"]:
    if nxt not in allowed.get(state, set()):
        valid = False
        break
    state = nxt
print("READY -> BLOCKED allowed?:", valid)
\`\`\`

**Output:**
\`\`\`output
READY -> BLOCKED allowed?: False
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which resource is PRIVATE to each individual thread rather than shared across sibling threads in a process?',
            options: ['Heap memory', 'Global static variables', 'Call stack and CPU registers', 'Open file descriptors'],
            correctOptionIndex: 2,
            explanation: 'Every thread maintains its own call stack, program counter, and register state.'
          },
          {
            prompt: 'When an I/O operation finishes for a BLOCKED process, which state does it transition into?',
            options: ['NEW', 'READY', 'TERMINATED', 'ZOMBIE'],
            correctOptionIndex: 1,
            explanation: 'I/O completion moves the process into the READY queue to await CPU scheduling.'
          },
          {
            prompt: 'What is a Zombie process in Unix/Linux?',
            options: ['An infinite loop process', 'A terminated process whose exit status has not yet been reaped by its parent via wait()', 'A process running on 2 CPUs', 'An encrypted binary'],
            correctOptionIndex: 1,
            explanation: 'Zombies keep a tiny process table entry until the parent reads their exit status.'
          },
          {
            prompt: 'Why is context switching between threads of the same process cheaper than between two processes?',
            options: ['Threads share the virtual address space / page table (no TLB flush)', 'Threads skip registers', 'Processes have no stack', 'Threads run in hardware only'],
            correctOptionIndex: 0,
            explanation: 'Preserving the memory mapping / TLB makes thread switches significantly cheaper.'
          },
          {
            prompt: 'How does user code safely request privileged disk or network operations from the OS kernel?',
            options: ['Direct hardware port overwrite', 'System Calls (mode switch from User Mode to Kernel Mode)', 'CSS media queries', 'JSON parsing'],
            correctOptionIndex: 1,
            explanation: 'System calls trap cleanly into Kernel Mode where the OS enforces permissions.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'CPU Scheduling: FCFS, SJF & Round Robin',
        topic: 'CPU Scheduling Algorithms',
        summary: 'Compare turnaround time, waiting time, convoy effect, starvation, and Round Robin time quantums.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'CPU Scheduling Algorithms (FCFS, SJF, RR)',
            channel: 'Gate Smashers',
            url: 'https://www.youtube.com/watch?v=zFnrUVqtiwM',
            duration: '18 min'
          }
        ],
        notesMarkdown: `# CPU Scheduling: FCFS, SJF & Round Robin

## 1. Turnaround Time, Waiting Time & Round Robin Scheduling

### Definition
**CPU Scheduling** decides which process in the Ready queue gets the CPU next to balance **throughput**, **response time**, **turnaround time**, and **fairness**.

### Detailed Theory: What, Why & How It Works
- **Key Metrics:**
  - \`Turnaround Time (TAT) = Completion Time - Arrival Time\`
  - \`Waiting Time (WT) = Turnaround Time - Burst Time\`

| Algorithm | Preemptive? | Optimal Avg Wait? | Weakness |
| --- | --- | --- | --- |
| **FCFS** | No | No | **Convoy Effect** (short jobs stuck behind one huge job) |
| **SJF / SRTF** | Optional (SRTF) | Yes (provably minimum avg wait) | **Starvation** of long jobs; requires predicting burst time |
| **Round Robin (RR)** | Yes (time quantum \`q\`) | No | Tiny \`q\` -> high context-switch overhead; huge \`q\` -> degrades to FCFS |

### Real-Life Example
**FCFS** is a single supermarket checkout where one shopper with 200 items delays ten people buying a bottle of water (Convoy Effect); **Round Robin** gives each customer a quick turn so interactive responsiveness stays snappy.

### Syntax
\`\`\`python
tat = completion_time - arrival_time
wt = tat - burst_time
\`\`\`

### Sample Program & Output
\`\`\`python
from collections import deque

def round_robin(processes, quantum):
    # processes: list of (pid, burst) all arriving at t=0
    q = deque([[pid, burst, burst] for pid, burst in processes])
    t = 0
    tat = {}
    wt = {}
    while q:
        pid, rem, orig = q.popleft()
        run = min(rem, quantum)
        t += run
        rem -= run
        if rem > 0:
            q.append([pid, rem, orig])
        else:
            tat[pid] = t
            wt[pid] = t - orig
    avg_wt = sum(wt.values()) / len(wt)
    return tat, wt, round(avg_wt, 2)

tat, wt, avg_wt = round_robin([("P1", 10), ("P2", 4), ("P3", 6)], quantum=4)
print("TAT:", tat)
print("WT:", wt, "| Avg WT:", avg_wt)
\`\`\`

**Output:**
\`\`\`output
TAT: {'P2': 8, 'P3': 18, 'P1': 20}
WT: {'P2': 4, 'P3': 12, 'P1': 10} | Avg WT: 8.67
\`\`\`

### Line-by-Line Explanation
- **Lines 5–18:** Runs each process for at most \`quantum = 4\` ms, re-queueing unfinished processes until all complete.
- **Lines 22–24:** Notice P2 finishes at \`t = 8\` instead of waiting behind all 10 ms of P1, giving average waiting time \`8.67\` ms.

### Key Points to Remember
- **Aging** gradually increases the priority of long-waiting processes to prevent **starvation** in Priority/SJF schedulers.
- Modern Linux uses **EEVDF / CFS** (virtual runtime fairness) so interactive apps stay responsive.

### Common Mistakes
- **Confusing Response Time with Turnaround Time:** Response time is time until *first* CPU execution; turnaround time is time until *final completion*.
- **Setting Round Robin quantum too tiny:** CPU spends most of its time saving/restoring registers instead of doing real work.

### Interview Questions & Answers
- **Q1: What is the Convoy Effect in FCFS scheduling?**
  **Answer:** One long CPU-bound process holds the CPU while many short I/O-bound processes pile up behind it, hurting both CPU and I/O utilization.
- **Q2: How does Aging solve starvation?**
  **Answer:** The OS slowly boosts a waiting process's priority over time so even low-priority jobs are eventually guaranteed CPU execution.

### Practice Problems

**Problem 1:** Compute FCFS average waiting time for jobs arriving at \`t=0\` with bursts \`[10, 4, 6]\` (in order P1, P2, P3).

<details>
<summary>Show Hint</summary>
Wait times are \`0\`, \`10\`, and \`14\`. Average = \`(0 + 10 + 14) / 3 = 8.0\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
bursts = [10, 4, 6]
waits, elapsed = [], 0
for b in bursts:
    waits.append(elapsed)
    elapsed += b
print("FCFS waits:", waits, "| Avg:", sum(waits) / len(waits))
\`\`\`

**Output:**
\`\`\`output
FCFS waits: [0, 10, 14] | Avg: 8.0
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which CPU scheduling algorithm suffers from the Convoy Effect when a long job arrives first?',
            options: ['FCFS (First-Come, First-Served)', 'Round Robin', 'SRTF', 'Multilevel Feedback Queue'],
            correctOptionIndex: 0,
            explanation: 'Non-preemptive FCFS traps short jobs behind a long CPU-bound process.'
          },
          {
            prompt: 'How is Turnaround Time (TAT) defined?',
            options: ['Burst Time - Arrival Time', 'Completion Time - Arrival Time', 'Waiting Time - Burst Time', 'Quantum * 2'],
            correctOptionIndex: 1,
            explanation: 'Turnaround time is total elapsed time from process arrival to completion.'
          },
          {
            prompt: 'What technique prevents indefinite starvation of low-priority processes?',
            options: ['Swapping', 'Aging', 'Fragmentation', 'Thrashing'],
            correctOptionIndex: 1,
            explanation: 'Aging incrementally raises the priority of processes waiting for a long time.'
          },
          {
            prompt: 'As the Round Robin time quantum approaches infinity, Round Robin behaves identically to:',
            options: ['SJF', 'FCFS', 'Priority', 'LIFO'],
            correctOptionIndex: 1,
            explanation: 'Every process finishes within its first quantum, matching non-preemptive FCFS.'
          },
          {
            prompt: 'Which scheduling algorithm yields the provably minimum average waiting time for a given set of jobs?',
            options: ['FCFS', 'SJF / SRTF', 'Random', 'Round Robin'],
            correctOptionIndex: 1,
            explanation: 'Running the shortest remaining job first minimizes total cumulative wait.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Synchronization (Mutexes, Semaphores, Deadlocks, Banker Algorithm) and Virtual Memory / Page Replacement.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Synchronization, Mutexes, Semaphores & Deadlocks',
        topic: 'Synchronization & Deadlocks',
        summary: 'Eliminate race conditions, verify Coffman 4 deadlock conditions, and run Banker safety checks.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Deadlocks & Banker Algorithm Explained',
            channel: 'Neso Academy',
            url: 'https://www.youtube.com/watch?v=rWFH6PLOIEI',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# Synchronization, Mutexes, Semaphores & Deadlocks

## 1. Critical Sections, Coffman Conditions & Deadlock Avoidance

### Definition
**Synchronization** coordinates concurrent threads entering a **critical section** via **Mutexes** (exclusive ownership lock) or **Semaphores** (counting signaling primitive), while a **Deadlock** occurs when threads block forever waiting on resources held by each other.

### Detailed Theory: What, Why & How It Works
- **Coffman's 4 Necessary Conditions for Deadlock (ALL 4 must hold simultaneously!):**
  1. **Mutual Exclusion:** Resource cannot be shared simultaneously.
  2. **Hold and Wait:** A thread holds one lock while waiting for another.
  3. **No Preemption:** Locks cannot be forcibly snatched away.
  4. **Circular Wait:** \`T1\` waits for \`T2\` ... waits for \`T1\`.

| Primitive | Ownership? | Count Range | Classic Use |
| --- | --- | --- | --- |
| **Mutex** | Yes (only locking thread unlocks) | Binary (0/1) | Protecting a shared data structure |
| **Counting Semaphore** | No (any thread can \`signal/V\`) | \`0..N\` | Connection pools, Producer-Consumer slots |

### Real-Life Example
Two cars facing each other on a one-lane bridge where neither will back up is a **Deadlock**—and breaking **Circular Wait** by enforcing a strict global lock ordering ("always acquire Lock A before Lock B") eliminates deadlocks completely!

### Syntax
\`\`\`python
# Banker's Safety Check: find a process whose need <= available
can_run = all(need[i][r] <= work[r] for r in range(m))
\`\`\`

### Sample Program & Output
\`\`\`python
def bankers_safe_sequence(available, alloc, max_need):
    n, m = len(alloc), len(available)
    need = [[max_need[i][j] - alloc[i][j] for j in range(m)] for i in range(n)]
    work = list(available)
    done = [False] * n
    seq = []

    while len(seq) < n:
        progressed = False
        for i in range(n):
            if not done[i] and all(need[i][j] <= work[j] for j in range(m)):
                for j in range(m):
                    work[j] += alloc[i][j]
                done[i] = True
                seq.append(f"P{i}")
                progressed = True
        if not progressed:
            return False, []
    return True, seq

safe, order = bankers_safe_sequence(
    available=[3, 3, 2],
    alloc=[[0, 1, 0], [2, 0, 0], [3, 0, 2]],
    max_need=[[5, 4, 2], [3, 2, 2], [8, 0, 2]],
)
print("System safe:", safe, "| Safe sequence:", order)
\`\`\`

**Output:**
\`\`\`output
System safe: True | Safe sequence: ['P1', 'P2', 'P0']
\`\`\`

### Line-by-Line Explanation
- **Lines 3–5:** Computes remaining \`need = max_need - alloc\` for each process.
- **Lines 8–19:** Repeatedly picks any unfinished process whose needs fit in \`work\`, releases its allocated resources on finish, and returns safe sequence \`['P1', 'P2', 'P0']\`.

### Key Points to Remember
- Breaking **any ONE** of Coffman's 4 conditions makes deadlock mathematically impossible.
- In production code, **consistent lock ordering** (breaking Circular Wait) is the cleanest, zero-overhead deadlock prevention rule.

### Common Mistakes
- **Locking \`lockA\` then \`lockB\` in Thread 1, and \`lockB\` then \`lockA\` in Thread 2:** Classic 2-thread deadlock!
- **Confusing Deadlock with Livelock:** In Livelock, threads keep actively changing state (like two people politely stepping left/right in a hallway) yet make zero forward progress.

### Interview Questions & Answers
- **Q1: What is the difference between a Binary Semaphore and a Mutex?**
  **Answer:** A **Mutex** enforces strict **ownership** (only the thread that acquired it can unlock it, enabling priority inheritance); a **Semaphore** is a signaling counter where one thread can \`wait()\` and another thread can \`signal()\`.
- **Q2: Name all 4 Coffman conditions required for Deadlock.**
  **Answer:** Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.

### Practice Problems

**Problem 1:** Detect whether a wait-for graph \`{"T1": "T2", "T2": "T3", "T3": "T1"}\` contains a Circular Wait cycle.

<details>
<summary>Show Hint</summary>
Follow edges starting from \`"T1"\` while recording visited nodes; hitting an already-visited node confirms a deadlock cycle.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
wait_for = {"T1": "T2", "T2": "T3", "T3": "T1"}
seen, curr = set(), "T1"
cycle = False
while curr in wait_for:
    if curr in seen:
        cycle = True
        break
    seen.add(curr)
    curr = wait_for[curr]
print("Circular wait deadlock detected:", cycle)
\`\`\`

**Output:**
\`\`\`output
Circular wait deadlock detected: True
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'How many of Coffman 4 conditions must hold simultaneously for a Deadlock to occur?',
            options: ['Any 1', 'Any 2', 'Any 3', 'ALL 4 simultaneously'],
            correctOptionIndex: 3,
            explanation: 'Breaking even a single Coffman condition prevents deadlock completely.'
          },
          {
            prompt: 'Which Coffman condition is broken by enforcing a global ascending order for acquiring locks?',
            options: ['Mutual Exclusion', 'Circular Wait', 'No Preemption', 'Hold and Wait'],
            correctOptionIndex: 1,
            explanation: 'Strict lock ordering makes a cycle of waiting threads impossible.'
          },
          {
            prompt: 'What distinguishes a Mutex from a Binary Semaphore?',
            options: ['Mutex has thread ownership (only the owner unlocks it); a semaphore can be signaled by another thread', 'Mutexes work only on disks', 'Semaphores cannot be 0', 'No difference'],
            correctOptionIndex: 0,
            explanation: 'Ownership semantics allow mutexes to support priority inheritance.'
          },
          {
            prompt: 'What is the purpose of Banker Algorithm?',
            options: ['Sorting files', 'Deadlock avoidance by verifying a safe execution sequence exists before granting resources', 'Disk formatting', 'Password hashing'],
            correctOptionIndex: 1,
            explanation: 'Banker algorithm checks whether granting a request keeps the system in a safe state.'
          },
          {
            prompt: 'What is Livelock?',
            options: ['Threads are asleep forever', 'Threads stay runnable and keep reacting to each other without making forward progress', 'CPU is powered off', 'Memory leak'],
            correctOptionIndex: 1,
            explanation: 'Unlike deadlock (blocked), livelocked threads consume CPU while failing to progress.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Virtual Memory, Paging, TLB & Page Replacement',
        topic: 'Virtual Memory & Paging',
        summary: 'Translate virtual addresses through page tables and TLBs, prevent thrashing, and compare FIFO vs LRU replacement.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Virtual Memory, Paging & TLB Explained',
            channel: 'Neso Academy',
            url: 'https://www.youtube.com/watch?v=2quKyPnUShQ',
            duration: '16 min'
          }
        ],
        notesMarkdown: `# Virtual Memory, Paging, TLB & Page Replacement

## 1. Address Translation, Page Faults & LRU Replacement

### Definition
**Virtual Memory** gives every process the illusion of a huge, contiguous private RAM space by dividing memory into fixed-size **Pages** mapped onto physical **Frames** via a **Page Table** accelerated by the hardware **TLB (Translation Lookaside Buffer)**.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Virtual Addr [ Page # | Offset ] ---> TLB Hit? --Yes--> Physical Frame + Offset (1 cycle!)
                                         |
                                        No (TLB Miss)
                                         v
                                   Page Table Lookup ---> Present? --No--> Page Fault (Load from Disk!)
\`\`\`

| Replacement Policy | Evicts | Belady's Anomaly? | Notes |
| --- | --- | --- | --- |
| **FIFO** | Oldest loaded page | **Yes!** (more frames can cause MORE faults) | Simple, ignores recency |
| **LRU** | Least recently used page | No (stack algorithm) | Great locality; approximated by Clock/Second-Chance |
| **Optimal (Belady)** | Page needed farthest in future | No | Theoretical lower bound |

### Real-Life Example
Virtual memory is like studying at a **small desk (RAM frames)** with a **bookshelf (SSD swap)** behind you: you keep your active pages open on the desk (working set) and swap rarely used books back to the shelf—until you open too many books at once and spend all day walking back and forth (**Thrashing**)!

### Syntax
\`\`\`python
page_number = virtual_address // page_size
offset = virtual_address % page_size
\`\`\`

### Sample Program & Output
\`\`\`python
def count_page_faults_lru(refs, capacity):
    frames = []  # ordered least-recent -> most-recent
    faults = 0
    for page in refs:
        if page in frames:
            frames.remove(page)
            frames.append(page)
        else:
            faults += 1
            if len(frames) == capacity:
                frames.pop(0)
            frames.append(page)
    return faults

refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3]
print("LRU faults (3 frames):", count_page_faults_lru(refs, 3))

# Virtual address breakdown for 4 KB (4096 B) pages
vaddr = 10000
print("4KB page #:", vaddr // 4096, "| offset:", vaddr % 4096)
\`\`\`

**Output:**
\`\`\`output
LRU faults (3 frames): 8
4KB page #: 2 | offset: 1808
\`\`\`

### Line-by-Line Explanation
- **Lines 1–13:** Simulates exact LRU replacement across 10 page references with 3 physical frames, counting \`8\` page faults.
- **Lines 19–20:** Splits virtual address \`10000\` into page \`2\` and byte offset \`1808\` (\`2 * 4096 + 1808 = 10000\`).

### Key Points to Remember
- **Paging eliminates external fragmentation** (any free frame fits any page), leaving only tiny internal fragmentation on the last page.
- **Thrashing** happens when active processes' combined working sets exceed physical RAM, causing constant page faults and collapsing CPU utilization.

### Common Mistakes
- **Thinking TLB caches page DATA:** The TLB caches **Page Number -> Frame Number translations** (address mappings), while L1/L2/L3 caches store actual data!
- **Assuming FIFO always gets fewer faults with more frames:** Belady's Anomaly proves FIFO can actually suffer *more* faults when frames increase from 3 to 4!

### Interview Questions & Answers
- **Q1: What is Thrashing and how does the OS recover from it?**
  **Answer:** Thrashing occurs when processes lack enough frames for their working sets and spend almost all time swapping pages to/from disk. The OS recovers by reducing the degree of multiprogramming (suspending some processes) or using Working-Set allocation.
- **Q2: Calculate Effective Memory Access Time (EMAT) with 90% TLB hit rate (TLB = 10ns, RAM = 100ns).**
  **Answer:** \`0.90 * (10 + 100) + 0.10 * (10 + 100 + 100) = 99 + 21 = 120 ns\`.

### Practice Problems

**Problem 1:** Compute Effective Memory Access Time (EMAT) for \`tlb_hit = 0.95\`, \`tlb_ns = 5\`, \`ram_ns = 100\`.

<details>
<summary>Show Hint</summary>
\`EMAT = hit * (tlb + ram) + (1 - hit) * (tlb + 2 * ram)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
hit, tlb, ram = 0.95, 5, 100
emat = hit * (tlb + ram) + (1 - hit) * (tlb + 2 * ram)
print(f"EMAT: {emat:.1f} ns")
\`\`\`

**Output:**
\`\`\`output
EMAT: 110.0 ns
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What does the hardware TLB (Translation Lookaside Buffer) cache?',
            options: ['Disk sectors', 'Recent Virtual Page -> Physical Frame address translations', 'HTTP responses', 'Process passwords'],
            correctOptionIndex: 1,
            explanation: 'TLB speeds up virtual-to-physical address translation by avoiding extra RAM page-table lookups.'
          },
          {
            prompt: 'Which page replacement policy can exhibit Belady Anomaly (more faults when given more frames)?',
            options: ['LRU', 'Optimal', 'FIFO', 'LFU stack'],
            correctOptionIndex: 2,
            explanation: 'FIFO is not a stack algorithm and can suffer Belady anomaly.'
          },
          {
            prompt: 'What is OS Thrashing?',
            options: ['Fast SSD caching', 'Severe performance collapse where the OS spends most of its time handling page faults instead of executing code', 'Multicore parallelism', 'Zero fragmentation'],
            correctOptionIndex: 1,
            explanation: 'Thrashing occurs when working sets exceed available physical frames.'
          },
          {
            prompt: 'For 4096-byte (4 KB) pages, what are the page number and offset of virtual address 9000?',
            options: ['Page 2, Offset 808', 'Page 1, Offset 4904', 'Page 3, Offset 100', 'Page 0, Offset 9000'],
            correctOptionIndex: 0,
            explanation: '9000 // 4096 = 2 and 9000 % 4096 = 808.'
          },
          {
            prompt: 'Which kind of fragmentation does fixed-size Paging completely eliminate?',
            options: ['External fragmentation', 'Internal fragmentation', 'Network fragmentation', 'SQL fragmentation'],
            correctOptionIndex: 0,
            explanation: 'Because every frame is identical in size, any free frame satisfies any page with zero external gaps.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'File systems (inodes, journaling, SSD/disk scheduling) and Linux internals (epoll, namespaces, cgroups).',
    chapters: [
      {
        chapterOrder: 1,
        title: 'File Systems, Inodes, Journaling & Disk Scheduling',
        topic: 'File Systems & Inodes',
        summary: 'Understand Unix inodes, hard vs soft links, crash-safe journaling, and SCAN/SSTF disk scheduling.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Unix Inodes & File Systems Explained',
            channel: 'Computerphile',
            url: 'https://www.youtube.com/watch?v=tMVj22EWg6A',
            duration: '12 min'
          }
        ],
        notesMarkdown: `# File Systems, Inodes, Journaling & Disk Scheduling

## 1. Unix Inodes, Links & Crash-Consistent Journaling

### Definition
A **File System** (ext4, APFS, NTFS) maps human-readable directory paths to disk blocks using metadata structures called **inodes**, while **journaling** writes intended metadata changes to a write-ahead log first so sudden power loss never corrupts the filesystem.

### Detailed Theory: What, Why & How It Works

| Link Type | Points To | Survives Deleting Original Name? | Crosses Filesystems? |
| --- | --- | --- | --- |
| **Hard Link** | Same **Inode #** directly | Yes (data freed only when link count hits \`0\`) | No |
| **Symbolic (Soft) Link** | File **path string** | No (becomes dangling broken link) | Yes |

- **What an Inode stores:** File size, owner UID/GID, permissions (\`rwx\`), timestamps, link count, and direct/indirect block pointers—NOT the filename (filenames live in **directory entries** mapping \`name -> inode#\`)!

### Real-Life Example
A **Write-Ahead Journal** is like writing your bank transfer in a carbon-copy receipt book *before* moving the cash: if the lights go out halfway through, restarting simply replays committed entries cleanly!

### Syntax
\`\`\`python
# Total head movement for sequential disk requests
movement = sum(abs(b - a) for a, b in zip(path, path[1:]))
\`\`\`

### Sample Program & Output
\`\`\`python
def sstf_seek(start, requests):
    pending = list(requests)
    pos, total, order = start, 0, [start]
    while pending:
        nxt = min(pending, key=lambda r: abs(r - pos))
        total += abs(nxt - pos)
        pos = nxt
        order.append(pos)
        pending.remove(nxt)
    return order, total

order, total = sstf_seek(50, [82, 170, 43, 140, 24])
print("SSTF path:", order)
print("Total seek distance:", total)
\`\`\`

**Output:**
\`\`\`output
SSTF path: [50, 43, 24, 82, 140, 170]
Total seek distance: 172
\`\`\`

### Line-by-Line Explanation
- **Lines 1–10:** Implements Shortest Seek Time First (SSTF), greedily servicing the closest disk cylinder to the current head position.
- **Lines 12–14:** Moves \`50 -> 43 -> 24 -> 82 -> 140 -> 170\` totaling only \`172\` tracks (far shorter than FCFS's \`466\`!).

### Key Points to Remember
- Deleting an open file on Linux removes its directory name immediately, yet the inode and disk blocks remain alive until the last open file descriptor closes!
- \`fsync()\` flushes OS page-cache dirty pages down to durable non-volatile storage (critical for database WAL commits).

### Common Mistakes
- **Assuming \`write()\` immediately lands on physical SSD:** \`write()\` copies into the OS RAM page cache; databases must call \`fsync()\` for crash durability.
- **Confusing filenames with inodes:** Multiple hard links can point to the exact same inode.

### Interview Questions & Answers
- **Q1: Why does a filename live in a directory entry rather than inside the inode?**
  **Answer:** Decoupling names from inodes allows multiple hard links (paths) to reference the exact same file cleanly and makes \`mv\` (rename within same filesystem) an instant O(1) metadata update.
- **Q2: Why is journaling critical in modern filesystems like ext4?**
  **Answer:** Multi-step updates (allocating an inode + updating free bitmap + directory entry) could leave inconsistent state on power loss; journaling logs the transaction atomically so recovery replays in seconds instead of full slow \`fsck\` scans.

### Practice Problems

**Problem 1:** Compute FCFS total seek distance starting at track \`50\` for \`[82, 170, 43, 140, 24]\`.

<details>
<summary>Show Hint</summary>
Sum \`abs(path[i] - path[i-1])\` over \`[50, 82, 170, 43, 140, 24]\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
path = [50, 82, 170, 43, 140, 24]
dist = sum(abs(b - a) for a, b in zip(path, path[1:]))
print("FCFS seek distance:", dist)
\`\`\`

**Output:**
\`\`\`output
FCFS seek distance: 460
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Where are filenames stored in a Unix/Linux filesystem like ext4?',
            options: ['Inside the inode itself', 'Inside directory entries mapping filename -> inode number', 'Inside CPU registers', 'Inside swap space'],
            correctOptionIndex: 1,
            explanation: 'Directory entries map names to inode numbers, enabling hard links and fast renames.'
          },
          {
            prompt: 'What happens to a Hard Link if you delete the original filename?',
            options: ['Data is deleted immediately', 'The file data stays intact because the inode link count is still >= 1', 'The disk reformats', 'It turns into a symlink'],
            correctOptionIndex: 1,
            explanation: 'Data blocks are freed only when both hard link count and open file descriptors reach 0.'
          },
          {
            prompt: 'What problem does Filesystem Journaling solve?',
            options: ['Slow Wi-Fi', 'Metadata corruption after an abrupt power loss or kernel crash', 'Memory fragmentation', 'SQL injection'],
            correctOptionIndex: 1,
            explanation: 'Write-ahead journaling ensures atomic metadata recovery on reboot.'
          },
          {
            prompt: 'Which system call forces buffered OS page-cache writes to durable physical storage?',
            options: ['malloc()', 'fsync()', 'fork()', 'sleep()'],
            correctOptionIndex: 1,
            explanation: 'fsync() flushes dirty pages for a file descriptor down to disk.'
          },
          {
            prompt: 'Which type of link can span across two different mounted filesystems?',
            options: ['Hard link', 'Symbolic (soft) link', 'Inode pointer', 'Direct block'],
            correctOptionIndex: 1,
            explanation: 'Symlinks store a path string and can point across mount boundaries.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Linux Internals: I/O Multiplexing, Namespaces & Cgroups',
        topic: 'Linux Internals & Containers',
        summary: 'Scale to 100k sockets with non-blocking epoll, and understand how Linux namespaces and cgroups power Docker.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Linux Namespaces & Cgroups Under the Hood',
            channel: 'Liz Rice',
            url: 'https://www.youtube.com/watch?v=8fi7uSYlOdc',
            duration: '20 min'
          }
        ],
        notesMarkdown: `# Linux Internals: I/O Multiplexing, Namespaces & Cgroups

## 1. C10K, \`epoll\` Event Loops & Kernel Isolation Primitives

### Definition
**\`epoll\`** (Linux) / **\`kqueue\`** (macOS) lets a single thread monitor tens of thousands of network sockets in O(1) per ready event (powering Node.js and Nginx), while **Namespaces** and **Cgroups** are the Linux kernel primitives that isolate and cap Docker containers.

### Detailed Theory: What, Why & How It Works

| Kernel Primitive | What It Controls | Container Effect |
| --- | --- | --- |
| **PID / NET / MNT Namespaces** | *What a process can SEE* | Container sees its own PID 1, virtual network interface, and rootfs |
| **Cgroups (v2)** | *How much a process can USE* | Hard caps on CPU quota, RAM limit (triggers OOM killer if exceeded), I/O |
| **\`epoll\`** | Non-blocking readiness notification | Only wakes the app for sockets that actually have readable bytes |

### Real-Life Example
Spawning 10,000 OS threads for 10,000 idle WebSocket users is hiring 10,000 waiters to stand motionless at every table; **\`epoll\`** is having **one alert waiter** with table call-buttons—handling 10,000 tables effortlessly!

### Syntax
\`\`\`python
# Event-driven readiness dispatch (conceptual epoll loop)
for fd in ready_fds:
    handle_nonblocking_io(fd)
\`\`\`

### Sample Program & Output
\`\`\`python
# Simulate cgroup memory enforcement across containers
def enforce_cgroup(containers, limit_mb):
    report = []
    for name, mem_mb in containers:
        status = "OOM_KILLED" if mem_mb > limit_mb else "RUNNING"
        report.append((name, status))
    return report

fleet = [("api-1", 180), ("worker-2", 620), ("cache-1", 240)]
print("Cgroup limit 512MB:", enforce_cgroup(fleet, 512))
\`\`\`

**Output:**
\`\`\`output
Cgroup limit 512MB: [('api-1', 'RUNNING'), ('worker-2', 'OOM_KILLED'), ('cache-1', 'RUNNING')]
\`\`\`

### Line-by-Line Explanation
- **Lines 2–7:** Models how Linux Cgroups isolate memory limits so a leaking \`worker-2\` (\`620 MB > 512 MB\`) is OOM-killed without crashing healthy sibling containers (\`api-1\`, \`cache-1\`).

### Key Points to Remember
- \`select()\` scans all \`N\` file descriptors in O(N) and caps at 1024 FDs; \`epoll\` maintains a kernel red-black tree + ready list, returning only active sockets in O(ready).
- **Zero-copy (\`sendfile\`)** transfers file bytes directly from kernel page cache to NIC socket buffer without copying into user-space RAM!

### Common Mistakes
- **Assuming containers are a full security sandbox like a VM:** Containers share the host kernel; pair namespaces/cgroups with **seccomp** syscall filtering and non-root users.
- **Running blocking CPU loops inside an \`epoll\` event loop (like Node.js):** Starves every other concurrent socket!

### Interview Questions & Answers
- **Q1: Why does \`epoll\` scale far better than \`select\`/\`poll\` for 50,000 concurrent connections?**
  **Answer:** \`select\`/\`poll\` copy and scan the entire array of 50,000 FDs on every syscall (O(N)); \`epoll\` registers FDs once in the kernel and returns only the handful that are actually ready (O(ready)).
- **Q2: What is the difference between Linux Namespaces and Cgroups?**
  **Answer:** Namespaces provide **visibility isolation** (PID, mount, network, user); Cgroups enforce **resource accounting and limits** (CPU, RAM, disk I/O).

### Practice Problems

**Problem 1:** Compute how many bytes of stack RAM are saved by handling \`10,000\` connections with 1 \`epoll\` thread (\`1 MB\` stack) vs \`10,000\` OS threads (\`1 MB\` stack each), printed in MB.

<details>
<summary>Show Hint</summary>
\`10000 - 1 = 9999 MB\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
saved_mb = 10000 * 1 - 1
print(f"Stack RAM saved: {saved_mb} MB")
\`\`\`

**Output:**
\`\`\`output
Stack RAM saved: 9999 MB
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which Linux kernel feature limits how much CPU and RAM a container can consume?',
            options: ['Namespaces', 'Cgroups (Control Groups)', 'Inodes', 'Symlinks'],
            correctOptionIndex: 1,
            explanation: 'Cgroups enforce resource quotas and trigger OOM kills if memory limits are breached.'
          },
          {
            prompt: 'Which Linux kernel feature isolates what PIDs, mounts, and network interfaces a container can SEE?',
            options: ['Namespaces', 'Swap partitions', 'Cron', 'DNS'],
            correctOptionIndex: 0,
            explanation: 'Namespaces isolate visibility of system resources per process group.'
          },
          {
            prompt: 'Why is epoll dramatically faster than select() for 50,000 mostly-idle sockets?',
            options: ['epoll returns only ready FDs in O(ready) without rescanning all 50,000 FDs on every call', 'epoll disables TCP', 'select() only supports UDP', 'epoll runs in the browser'],
            correctOptionIndex: 0,
            explanation: 'Avoiding O(N) FD array copies and scans solved the C10K concurrency bottleneck.'
          },
          {
            prompt: 'What does Linux sendfile() zero-copy I/O avoid?',
            options: ['TCP headers', 'Redundant copying of file bytes between kernel space and user-space buffers', 'Disk storage', 'IP routing'],
            correctOptionIndex: 1,
            explanation: 'sendfile transfers directly from kernel page cache to socket buffer.'
          },
          {
            prompt: 'What happens when a process inside a container exceeds its Cgroup memory hard limit?',
            options: ['Host BIOS resets', 'Linux kernel OOM killer terminates the offending container process', 'Memory doubles for free', 'Network port closes'],
            correctOptionIndex: 1,
            explanation: 'Cgroup isolation protects neighboring containers on the same host.'
          }
        ]
      }
    ]
  }
];
