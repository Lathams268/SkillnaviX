/**
 * Complete hand-written Cloud Computing Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with verified Python/JS simulations + exact outputs, architecture diagrams,
 * comparison tables, hints & hidden solutions, and gate test questions.
 */

export const CLOUD_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Cloud service models (IaaS/PaaS/SaaS), virtualization, Linux/networking basics, and object storage.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Cloud Models (IaaS, PaaS, SaaS) & Availability',
        topic: 'Cloud Fundamentals & SLA',
        summary: 'Compare IaaS, PaaS, and SaaS responsibility boundaries, Regions vs Availability Zones, and SLA uptime math.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Cloud Computing in 10 Minutes',
            channel: 'IBM Technology',
            url: 'https://www.youtube.com/watch?v=M988_fsOSWo',
            duration: '10 min'
          }
        ],
        notesMarkdown: `# Cloud Models (IaaS, PaaS, SaaS) & Availability

## 1. Service Models, Shared Responsibility & Uptime Math

### Definition
**Cloud computing** delivers on-demand compute, storage, and networking over the internet with pay-as-you-go pricing, organized into **IaaS** (raw VMs), **PaaS** (managed app runtimes), and **SaaS** (ready-to-use software).

### Detailed Theory: What, Why & How It Works

| Model | Cloud Provider Manages | You Manage | Examples |
| --- | --- | --- | --- |
| **IaaS** | Physical hardware, hypervisor, network | OS patches, runtime, app, data | AWS EC2, GCP Compute Engine |
| **PaaS** | Hardware + OS + runtime + scaling | Your application code & data | Cloud Run, Render, App Engine |
| **SaaS** | Everything | Configuration & user access | Gmail, GitHub, Salesforce |

- **Regions vs Availability Zones (AZs):** A **Region** is a geographic area (e.g., Mumbai \`ap-south-1\`); each Region contains isolated **Availability Zones** with independent power and cooling. Deploying across >= 2 AZs survives a single datacenter outage!
- **Parallel Availability Math:** Two independent AZs each at \`99.9%\` availability yield combined availability \`1 - (1 - 0.999)^2 = 99.9999%\`!

### Real-Life Example
- **On-Premises:** Buying and maintaining your own car.
- **IaaS:** Renting a car (you still drive and pick the route).
- **PaaS:** Taking a cab (just give the destination).
- **SaaS:** Taking a scheduled metro train.

### Syntax
\`\`\`python
# Parallel redundancy availability: 1 - product(1 - a_i)
combined = 1.0 - (1.0 - az_avail) ** num_azs
downtime_min_per_year = (1.0 - combined) * 365 * 24 * 60
\`\`\`

### Sample Program & Output
\`\`\`python
def yearly_downtime_minutes(sla_percent):
    return round((1.0 - sla_percent / 100.0) * 365 * 24 * 60, 2)

def parallel_sla(single_sla, replicas):
    fail_prob = (1.0 - single_sla / 100.0) ** replicas
    return round((1.0 - fail_prob) * 100.0, 5)

print("99.9% single AZ downtime (min/yr):", yearly_downtime_minutes(99.9))
print("99.99% downtime (min/yr):", yearly_downtime_minutes(99.99))
print("2 redundant 99.9% AZs SLA %:", parallel_sla(99.9, 2))
\`\`\`

**Output:**
\`\`\`output
99.9% single AZ downtime (min/yr): 525.6
99.99% downtime (min/yr): 52.56
2 redundant 99.9% AZs SLA %: 99.9999
\`\`\`

### Line-by-Line Explanation
- **Lines 1–2:** Converts an SLA percentage into maximum allowed annual downtime minutes (\`99.9%\` = \`525.6\` min/year).
- **Lines 4–6:** Computes combined availability for independent parallel replicas, jumping from three 9s to six 9s!

### Key Points to Remember
- **Shared Responsibility Model:** The cloud provider secures *the cloud* (datacenters, hardware); YOU secure *your data, IAM roles, firewall rules, and code in the cloud*.
- Always design stateless servers so instances can be replaced or autoscaled across AZs effortlessly.

### Common Mistakes
- **Putting all servers and database in a single Availability Zone:** One power/network outage brings down the entire product.
- **Confusing Serial vs Parallel SLA:** Chaining two \`99%\` services in *series* lowers availability (\`0.99 * 0.99 = 98.01%\`), whereas *parallel* redundancy raises it!

### Interview Questions & Answers
- **Q1: What is the difference between Horizontal Scaling and Vertical Scaling?**
  **Answer:** **Vertical scaling (scale up)** adds more CPU/RAM to one machine (hits hardware limits & downtime); **Horizontal scaling (scale out)** adds more stateless instances behind a load balancer.
- **Q2: Why deploy across multiple Availability Zones instead of just multiple VMs in one AZ?**
  **Answer:** AZs isolate power, cooling, and network faults—multiple VMs in one AZ still share a single point of failure.

### Practice Problems

**Problem 1:** Calculate the combined availability (%) of two \`99.5%\` services chained in **series** (\`a * b\`).

<details>
<summary>Show Hint</summary>
Multiply \`0.995 * 0.995 * 100\` and round to 3 decimal places.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
combined = (0.995 * 0.995) * 100
print(f"Serial SLA: {combined:.3f}%")
\`\`\`

**Output:**
\`\`\`output
Serial SLA: 99.002%
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which cloud model lets you deploy application code while the provider manages OS patching and runtime scaling?',
            options: ['IaaS', 'PaaS', 'Bare-metal colocation', 'DNS'],
            correctOptionIndex: 1,
            explanation: 'Platform as a Service (PaaS) abstracts OS and runtime management so you focus on code.'
          },
          {
            prompt: 'Under the Shared Responsibility Model, who is responsible for configuring IAM least-privilege roles and encrypting sensitive app data?',
            options: ['Only the cloud provider', 'The customer / engineering team', 'The ISP', 'The browser vendor'],
            correctOptionIndex: 1,
            explanation: 'Customers own security IN the cloud (IAM, data encryption, app code, firewall rules).'
          },
          {
            prompt: 'Approximately how much downtime per year corresponds to a 99.9% SLA?',
            options: ['5 seconds', '52.5 minutes', '8.76 hours (525.6 minutes)', '30 days'],
            correctOptionIndex: 2,
            explanation: '0.1% of 525,600 minutes/year is 525.6 minutes (~8.76 hours).'
          },
          {
            prompt: 'What happens to overall availability when two 99% services are required in SERIES?',
            options: ['Increases to 99.99%', 'Drops to 98.01%', 'Stays 99%', 'Becomes 100%'],
            correctOptionIndex: 1,
            explanation: 'Serial dependencies multiply: 0.99 * 0.99 = 0.9801 (98.01%).'
          },
          {
            prompt: 'Why deploy workloads across multiple Availability Zones in a Region?',
            options: ['To survive an isolated datacenter power or network outage', 'To disable HTTPS', 'To eliminate databases', 'To avoid using IP addresses'],
            correctOptionIndex: 0,
            explanation: 'AZs are physically isolated failure domains within the same low-latency region.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Cloud Networking (VPC, Subnets, DNS) & Object Storage',
        topic: 'Cloud Networking & Storage',
        summary: 'Calculate CIDR subnet sizes, separate public/private subnets, and choose Object vs Block vs File storage.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'VPC, Subnets & CIDR Explained Visually',
            channel: 'TechWorld with Nana',
            url: 'https://www.youtube.com/watch?v=bGDMeD6Knaf',
            duration: '16 min'
          }
        ],
        notesMarkdown: `# Cloud Networking (VPC, Subnets, DNS) & Object Storage

## 1. VPC Subnets, CIDR Blocks & Storage Classes

### Definition
A **VPC (Virtual Private Cloud)** is your isolated private IP network in the cloud split into **public subnets** (for load balancers) and **private subnets** (for app servers and databases), while **Object Storage** (S3/GCS) stores immutable files durably behind HTTP keys.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Internet ---> Load Balancer (Public Subnet) ---> App Servers (Private Subnet) ---> PostgreSQL (Private Subnet)
\`\`\`

| Storage Type | Access Method | Example | Best For |
| --- | --- | --- | --- |
| **Object Storage** | HTTP REST (Bucket + Key) | AWS S3, GCS | Resumes, backups, images, static web assets |
| **Block Storage** | Attached virtual disk | AWS EBS, Persistent Disk | Databases, OS boot volumes |
| **File Storage** | Shared NFS / SMB mount | AWS EFS, Filestore | Shared folders across multiple VMs |

### Real-Life Example
A VPC is like a **gated university campus**: the reception gate sits in the **public subnet** (reachable from outside), while exam papers and student records stay inside locked **private buildings** with no direct street door!

### Syntax
\`\`\`python
import ipaddress
net = ipaddress.ip_network("10.0.1.0/24")
print(net.num_addresses)
\`\`\`

### Sample Program & Output
\`\`\`python
import ipaddress

vpc = ipaddress.ip_network("10.0.0.0/16")
subnets = list(vpc.subnets(new_prefix=24))
print("VPC total IPs:", vpc.num_addresses)
print("Number of /24 subnets:", len(subnets))
print("First two subnets:", str(subnets[0]), "|", str(subnets[1]))
print("10.0.1.42 in subnet 1:", ipaddress.ip_address("10.0.1.42") in subnets[1])
\`\`\`

**Output:**
\`\`\`output
VPC total IPs: 65536
Number of /24 subnets: 256
First two subnets: 10.0.0.0/24 | 10.0.1.0/24
10.0.1.42 in subnet 1: True
\`\`\`

### Line-by-Line Explanation
- **Lines 3–4:** Splits a \`10.0.0.0/16\` VPC into \`256\` isolated \`/24\` subnets using Python's built-in \`ipaddress\` module.
- **Lines 5–8:** Confirms total IP capacity (\`65536\`) and checks subnet membership cleanly.

### Key Points to Remember
- **Never expose PostgreSQL (port 5432) directly to \`0.0.0.0/0\` on the public internet**—keep databases in private subnets reachable only by the app server security group!
- Never make private user buckets (like resumes) publicly readable; serve short-lived **Pre-Signed URLs** instead.

### Common Mistakes
- **Making an S3/GCS bucket public-read by mistake:** Classic cloud data breach cause!
- **Allocating tiny \`/28\` subnets for Kubernetes pods:** Runs out of private IPs during autoscaling spikes.

### Interview Questions & Answers
- **Q1: Why place databases in a private subnet instead of a public subnet?**
  **Answer:** Private subnets have no direct route from the public Internet Gateway, drastically shrinking the attack surface even if a firewall rule is misconfigured.
- **Q2: How many total IPv4 addresses are in a \`/24\` CIDR block?**
  **Answer:** \`2^(32 - 24) = 256\` addresses (cloud providers reserve 4–5 of them for network, router, DNS, and broadcast).

### Practice Problems

**Problem 1:** Compute how many IPv4 addresses exist in a \`/26\` subnet using Python \`ipaddress\`.

<details>
<summary>Show Hint</summary>
Inspect \`ipaddress.ip_network("10.0.0.0/26").num_addresses\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import ipaddress
net = ipaddress.ip_network("10.0.0.0/26")
print("/26 total IPs:", net.num_addresses)
\`\`\`

**Output:**
\`\`\`output
/26 total IPs: 64
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Where should a production PostgreSQL database be placed inside a cloud VPC?',
            options: ['Public subnet with 0.0.0.0/0 open', 'Private subnet accessible only from application servers', 'Inside client browser', 'Public S3 bucket'],
            correctOptionIndex: 1,
            explanation: 'Databases belong in private subnets with strict security group rules.'
          },
          {
            prompt: 'Which cloud storage service type is best for storing encrypted user resume files and nightly DB backups?',
            options: ['Object Storage (S3 / GCS)', 'CPU L1 Cache', 'DNS TXT records', 'RAM disk'],
            correctOptionIndex: 0,
            explanation: 'Object storage offers 11-nines durability, lifecycle archival, and encryption at rest.'
          },
          {
            prompt: 'How many total IPv4 addresses are in a /24 CIDR block?',
            options: ['24', '128', '256', '65536'],
            correctOptionIndex: 2,
            explanation: '2^(32 - 24) = 2^8 = 256 total addresses.'
          },
          {
            prompt: 'How should you grant temporary download access to a private file in Object Storage without making the bucket public?',
            options: ['Make bucket world-readable', 'Generate a short-lived Pre-Signed URL', 'Email your AWS root password', 'Disable HTTPS'],
            correctOptionIndex: 1,
            explanation: 'Pre-signed URLs grant time-bounded cryptographic access to a single object.'
          },
          {
            prompt: 'What allows instances in a private subnet to download OS security updates from the internet without allowing unsolicited inbound internet traffic?',
            options: ['NAT Gateway', 'Public IP on every DB', 'Disabling firewalls', 'Open port 22'],
            correctOptionIndex: 0,
            explanation: 'A NAT Gateway allows outbound-only internet access from private subnets.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Docker containers, multi-stage builds, Kubernetes orchestration, and Load Balancing/Autoscaling.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Docker Containers, Images & Multi-Stage Builds',
        topic: 'Docker & Containers',
        summary: 'Package apps reproducibly with layered Docker images, non-root users, and lean multi-stage builds.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Docker Tutorial for Beginners (Full Course)',
            channel: 'TechWorld with Nana',
            url: 'https://www.youtube.com/watch?v=3c-iBn73dDE',
            duration: '30 min segment'
          }
        ],
        notesMarkdown: `# Docker Containers, Images & Multi-Stage Builds

## 1. Containers vs VMs & Layer Caching

### Definition
A **container** packages an application and its exact runtime dependencies into an isolated Linux process sharing the host OS kernel, eliminating "it works on my machine" drift.

### Detailed Theory: What, Why & How It Works

| Dimension | Virtual Machine (VM) | Container (Docker) |
| --- | --- | --- |
| **OS Kernel** | Full guest OS per VM | Shares host Linux kernel |
| **Startup Time** | Tens of seconds to minutes | Milliseconds to ~1 second |
| **Memory Overhead** | High (GBs per VM) | Tiny (MBs per container) |

- **Dockerfile Layer Caching:** Order instructions from **least frequently changed to most frequently changed**: copy \`package.json\` + \`npm ci\` *before* copying \`src/\`, so editing source code reuses the cached dependency layer!
- **Multi-Stage Builds:** Compile/bundle in a heavy builder image (\`node:20\`), then copy only \`dist/\` into a tiny slim runtime image (\`nginx:alpine\` or \`node:20-slim\`) running as a **non-root user**.

### Real-Life Example
Standardized **shipping containers** let cranes load any cargo identically onto ships, trucks, and trains—Docker containers do the same for code across laptops, CI runners, and cloud servers.

### Syntax
\`\`\`dockerfile
FROM node:20-slim AS runtime
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
CMD ["node", "src/index.js"]
\`\`\`

### Sample Program & Output
\`\`\`python
# Simulate Docker layer cache hits when only src/ changes
def count_cache_hits(prev_layers, next_layers):
    hits = 0
    for a, b in zip(prev_layers, next_layers):
        if a == b:
            hits += 1
        else:
            break  # once a layer invalidates, all subsequent layers rebuild
    return hits

good_old = ["FROM node:20", "COPY package.json (h1)", "RUN npm ci", "COPY src (v1)"]
good_new = ["FROM node:20", "COPY package.json (h1)", "RUN npm ci", "COPY src (v2)"]

bad_old = ["FROM node:20", "COPY . (v1)", "RUN npm ci"]
bad_new = ["FROM node:20", "COPY . (v2)", "RUN npm ci"]

print("Good Dockerfile cache hits:", count_cache_hits(good_old, good_new), "/ 4")
print("Bad Dockerfile cache hits:", count_cache_hits(bad_old, bad_new), "/ 3")
\`\`\`

**Output:**
\`\`\`output
Good Dockerfile cache hits: 3 / 4
Bad Dockerfile cache hits: 1 / 3
\`\`\`

### Line-by-Line Explanation
- **Lines 2–9:** Models Docker's exact prefix-based layer invalidation: the first changed layer forces every downstream instruction to rebuild.
- **Lines 11–18:** Copying \`package.json\` before \`src\` preserves 3/4 cached layers (skipping slow \`npm ci\`), whereas \`COPY .\` early busts \`npm ci\` on every single code edit!

### Key Points to Remember
- Add a \`.dockerignore\` excluding \`node_modules\`, \`.git\`, and \`.env\` so secrets are **never** baked into container images!
- Run containers as a non-root \`USER\` for defense in depth.

### Common Mistakes
- **Baking \`.env\` secrets into a Docker image:** Anyone who pulls the image can read them; inject secrets at runtime via environment variables or a secret manager.
- **Storing persistent PostgreSQL data inside the container's ephemeral writable layer:** Deleting the container wipes the database; always mount a persistent volume or use managed Postgres.

### Interview Questions & Answers
- **Q1: Why are containers so much lighter and faster to start than VMs?**
  **Answer:** Containers share the host OS kernel using Linux namespaces (isolation) and cgroups (resource limits) instead of booting an entire separate guest OS kernel.
- **Q2: Why use multi-stage Docker builds?**
  **Answer:** They strip compilers, devDependencies, and build caches out of the final production image, cutting image size and reducing CVEs/attack surface.

### Practice Problems

**Problem 1:** Compute how much image size (MB) is saved when a multi-stage build trims a \`950 MB\` builder image down to \`140 MB\`, both in MB and percentage.

<details>
<summary>Show Hint</summary>
\`saved = 950 - 140\`, \`pct = saved / 950 * 100\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
before, after = 950, 140
saved = before - after
print(f"Saved {saved} MB ({saved / before * 100:.1f}%)")
\`\`\`

**Output:**
\`\`\`output
Saved 810 MB (85.3%)
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why should COPY package.json and RUN npm ci appear BEFORE COPY . in a Dockerfile?',
            options: ['Required by Linux', 'Preserves Docker layer cache so dependencies are not reinstalled on every source edit', 'Makes JSON smaller', 'Enables root login'],
            correctOptionIndex: 1,
            explanation: 'Docker invalidates all layers after the first modified layer; putting stable dependency layers first speeds builds.'
          },
          {
            prompt: 'Why should .env files always be listed in .dockerignore?',
            options: ['Slows down CSS', 'Prevents accidentally baking secrets into container image layers', 'Docker cannot read text files', 'Causes port conflicts'],
            correctOptionIndex: 1,
            explanation: 'Secrets must be injected at runtime, never embedded inside image layers.'
          },
          {
            prompt: 'How do Linux containers isolate processes without running a separate guest OS kernel?',
            options: ['Dual boot', 'Linux namespaces and cgroups sharing the host kernel', 'BIOS virtualization only', 'JavaScript closures'],
            correctOptionIndex: 1,
            explanation: 'Namespaces isolate PIDs/network/mounts while cgroups enforce CPU/RAM limits on the shared kernel.'
          },
          {
            prompt: 'What is the main benefit of a multi-stage Docker build?',
            options: ['Larger image size', 'Smaller, more secure final image without build tools or devDependencies', 'Runs two databases automatically', 'Skips testing'],
            correctOptionIndex: 1,
            explanation: 'Multi-stage builds copy only the compiled artifact into a minimal runtime image.'
          },
          {
            prompt: 'What happens to data written to a container writable layer when the container is removed?',
            options: ['Saved permanently in Git', 'Lost permanently unless stored in a mounted Volume or external DB', 'Copied to DNS', 'Uploaded to S3 automatically'],
            correctOptionIndex: 1,
            explanation: 'Container filesystems are ephemeral; stateful data requires external storage or volumes.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Kubernetes, Load Balancing & Autoscaling',
        topic: 'Kubernetes & Scaling',
        summary: 'Orchestrate stateless pods with Deployments, Services, readiness probes, and Horizontal Pod Autoscaling.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Kubernetes Explained in 15 Minutes',
            channel: 'TechWorld with Nana',
            url: 'https://www.youtube.com/watch?v=VnvRFRk_51k',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# Kubernetes, Load Balancing & Autoscaling

## 1. Declarative Reconciliation, Probes & Autoscaling

### Definition
**Kubernetes (K8s)** is a container orchestrator that continuously reconciles actual cluster state against your desired YAML specification—handling self-healing, rolling zero-downtime updates, load balancing, and autoscaling.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Client ---> Ingress (HTTPS) ---> K8s Service (Stable ClusterIP) ---> [ Pod 1 | Pod 2 | Pod 3 ] (Deployment + HPA)
\`\`\`

| Probe Type | Question Asked | Action on Failure |
| --- | --- | --- |
| **Liveness Probe** | Is the process deadlocked/crashed? | Restart the container |
| **Readiness Probe** | Is the app ready to serve traffic (e.g., DB connected)? | Temporarily remove Pod from Service load balancer |

- **HPA Formula:** \`desiredReplicas = ceil(currentReplicas * (currentCPU / targetCPU))\` bounded by \`[minReplicas, maxReplicas]\`.

### Real-Life Example
Kubernetes is like an **autopilot cruise controller**: you declare "keep 3 healthy API pods running and scale up if CPU > 70%." If a node crashes at 3 AM, K8s detects only 2 pods remain and automatically starts a replacement pod on a healthy node.

### Syntax
\`\`\`python
import math
desired = max(min_rep, min(max_rep, math.ceil(current * (cpu_now / cpu_target))))
\`\`\`

### Sample Program & Output
\`\`\`python
import math

def hpa_replicas(current, cpu_now, cpu_target, min_rep=2, max_rep=10):
    raw = math.ceil(current * (cpu_now / cpu_target))
    return max(min_rep, min(max_rep, raw))

# Round-robin load balancer across healthy pods
def route_requests(pods, count):
    return [pods[i % len(pods)] for i in range(count)]

print("Scale up (2 pods @ 85% CPU, target 50%):", hpa_replicas(2, 85, 50))
print("Scale down cap (4 pods @ 10% CPU):", hpa_replicas(4, 10, 50, min_rep=2))
print("Round-robin:", route_requests(["pod-a", "pod-b", "pod-c"], 5))
\`\`\`

**Output:**
\`\`\`output
Scale up (2 pods @ 85% CPU, target 50%): 4
Scale down cap (4 pods @ 10% CPU): 2
Round-robin: ['pod-a', 'pod-b', 'pod-c', 'pod-a', 'pod-b']
\`\`\`

### Line-by-Line Explanation
- **Lines 3–5:** Implements Kubernetes HPA's exact target-utilization scaling ratio clamped between \`min_rep\` and \`max_rep\`.
- **Lines 8–13:** Scales \`2 -> 4\` pods during a traffic spike, respects \`min_rep = 2\` during idle hours, and distributes requests evenly round-robin.

### Key Points to Remember
- Pods are **ephemeral** (their IPs change on restart); always connect via a stable Kubernetes **Service** DNS name.
- Always configure **CPU/memory requests and limits** so one noisy container cannot starve neighboring pods on the same node.

### Common Mistakes
- **Using a Liveness probe that checks an external database:** If the DB blips for 3 seconds, K8s kills and restarts EVERY API pod simultaneously (cascading failure)! Check DB health in **Readiness**, not Liveness.
- **Hardcoding Pod IP addresses:** Breaks immediately on the next rolling deploy.

### Interview Questions & Answers
- **Q1: What is the difference between a Readiness Probe and a Liveness Probe?**
  **Answer:** Readiness controls whether a Pod receives Service traffic (stops routing until ready without killing it); Liveness restarts a stuck/crashed container.
- **Q2: How do Rolling Updates achieve zero downtime?**
  **Answer:** K8s starts new-version Pods, waits for their Readiness Probes to pass, shifts traffic over, and only then gracefully terminates old Pods (\`maxUnavailable: 0\`).

### Practice Problems

**Problem 1:** Compute desired HPA replicas when \`current = 3\`, \`cpu_now = 90\`, \`cpu_target = 60\`, \`max_rep = 8\`.

<details>
<summary>Show Hint</summary>
\`math.ceil(3 * (90 / 60)) = math.ceil(4.5) = 5\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
print("Desired replicas:", min(8, math.ceil(3 * (90 / 60))))
\`\`\`

**Output:**
\`\`\`output
Desired replicas: 5
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What happens when a Pod fails its Readiness Probe in Kubernetes?',
            options: ['The entire cluster shuts down', 'It is removed from Service load-balancer endpoints until healthy again', 'Its YAML is deleted', 'CPU limit doubles'],
            correctOptionIndex: 1,
            explanation: 'Readiness gates traffic routing without necessarily killing the container.'
          },
          {
            prompt: 'Why should clients talk to a Kubernetes Service instead of a Pod IP directly?',
            options: ['Pods do not have IPs', 'Pods are ephemeral and get new IPs on restart/scaling; Services provide a stable virtual IP and DNS', 'Services disable encryption', 'Pods cannot handle HTTP'],
            correctOptionIndex: 1,
            explanation: 'Services decouple consumers from ephemeral Pod lifecycles.'
          },
          {
            prompt: 'Under HPA, if 2 pods average 85% CPU and target is 50%, how many replicas are requested?',
            options: ['2', '3', '4', '10'],
            correctOptionIndex: 2,
            explanation: 'ceil(2 * 85 / 50) = ceil(3.4) = 4 replicas.'
          },
          {
            prompt: 'Why should a Liveness Probe NOT fail when an external database has a brief hiccup?',
            options: ['Liveness restarts containers, causing a thundering-herd restart storm across all pods', 'Liveness probes cannot use HTTP', 'It disables logging', 'Databases never fail'],
            correctOptionIndex: 0,
            explanation: 'Restarting healthy app processes will not fix a remote DB blip; use Readiness instead.'
          },
          {
            prompt: 'What Kubernetes object ensures a desired number of identical Pod replicas stay running and supports rolling updates?',
            options: ['ConfigMap', 'Deployment', 'Secret', 'Ingress'],
            correctOptionIndex: 1,
            explanation: 'Deployments manage ReplicaSets for declarative scaling and zero-downtime rollouts.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Infrastructure as Code (IaC), CI/CD pipelines, Observability (Logs/Metrics/Traces), and Cloud Security/FinOps.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'CI/CD Pipelines, IaC & Deployment Strategies',
        topic: 'CI/CD & Infrastructure as Code',
        summary: 'Automate build/test/deploy with CI/CD, manage reproducible infra with Terraform IaC, and roll out safely via Canary/Blue-Green.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'CI/CD & Deployment Strategies (Blue-Green vs Canary)',
            channel: 'ByteByteGo',
            url: 'https://www.youtube.com/watch?v=scEDHsr3APg',
            duration: '12 min'
          }
        ],
        notesMarkdown: `# CI/CD Pipelines, IaC & Deployment Strategies

## 1. Automated Pipelines, Declarative IaC & Safe Rollouts

### Definition
**CI/CD** automatically builds, tests, and deploys every code change, while **Infrastructure as Code (IaC)** declares servers, networks, and databases in version-controlled files (like Terraform) instead of manual console clicks.

### Detailed Theory: What, Why & How It Works

| Rollout Strategy | How It Works | Rollback Speed | Cost |
| --- | --- | --- | --- |
| **Rolling Update** | Replace instances gradually | Medium | Low (1x capacity) |
| **Blue-Green** | Run full Green env, flip router from Blue -> Green | Instant (flip back) | Higher (brief 2x) |
| **Canary** | Route 5% -> 25% -> 100% traffic while watching error rate | Very Fast | Low |

### Real-Life Example
A **Canary rollout** is like testing a new exam portal on **one single batch of 50 students** before opening it to all 5,000 students—if error rates spike above 1%, traffic automatically reverts before anyone else is affected.

### Syntax
\`\`\`python
# Automated canary promotion gate
promote = (canary_error_rate <= max_error_rate) and (canary_p95_ms <= max_p95_ms)
\`\`\`

### Sample Program & Output
\`\`\`python
def evaluate_canary(stages):
    for traffic_pct, err_rate, p95_ms in stages:
        if err_rate > 0.01 or p95_ms > 300:
            return f"ROLLBACK at {traffic_pct}% (err={err_rate:.2%}, p95={p95_ms}ms)"
    return "PROMOTED to 100%"

healthy = [(5, 0.002, 120), (25, 0.003, 135), (100, 0.002, 130)]
buggy = [(5, 0.002, 120), (25, 0.035, 410), (100, 0.05, 500)]

print("Release v1.4:", evaluate_canary(healthy))
print("Release v1.5:", evaluate_canary(buggy))
\`\`\`

**Output:**
\`\`\`output
Release v1.4: PROMOTED to 100%
Release v1.5: ROLLBACK at 25% (err=3.50%, p95=410ms)
\`\`\`

### Line-by-Line Explanation
- **Lines 1–5:** Checks automated SLO guardrails (error rate <= 1%, p95 latency <= 300ms) at every progressive traffic stage.
- **Lines 7–11:** Promotes healthy \`v1.4\` to 100% and halts/rolls back buggy \`v1.5\` at 25% before impacting the majority of users.

### Key Points to Remember
- Never store Terraform state (\`.tfstate\`) unencrypted in Git—store it in an encrypted remote backend with state locking!
- Keep database migrations **backward-compatible (expand-and-contract)** so rolling back app code never breaks the DB schema.

### Common Mistakes
- **Manual "ClickOps" edits in cloud console alongside Terraform:** Causes configuration drift that breaks the next \`terraform apply\`.
- **Running destructive \`DROP COLUMN\` in the same deploy as code removal:** Makes instant rollback impossible.

### Interview Questions & Answers
- **Q1: Why is Blue-Green deployment rollback nearly instantaneous?**
  **Answer:** The previous stable Blue environment stays warm while Green receives traffic; rolling back simply switches the load balancer back to Blue.
- **Q2: What is the Expand-and-Contract pattern for zero-downtime DB migrations?**
  **Answer:** First add the new column/table alongside the old one (expand), deploy code writing to both, backfill, switch reads, and only remove the old column in a later release (contract).

### Practice Problems

**Problem 1:** Compute how many Canary stages pass if thresholds are \`err <= 0.01\` and stages are \`[(10, 0.005), (50, 0.009), (100, 0.004)]\`.

<details>
<summary>Show Hint</summary>
Count stages where \`err <= 0.01\` (all 3 pass).
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
stages = [(10, 0.005), (50, 0.009), (100, 0.004)]
passed = sum(1 for _, err in stages if err <= 0.01)
print(f"Passed {passed}/{len(stages)} stages")
\`\`\`

**Output:**
\`\`\`output
Passed 3/3 stages
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which deployment strategy gradually shifts 5% -> 25% -> 100% of live traffic to the new version while checking metrics?',
            options: ['Big-bang recreate', 'Canary deployment', 'Manual FTP', 'Cold backup'],
            correctOptionIndex: 1,
            explanation: 'Canary releases limit blast radius by exposing a small percentage of users first.'
          },
          {
            prompt: 'What is Infrastructure as Code (IaC)?',
            options: ['Clicking buttons in a web console', 'Declaring and versioning cloud resources in automated configuration files like Terraform', 'Writing CSS in Java', 'Hardcoding IP addresses'],
            correctOptionIndex: 1,
            explanation: 'IaC makes environments repeatable, peer-reviewed, and auditable in Git.'
          },
          {
            prompt: 'Why should Terraform state files be stored in a remote encrypted backend with locking?',
            options: ['Prevents concurrent team edits from corrupting state and protects sensitive attributes', 'Makes YAML prettier', 'Avoids HTTPS', 'Deletes old VMs'],
            correctOptionIndex: 0,
            explanation: 'Remote backends with locking prevent race conditions and keep state out of Git.'
          },
          {
            prompt: 'Which deployment strategy keeps two full environments warm so rollback is an instant router switch?',
            options: ['Blue-Green deployment', 'In-place edit', 'Single server restart', 'Offline batch'],
            correctOptionIndex: 0,
            explanation: 'Blue-Green switches router traffic between two complete environments.'
          },
          {
            prompt: 'Why use backward-compatible (expand-and-contract) database migrations during zero-downtime deploys?',
            options: ['So old and new app versions can run safely side-by-side and roll back cleanly', 'To skip backups', 'To double table size permanently', 'SQL requires dropping tables first'],
            correctOptionIndex: 0,
            explanation: 'During a rolling deploy or rollback, both old and new code must work against the live schema.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Observability (Logs, Metrics, Traces) & Cloud FinOps',
        topic: 'Observability & Cloud Resilience',
        summary: 'Instrument structured logs, p95/p99 latency percentiles, distributed traces, error budgets, and circuit breakers.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Logs, Metrics & Traces (3 Pillars of Observability)',
            channel: 'IBM Technology',
            url: 'https://www.youtube.com/watch?v=xQ6vP_s6z3k',
            duration: '11 min'
          }
        ],
        notesMarkdown: `# Observability (Logs, Metrics, Traces) & Cloud FinOps

## 1. Three Pillars of Observability, p95 Latency & Circuit Breakers

### Definition
**Observability** lets engineers diagnose *why* a distributed cloud system is slow or failing using **Logs** (discrete structured events), **Metrics** (numeric time-series like error rate and p95 latency), and **Distributed Traces** (end-to-end request spans across microservices).

### Detailed Theory: What, Why & How It Works
- **Why average latency hides pain:** If 95 requests take \`40ms\` and 5 requests take \`4,000ms\`, average latency looks decent (\`238ms\`) while 1 in 20 users waits 4 full seconds! Always monitor **p95 and p99 percentiles**.
- **Circuit Breaker pattern:** When a downstream dependency fails repeatedly, open the circuit to fail fast (returning a safe fallback) instead of letting thousands of hanging requests exhaust server threads.

| Pillar | What It Answers | Example |
| --- | --- | --- |
| **Metrics** | *Is something wrong right now?* | \`http_5xx_rate > 2%\`, \`p95_latency = 820ms\` |
| **Traces** | *Which service/DB call caused the slowdown?* | Span tree showing \`POST /checkout -> DB query 740ms\` |
| **Structured Logs** | *What exact context/error happened?* | JSON log with \`requestId\`, \`status\`, \`errorCode\` (NO PII/secrets!) |

### Real-Life Example
An electrical **circuit breaker** in your house trips instantly when a faulty appliance shorts out—protecting the rest of the house from catching fire, just as a software circuit breaker stops one failing API from crashing the whole backend!

### Syntax
\`\`\`python
# Nearest-rank percentile p95
s = sorted(latencies_ms)
p95 = s[math.ceil(0.95 * len(s)) - 1]
\`\`\`

### Sample Program & Output
\`\`\`python
import math

def percentile(values, p):
    s = sorted(values)
    idx = max(0, math.ceil((p / 100.0) * len(s)) - 1)
    return s[idx]

latencies = [22, 25, 28, 30, 31, 35, 40, 42, 48, 950]
avg = sum(latencies) / len(latencies)
print(f"Average: {avg:.1f}ms | p50: {percentile(latencies, 50)}ms | p95: {percentile(latencies, 95)}ms")
\`\`\`

**Output:**
\`\`\`output
Average: 125.1ms | p50: 31ms | p95: 950ms
\`\`\`

### Line-by-Line Explanation
- **Lines 3–6:** Computes exact nearest-rank percentile on sorted latency samples.
- **Lines 8–10:** Shows how a single 950ms tail spike is masked by \`p50 = 31ms\` and \`avg = 125.1ms\` yet immediately exposed by \`p95 = 950ms\`.

### Key Points to Remember
- **Never log passwords, OTPs, JWTs, or API keys** in application logs!
- Propagate a correlation \`X-Request-Id\` header across services so logs and traces tie together cleanly.
- Tag cloud resources by environment/team and set **budget alerts** (FinOps) to catch runaway autoscaling early.

### Common Mistakes
- **Alerting on noisy average CPU instead of user-facing Golden Signals:** Alert on **Latency, Traffic, Errors, and Saturation**!
- **Retrying failed downstream calls immediately in a tight loop without backoff/jitter:** Triggers a retry storm that knocks out a recovering service.

### Interview Questions & Answers
- **Q1: What are the Four Golden Signals of SRE monitoring?**
  **Answer:** **Latency** (request duration), **Traffic** (requests/sec), **Errors** (failed request rate), and **Saturation** (how full CPU/RAM/DB connections are).
- **Q2: Why add random jitter to exponential backoff retries?**
  **Answer:** Without jitter, 1,000 clients that failed at the same millisecond will all retry at the exact same second (2s, 4s, 8s), causing synchronized **thundering herd** spikes.

### Practice Problems

**Problem 1:** Implement a minimal Circuit Breaker counter that opens (\`state = "OPEN"\`) once \`failures >= 3\`.

<details>
<summary>Show Hint</summary>
Track \`failures = 0\`, increment on each \`False\` outcome, and set \`state = "OPEN"\` when \`failures >= 3\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
failures = 0
state = "CLOSED"
for ok in [True, False, False, False]:
    if ok:
        failures = 0
    else:
        failures += 1
        if failures >= 3:
            state = "OPEN"
print(f"Failures={failures}, Circuit={state}")
\`\`\`

**Output:**
\`\`\`output
Failures=3, Circuit=OPEN
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which three pillars make up modern cloud Observability?',
            options: ['HTML, CSS, JS', 'Logs, Metrics, and Distributed Traces', 'DNS, ARP, ICMP', 'SQL, NoSQL, CSV'],
            correctOptionIndex: 1,
            explanation: 'Metrics alert you, traces localize the bottleneck, and structured logs show exact event details.'
          },
          {
            prompt: 'Why is p95/p99 latency far more informative than average latency?',
            options: ['Averages hide severe tail-latency spikes experienced by real users', 'p95 is always smaller than p50', 'Averages cannot be calculated in Python', 'p99 ignores slow requests'],
            correctOptionIndex: 0,
            explanation: 'Tail percentiles reveal worst-case user experience masked by fast median requests.'
          },
          {
            prompt: 'What does a Circuit Breaker do when a downstream API fails repeatedly?',
            options: ['Retries infinitely with 0ms delay', 'Opens to fail fast with a safe fallback, protecting server threads and letting the dependency recover', 'Deletes the database', 'Restarts the client browser'],
            correctOptionIndex: 1,
            explanation: 'Circuit breakers stop cascading failures across microservices.'
          },
          {
            prompt: 'Why add random jitter to exponential backoff retries?',
            options: ['Prevents synchronized thundering-herd retry spikes', 'Eliminates HTTPS', 'Increases CPU load', 'Removes error logs'],
            correctOptionIndex: 0,
            explanation: 'Jitter spreads retry timestamps evenly so recovering services are not slammed simultaneously.'
          },
          {
            prompt: 'Which sensitive items must NEVER be written to cloud application logs?',
            options: ['HTTP status codes', 'Passwords, OTPs, JWT tokens, and API keys', 'Request latency in ms', 'Route path names'],
            correctOptionIndex: 1,
            explanation: 'Logging credentials or secrets leaks them to log aggregators and anyone with log read access.'
          }
        ]
      }
    ]
  }
];
