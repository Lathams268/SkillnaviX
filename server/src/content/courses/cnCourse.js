/**
 * Complete hand-written Computer Networks Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with OSI/TCP diagrams, comparison tables, verified Python networking code + outputs,
 * hints & hidden solutions, and gate test questions.
 */

export const CN_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'OSI & TCP/IP models, encapsulation, MAC vs IP, IPv4 CIDR subnetting, ARP, and routing.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'OSI & TCP/IP Models, Encapsulation & Addressing',
        topic: 'OSI & TCP/IP Models',
        summary: 'Map protocols across all 7 OSI / 4 TCP-IP layers, trace packet encapsulation, and contrast MAC vs IP addresses.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'OSI Model & TCP/IP Explained Clearly',
            channel: 'PowerCert Animated Videos',
            url: 'https://www.youtube.com/watch?v=vv4y_uOneC0',
            duration: '11 min'
          }
        ],
        notesMarkdown: `# OSI & TCP/IP Models, Encapsulation & Addressing

## 1. Layered Networking, Encapsulation & PDU Names

### Definition
The **OSI (7-layer)** and **TCP/IP (4-layer)** models divide network communication into clean modular layers where each sender layer wraps data in a header (**encapsulation**) and each receiver layer unwraps it (**decapsulation**).

### Detailed Theory: What, Why & How It Works

| OSI Layer | TCP/IP Layer | PDU Name | Key Protocols / Hardware |
| --- | --- | --- | --- |
| 7–5 App/Pres/Sess | **Application** | Data / Message | HTTP/S, DNS, SMTP, SSH, MQTT |
| 4 Transport | **Transport** | Segment / Datagram | TCP, UDP (Ports 0–65535) |
| 3 Network | **Internet** | Packet | IPv4, IPv6, ICMP, Routers |
| 2 Data Link | **Link** | Frame | Ethernet, Wi-Fi, MAC addresses, Switches |
| 1 Physical | **Link** | Bits | Copper, Fiber optics, Radio waves |

- **MAC vs IP Address:** Your **IP address** (Layer 3) stays end-to-end (source to destination across the internet); your **MAC address** (Layer 2) changes at **every single router hop** (resolved locally via **ARP**)!

### Real-Life Example
Sending a letter: **Data** = your letter; **TCP port** = apartment/office room number; **IP** = street address & city (stays constant end-to-end); **MAC** = each local courier truck handing the parcel to the next hub!

### Syntax
\`\`\`python
# Encapsulate top-down, decapsulate bottom-up
packet = {"eth": "MAC", "ip": "10.0.0.1->10.0.0.2", "tcp": "443", "data": payload}
\`\`\`

### Sample Program & Output
\`\`\`python
def encapsulate(data, port, src_ip, dst_ip, next_hop_mac):
    segment = f"[TCP:{port}|{data}]"
    packet = f"[IP:{src_ip}->{dst_ip}|{segment}]"
    frame = f"[ETH:{next_hop_mac}|{packet}]"
    return frame

wire = encapsulate("GET /", 443, "192.168.1.5", "93.184.216.34", "AA:BB:CC:11:22:33")
print("On the wire:", wire)
\`\`\`

**Output:**
\`\`\`output
On the wire: [ETH:AA:BB:CC:11:22:33|[IP:192.168.1.5->93.184.216.34|[TCP:443|GET /]]]
\`\`\`

### Line-by-Line Explanation
- **Lines 1–5:** Wraps application data successively in Transport (Segment), Network (Packet), and Data Link (Frame) headers.
- **Lines 7–8:** Prints the encapsulated frame ready for transmission over the physical medium.

### Key Points to Remember
- **Switches** forward frames at **Layer 2** using MAC tables; **Routers** forward packets at **Layer 3** using IP routing tables.
- **ARP (Address Resolution Protocol)** maps a known local IPv4 address to its Ethernet MAC address on the LAN.

### Common Mistakes
- **Thinking destination MAC is the remote Google server's MAC:** The Layer 2 destination MAC is always your **default gateway router's** MAC for off-subnet traffic!
- **Confusing Ports (Layer 4) with IP Addresses (Layer 3):** IP identifies the host machine; Port identifies the specific process/service on that host.

### Interview Questions & Answers
- **Q1: Which address changes at every router hop as a packet crosses the internet—IP or MAC?**
  **Answer:** The **MAC address** (Layer 2) is rewritten at every single hop; the destination **IP address** (Layer 3) stays unchanged end-to-end (except when NAT rewrites private/public IPs at a boundary).
- **Q2: What does ARP do?**
  **Answer:** ARP broadcasts "Who has IP 192.168.1.1?" on the local LAN so the owner replies with its Layer 2 MAC address.

### Practice Problems

**Problem 1:** Map \`["HTTP", "TCP", "IPv4", "Ethernet"]\` to their OSI layer numbers \`7, 4, 3, 2\`.

<details>
<summary>Show Hint</summary>
Use a dictionary \`{"HTTP": 7, "TCP": 4, "IPv4": 3, "Ethernet": 2}\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
layers = {"HTTP": 7, "TCP": 4, "IPv4": 3, "Ethernet": 2}
print([(p, f"L{layers[p]}") for p in ["HTTP", "TCP", "IPv4", "Ethernet"]])
\`\`\`

**Output:**
\`\`\`output
[('HTTP', 'L7'), ('TCP', 'L4'), ('IPv4', 'L3'), ('Ethernet', 'L2')]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'At which OSI layer do Routers make forwarding decisions using IP addresses?',
            options: ['Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 3 (Network)', 'Layer 7 (Application)'],
            correctOptionIndex: 2,
            explanation: 'Routers operate at Layer 3 using IP routing tables.'
          },
          {
            prompt: 'Which address changes at EVERY router hop as a packet travels across multiple networks?',
            options: ['Destination IP address', 'Layer 2 MAC address', 'TCP destination port', 'HTTP URL path'],
            correctOptionIndex: 1,
            explanation: 'Each link-layer hop strips and replaces the Ethernet/Wi-Fi frame MAC header.'
          },
          {
            prompt: 'What is the function of ARP (Address Resolution Protocol)?',
            options: ['Encrypts HTTP', 'Resolves a local IPv4 address to its Layer 2 MAC address', 'Translates domain names to IPs', 'Compresses packets'],
            correctOptionIndex: 1,
            explanation: 'ARP discovers the hardware MAC address corresponding to an IP on the same LAN.'
          },
          {
            prompt: 'What is the Transport Layer (Layer 4) Protocol Data Unit (PDU) called for TCP?',
            options: ['Frame', 'Packet', 'Segment', 'Bit'],
            correctOptionIndex: 2,
            explanation: 'TCP encapsulates data into Segments (UDP uses Datagrams).'
          },
          {
            prompt: 'Which networking device forwards Ethernet frames within a LAN using MAC address tables?',
            options: ['Layer 2 Switch', 'DNS Resolver', 'Load Balancer only', 'Firewall only'],
            correctOptionIndex: 0,
            explanation: 'Switches learn MAC-to-port mappings at Layer 2.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'IPv4 Subnetting (CIDR), NAT & Routing',
        topic: 'IPv4 Subnetting & Routing',
        summary: 'Compute subnet masks, network/broadcast/usable host ranges, Longest Prefix Match routing, and NAT.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Subnetting & CIDR Made Easy',
            channel: 'Practical Networking',
            url: 'https://www.youtube.com/watch?v=bwG0xb-UeLE',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# IPv4 Subnetting (CIDR), NAT & Routing

## 1. CIDR Masks, Usable Hosts & Longest Prefix Match

### Definition
**CIDR (Classless Inter-Domain Routing)** splits IPv4 space into variable-sized subnets written \`IP/prefix\` (like \`192.168.10.0/26\`), while routers forward packets using **Longest Prefix Match** and **NAT** lets thousands of private LAN devices share one public IPv4 address.

### Detailed Theory: What, Why & How It Works
- **Host Count Formula:** For prefix \`/p\`, host bits \`h = 32 - p\`. Total addresses = \`2^h\`; usable host IPs = \`2^h - 2\` (subtracting network ID and broadcast address).

| CIDR | Subnet Mask | Total IPs | Usable Hosts |
| --- | --- | --- | --- |
| \`/24\` | \`255.255.255.0\` | 256 | 254 |
| \`/25\` | \`255.255.255.128\` | 128 | 126 |
| \`/26\` | \`255.255.255.192\` | 64 | 62 |
| \`/30\` | \`255.255.255.252\` | 4 | 2 (point-to-point link) |

- **Private RFC 1918 Ranges (non-routable on public internet):** \`10.0.0.0/8\`, \`172.16.0.0/12\`, and \`192.168.0.0/16\`.

### Real-Life Example
**NAT (PAT)** at your home Wi-Fi router works like a **company phone switchboard**: 15 phones inside use private extensions (\`192.168.1.x\`) and share 1 public company phone number by mapping each active call to a unique temporary source port!

### Syntax
\`\`\`python
import ipaddress
net = ipaddress.ip_network("192.168.10.0/26")
usable = net.num_addresses - 2
\`\`\`

### Sample Program & Output
\`\`\`python
import ipaddress

net = ipaddress.ip_network("192.168.10.0/26")
print("Network:", net.network_address, "| Broadcast:", net.broadcast_address)
print("Mask:", net.netmask, "| Usable hosts:", net.num_addresses - 2)

# Longest Prefix Match routing table
routes = [
    (ipaddress.ip_network("0.0.0.0/0"), "Default-GW"),
    (ipaddress.ip_network("10.1.0.0/16"), "Campus-Core"),
    (ipaddress.ip_network("10.1.2.0/24"), "CSE-Lab-Router"),
]
dest = ipaddress.ip_address("10.1.2.45")
matches = [r for r in routes if dest in r[0]]
best_net, next_hop = max(matches, key=lambda r: r[0].prefixlen)
print(f"Route for {dest}: {next_hop} ({best_net})")
\`\`\`

**Output:**
\`\`\`output
Network: 192.168.10.0 | Broadcast: 192.168.10.63
Mask: 255.255.255.192 | Usable hosts: 62
Route for 10.1.2.45: CSE-Lab-Router (10.1.2.0/24)
\`\`\`

### Line-by-Line Explanation
- **Lines 3–5:** Calculates exact network ID, broadcast address, subnet mask, and \`62\` usable hosts for \`/26\`.
- **Lines 8–16:** Selects the most specific matching route (\`/24\` beats \`/16\` and \`/0\`) using Longest Prefix Match!

### Key Points to Remember
- **Longest Prefix Match** means the router always prefers the *most specific* (highest \`/prefix\`) matching subnet in its forwarding table.
- \`127.0.0.1\` (\`localhost\`) loops traffic strictly inside your own OS network stack without touching a NIC.

### Common Mistakes
- **Forgetting to subtract 2 for network + broadcast addresses:** A \`/26\` gives **62** usable hosts, not 64.
- **Thinking private \`192.168.x.x\` IPs are globally unique:** Millions of homes reuse the exact same \`192.168.1.0/24\` range behind NAT.

### Interview Questions & Answers
- **Q1: How many usable host IPs does a \`/27\` subnet provide?**
  **Answer:** \`32 - 27 = 5\` host bits -> \`2^5 - 2 = 30\` usable hosts (subnet mask \`255.255.255.224\`).
- **Q2: Why was NAT invented and what problem did it delay?**
  **Answer:** NAT/PAT maps many private RFC 1918 LAN addresses onto one public IPv4 address using source ports, dramatically extending IPv4 life while IPv6 (128-bit) rolls out.

### Practice Problems

**Problem 1:** Print the usable host count and subnet mask for \`10.20.30.0/27\` using Python \`ipaddress\`.

<details>
<summary>Show Hint</summary>
Use \`net.netmask\` and \`net.num_addresses - 2\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import ipaddress
net = ipaddress.ip_network("10.20.30.0/27")
print("Mask:", net.netmask, "| Usable:", net.num_addresses - 2)
\`\`\`

**Output:**
\`\`\`output
Mask: 255.255.255.224 | Usable: 30
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'How many usable host IPv4 addresses exist in a /26 subnet?',
            options: ['26', '62', '64', '126'],
            correctOptionIndex: 1,
            explanation: '2^(32 - 26) - 2 = 64 - 2 = 62 usable host addresses.'
          },
          {
            prompt: 'When a destination IP matches both 10.1.0.0/16 and 10.1.2.0/24 in a router table, which route wins?',
            options: ['10.1.0.0/16', '10.1.2.0/24 (Longest Prefix Match)', '0.0.0.0/0', 'Randomly chosen'],
            correctOptionIndex: 1,
            explanation: 'Routers always pick the most specific (longest prefix length) matching entry.'
          },
          {
            prompt: 'Which IPv4 address belongs to a private RFC 1918 range?',
            options: ['8.8.8.8', '192.168.1.50', '1.1.1.1', '93.184.216.34'],
            correctOptionIndex: 1,
            explanation: '10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16 are RFC 1918 private ranges.'
          },
          {
            prompt: 'What is the dotted-decimal subnet mask for /25?',
            options: ['255.255.255.0', '255.255.255.128', '255.255.255.192', '255.255.255.252'],
            correctOptionIndex: 1,
            explanation: '1 extra bit in the 4th octet = 128 -> 255.255.255.128.'
          },
          {
            prompt: 'What does PAT / NAT allow a home router to do?',
            options: ['Increase fiber speed 10x', 'Share one public IPv4 address across many private LAN devices using port mappings', 'Replace DNS', 'Encrypt disk drives'],
            correctOptionIndex: 1,
            explanation: 'Port Address Translation maps private IP:port pairs onto unique ports on the public IP.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'TCP vs UDP, 3-way handshake, flow & congestion control, DNS resolution, and HTTP/1.1 vs HTTP/2 vs HTTP/3.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'TCP vs UDP, 3-Way Handshake & Congestion Control',
        topic: 'TCP, UDP & Congestion Control',
        summary: 'Trace SYN/SYN-ACK/ACK handshakes, compare TCP vs UDP, and model Slow Start & AIMD congestion control.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'TCP vs UDP & 3-Way Handshake Visualized',
            channel: 'ByteByteGo',
            url: 'https://www.youtube.com/watch?v=uwoD5YsGACg',
            duration: '9 min'
          }
        ],
        notesMarkdown: `# TCP vs UDP, 3-Way Handshake & Congestion Control

## 1. Reliable Streams, 3-Way Handshake & AIMD Congestion Window

### Definition
**TCP** is a connection-oriented transport protocol guaranteeing ordered, lossless delivery via acknowledgments and congestion control, while **UDP** is a minimal connectionless datagram protocol trading reliability for ultra-low latency.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Client --[ SYN (seq=100) ]------------> Server
Client <--[ SYN-ACK (seq=300, ack=101) ]-- Server
Client --[ ACK (ack=301) ]------------> Server   (Connection ESTABLISHED!)
\`\`\`

| Feature | TCP | UDP |
| --- | --- | --- |
| **Connection** | 3-way handshake required | Connectionless (0-RTT) |
| **Reliability & Ordering** | Guaranteed (retransmit + seq #) | Best-effort (may drop/reorder) |
| **Header Size** | 20–60 bytes | 8 bytes |
| **Best For** | HTTP/1.1-2, PostgreSQL, SSH, Email | Live video/voice calls, DNS queries, Gaming, QUIC/HTTP3 |

- **Flow Control vs Congestion Control:**
  - **Flow Control (\`rwnd\`):** Protects a slow **receiver** from buffer overflow.
  - **Congestion Control (\`cwnd\`):** Protects the **shared network routers** via **Slow Start** (doubles \`cwnd\` each RTT up to \`ssthresh\`) -> **Congestion Avoidance** (\`+1\` per RTT) -> halving \`cwnd\` on packet loss (**AIMD**)!

### Real-Life Example
**TCP** is certified registered mail with delivery receipts and numbered boxes; **UDP** is live radio broadcasting—if one audio frame drops in a Zoom call, re-sending it 300ms late would only make speech stutter!

### Syntax
\`\`\`python
# TCP Reno AIMD congestion window update
if packet_loss: ssthresh = max(1, cwnd // 2); cwnd = ssthresh
elif cwnd < ssthresh: cwnd *= 2   # Slow Start
else: cwnd += 1                   # Congestion Avoidance
\`\`\`

### Sample Program & Output
\`\`\`python
def simulate_tcp_cwnd(events, ssthresh=8):
    cwnd = 1
    history = [cwnd]
    for ev in events:
        if ev == "LOSS":
            ssthresh = max(1, cwnd // 2)
            cwnd = ssthresh
        elif cwnd < ssthresh:
            cwnd *= 2
        else:
            cwnd += 1
        history.append(cwnd)
    return history

trace = simulate_tcp_cwnd(["ACK", "ACK", "ACK", "ACK", "ACK", "LOSS", "ACK"])
print("TCP cwnd trace (MSS):", trace)
\`\`\`

**Output:**
\`\`\`output
TCP cwnd trace (MSS): [1, 2, 4, 8, 9, 10, 5, 6]
\`\`\`

### Line-by-Line Explanation
- **Lines 1–13:** Models TCP Slow Start (\`1 -> 2 -> 4 -> 8\`), linear Congestion Avoidance (\`8 -> 9 -> 10\`), multiplicative decrease on loss (\`10 -> 5\`), and additive recovery (\`5 -> 6\`).

### Key Points to Remember
- Effective sending window is \`min(cwnd, rwnd)\`—limited by whichever is tighter: the network or the receiver.
- **TIME_WAIT** (~60s) after TCP \`FIN\` teardown ensures delayed duplicate packets from the old connection don't corrupt a new connection reusing the same port pair.

### Common Mistakes
- **Confusing Flow Control with Congestion Control:** Flow control is end-to-end (receiver buffer \`rwnd\`); congestion control is network-wide (\`cwnd\`).
- **Assuming UDP can never be reliable:** QUIC (used by HTTP/3) builds modern reliable, multiplexed, TLS-1.3 encrypted streams *on top of UDP*!

### Interview Questions & Answers
- **Q1: Why does TCP need a 3-way handshake instead of 2-way?**
  **Answer:** Both sides must synchronize initial sequence numbers AND confirm two-way reachability; the 3rd \`ACK\` confirms to the server that the client actually received the server's \`SYN-ACK\` before allocating full session resources.
- **Q2: What happens during TCP Slow Start?**
  **Answer:** Despite its name, \`cwnd\` starts small (typically 1–10 MSS) and grows **exponentially** (doubling every RTT) until reaching \`ssthresh\` or detecting loss.

### Practice Problems

**Problem 1:** Compute effective TCP sending window \`min(cwnd, rwnd)\` when \`cwnd = 12\` MSS and \`rwnd = 8\` MSS (with \`MSS = 1460\` bytes).

<details>
<summary>Show Hint</summary>
Multiply \`min(12, 8) * 1460\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
cwnd, rwnd, mss = 12, 8, 1460
print("Effective window (bytes):", min(cwnd, rwnd) * mss)
\`\`\`

**Output:**
\`\`\`output
Effective window (bytes): 11680
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What are the three packets exchanged during a TCP 3-way handshake?',
            options: ['GET -> POST -> OK', 'SYN -> SYN-ACK -> ACK', 'FIN -> ACK -> RST', 'DNS -> HTTP -> TLS'],
            correctOptionIndex: 1,
            explanation: 'Client sends SYN, server replies SYN-ACK, client completes with ACK.'
          },
          {
            prompt: 'Which protocol is typically chosen for real-time voice/video calls where low latency beats retransmitting stale frames?',
            options: ['TCP', 'UDP', 'SMTP', 'FTP'],
            correctOptionIndex: 1,
            explanation: 'UDP avoids head-of-line blocking and retransmission stalls.'
          },
          {
            prompt: 'What is the difference between TCP Flow Control and Congestion Control?',
            options: ['Flow control protects the receiver buffer (rwnd); congestion control protects shared network routers (cwnd)', 'They are identical', 'Flow control uses UDP', 'Congestion control disables ACKs'],
            correctOptionIndex: 0,
            explanation: 'TCP caps in-flight bytes at min(cwnd, rwnd).'
          },
          {
            prompt: 'How does cwnd grow during TCP Slow Start before hitting ssthresh?',
            options: ['Decreases by 1', 'Doubles every RTT (exponential growth)', 'Stays fixed at 1', 'Triples every microsecond'],
            correctOptionIndex: 1,
            explanation: 'Each ACK increases cwnd by 1 MSS, effectively doubling cwnd every round-trip time.'
          },
          {
            prompt: 'How large is a standard UDP header?',
            options: ['8 bytes', '20 bytes', '64 bytes', '128 bytes'],
            correctOptionIndex: 0,
            explanation: 'UDP has just 4 two-byte fields: source port, dest port, length, checksum (8 bytes total).'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'DNS Resolution & HTTP/1.1, HTTP/2, HTTP/3',
        topic: 'DNS & Modern HTTP',
        summary: 'Trace recursive DNS lookups, caching TTLs, HTTP headers/methods, and why HTTP/2 multiplexing and HTTP/3 QUIC cut latency.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'What Happens When You Type a URL Into Your Browser?',
            channel: 'ByteByteGo',
            url: 'https://www.youtube.com/watch?v=AlkDbnbv7PQ',
            duration: '10 min'
          }
        ],
        notesMarkdown: `# DNS Resolution & HTTP/1.1, HTTP/2, HTTP/3

## 1. Hierarchical DNS & Evolution of HTTP

### Definition
**DNS (Domain Name System)** translates human domain names (\`api.skillnavix.com\`) into IP addresses via a cached hierarchical tree (**Root -> TLD -> Authoritative**), and **HTTP** is the application protocol carrying web pages and REST APIs.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Browser Cache ---> OS Cache ---> Recursive Resolver ---> Root (.) ---> TLD (.com) ---> Authoritative NS ---> IP!
\`\`\`

| HTTP Version | Transport | Key Improvement | Limitation Solved |
| --- | --- | --- | --- |
| **HTTP/1.1** | TCP | Persistent \`Keep-Alive\` connections | Still suffers HTTP Head-of-Line (HoL) blocking per TCP socket |
| **HTTP/2** | TCP + TLS | Binary framing, **stream multiplexing**, HPACK header compression | Eliminates HTTP HoL; still suffers **TCP-level** HoL on packet loss |
| **HTTP/3** | **QUIC (over UDP)** | Independent QUIC streams + built-in TLS 1.3 (1-RTT) + connection migration | Eliminates TCP HoL & survives Wi-Fi -> 5G handoffs! |

### Real-Life Example
DNS is the **internet's phonebook**, cached locally for \`TTL\` seconds so your browser doesn't call directory assistance before every single image on a webpage!

### Syntax
\`\`\`python
# DNS TTL cache lookup
entry = dns_cache.get(domain)
if entry and now < entry["expires_at"]: return entry["ip"]
\`\`\`

### Sample Program & Output
\`\`\`python
class DnsCache:
    def __init__(self):
        self.store = {}

    def put(self, domain, ip, now_s, ttl_s):
        self.store[domain] = (ip, now_s + ttl_s)

    def resolve(self, domain, now_s):
        if domain in self.store:
            ip, exp = self.store[domain]
            if now_s < exp:
                return f"HIT:{ip}"
        return "MISS:query_upstream"

dns = DnsCache()
dns.put("skillnavix.in", "203.0.113.10", now_s=100, ttl_s=60)
print("At t=120s:", dns.resolve("skillnavix.in", 120))
print("At t=170s:", dns.resolve("skillnavix.in", 170))
\`\`\`

**Output:**
\`\`\`output
At t=120s: HIT:203.0.113.10
At t=170s: MISS:query_upstream
\`\`\`

### Line-by-Line Explanation
- **Lines 5–13:** Stores resolved IP records with an expiration timestamp \`now_s + ttl_s\`.
- **Lines 16–18:** Serves instant cache hit at \`120s\` and automatically re-queries upstream once TTL expires at \`170s\`.

### Key Points to Remember
- Key DNS records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias to another domain), **MX** (mail server), **TXT** (SPF/DKIM/domain verification).
- **CORS** is a **browser** security mechanism enforced via server \`Access-Control-Allow-Origin\` headers—server-to-server \`curl\` requests are unaffected by CORS!

### Common Mistakes
- **Setting a 24-hour DNS TTL right before migrating servers:** Users stay routed to the old dead IP for up to 24 hours; lower TTL to \`60s\` a day before migrating!
- **Confusing HTTP/2 multiplexing with zero packet-loss stalls:** Because HTTP/2 still shares one TCP stream, a single lost TCP packet stalls *all* multiplexed HTTP/2 streams until retransmitted—which is why HTTP/3 moved to QUIC over UDP!

### Interview Questions & Answers
- **Q1: Walk through what happens when you type \`https://skillnavix.in\` in your browser.**
  **Answer:** DNS resolves domain -> IP -> TCP 3-way handshake -> TLS 1.3 handshake -> HTTP \`GET /\` sent -> server returns HTML -> browser parses DOM/CSSOM, fetches JS/CSS, and paints the screen.
- **Q2: Why did HTTP/3 move from TCP to QUIC over UDP?**
  **Answer:** QUIC eliminates TCP-level head-of-line blocking (a lost packet stalls only its own stream), fuses transport + TLS 1.3 setup into 1-RTT, and keeps connections alive across Wi-Fi-to-cellular IP changes via Connection IDs.

### Practice Problems

**Problem 1:** Map common DNS record types \`["A", "AAAA", "CNAME", "TXT"]\` to concise descriptions in Python.

<details>
<summary>Show Hint</summary>
Create a dict mapping each record name to its purpose and print formatted lines.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
records = {"A": "IPv4", "AAAA": "IPv6", "CNAME": "Alias", "TXT": "Verification/SPF"}
print(", ".join(f"{k}={v}" for k, v in records.items()))
\`\`\`

**Output:**
\`\`\`output
A=IPv4, AAAA=IPv6, CNAME=Alias, TXT=Verification/SPF
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which DNS record maps a domain name to an IPv4 address?',
            options: ['A', 'AAAA', 'MX', 'PTR'],
            correctOptionIndex: 0,
            explanation: 'A records map hostnames to IPv4; AAAA records map to IPv6.'
          },
          {
            prompt: 'Which transport protocol underlies HTTP/3?',
            options: ['Plain TCP', 'QUIC (built over UDP)', 'ICMP', 'ARP'],
            correctOptionIndex: 1,
            explanation: 'HTTP/3 runs on QUIC over UDP to eliminate TCP head-of-line blocking.'
          },
          {
            prompt: 'What is the main performance improvement introduced in HTTP/2 over HTTP/1.1?',
            options: ['Disables TLS', 'Binary stream multiplexing & header compression over one connection', 'Uses 100 TCP sockets per page', 'Removes status codes'],
            correctOptionIndex: 1,
            explanation: 'HTTP/2 multiplexes concurrent requests/responses on a single connection with HPACK compression.'
          },
          {
            prompt: 'Before migrating a production website to a new server IP, what should you do to its DNS TTL ahead of time?',
            options: ['Raise TTL to 30 days', 'Temporarily lower TTL (e.g., 60 seconds) so resolvers pick up the new IP quickly', 'Delete the A record', 'Turn off HTTPS'],
            correctOptionIndex: 1,
            explanation: 'Lowering TTL in advance minimizes stale-IP propagation delay during cutover.'
          },
          {
            prompt: 'Where is CORS (Cross-Origin Resource Sharing) enforced?',
            options: ['Inside the web browser', 'Inside Ethernet switches', 'Inside DNS root servers', 'Inside PostgreSQL'],
            correctOptionIndex: 0,
            explanation: 'Browsers enforce same-origin policy and check Access-Control-Allow-* headers from the API.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Reverse proxies, CDNs, Load Balancing (L4 vs L7), WebSockets, SSE, and gRPC microservices.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Reverse Proxies, Load Balancers (L4 vs L7) & CDNs',
        topic: 'Load Balancers & CDNs',
        summary: 'Architect scalable edge routing with Nginx reverse proxies, L4 vs L7 load balancers, health checks, and global CDNs.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'L4 vs L7 Load Balancing & Reverse Proxies',
            channel: 'Hussein Nasser',
            url: 'https://www.youtube.com/watch?v=aKMLgFVxZYk',
            duration: '14 min'
          }
        ],
        notesMarkdown: `# Reverse Proxies, Load Balancers (L4 vs L7) & CDNs

## 1. Edge Routing, L4 vs L7 Balancing & Health Checks

### Definition
A **Reverse Proxy / Load Balancer** sits in front of backend servers to terminate TLS, hide internal IPs, route URLs, and spread traffic across healthy instances—while a **CDN** caches static files at edge Points of Presence (PoPs) close to users worldwide.

### Detailed Theory: What, Why & How It Works

| Dimension | L4 Load Balancer | L7 Load Balancer (Nginx/Envoy/ALB) |
| --- | --- | --- |
| **Inspects** | IP + TCP/UDP Port only | Full HTTP path, headers, cookies, Host |
| **TLS Termination** | Pass-through (no decryption) | Terminates HTTPS & routes \`/api\` vs \`/static\` |
| **Speed / Features** | Ultra-fast raw packet forwarding | Smart content-based routing, WAF, rate limits |

### Real-Life Example
A **CDN** is like placing neighborhood **bookstores** in every city instead of making every student travel to one central warehouse in Mumbai for the exact same textbook!

### Syntax
\`\`\`python
# Least-connections load balancer picks healthy server with fewest active requests
target = min(healthy_servers, key=lambda s: s["active_conns"])
\`\`\`

### Sample Program & Output
\`\`\`python
servers = [
    {"name": "api-1", "healthy": True, "active": 12},
    {"name": "api-2", "healthy": False, "active": 0},
    {"name": "api-3", "healthy": True, "active": 5},
]

def pick_least_conn(pool):
    healthy = [s for s in pool if s["healthy"]]
    chosen = min(healthy, key=lambda s: s["active"])
    chosen["active"] += 1
    return chosen["name"]

print("Route req 1 ->", pick_least_conn(servers))
print("Route req 2 ->", pick_least_conn(servers))
print("Active counts:", [(s["name"], s["active"]) for s in servers])
\`\`\`

**Output:**
\`\`\`output
Route req 1 -> api-3
Route req 2 -> api-3
Active counts: [('api-1', 12), ('api-2', 0), ('api-3', 7)]
\`\`\`

### Line-by-Line Explanation
- **Lines 7–11:** Skips unhealthy \`api-2\` and routes new requests to \`api-3\` (fewest active connections) instead of overloading \`api-1\`.

### Key Points to Remember
- **Forward Proxy** represents *clients* (hides client IP from the internet); **Reverse Proxy** represents *servers* (hides backend IPs from clients).
- Pass \`X-Forwarded-For\` and \`X-Forwarded-Proto\` from reverse proxies so Express knows the real client IP and HTTPS scheme (\`app.set('trust proxy', 1)\`)!

### Common Mistakes
- **Forgetting \`app.set('trust proxy', 1)\` behind Nginx/Cloudflare:** Rate limiters see every single user as \`127.0.0.1\` and block everyone together!
- **Caching authenticated \`/api/profile\` responses at the CDN:** Leaks one user's profile to another user!

### Interview Questions & Answers
- **Q1: When would you pick an L7 Load Balancer over L4?**
  **Answer:** Whenever you need HTTP path routing (\`/api\` -> Node, \`/ml\` -> Python), TLS termination, sticky cookies, WAF inspection, or per-route rate limiting.
- **Q2: Why is Least-Connections better than plain Round-Robin when request durations vary widely?**
  **Answer:** If some requests take 5ms and others take 3s (AI generation), Round-Robin keeps piling slow jobs onto busy servers while Least-Connections naturally steers traffic to less-loaded nodes.

### Practice Problems

**Problem 1:** Compute CDN cache hit ratio \`hits / (hits + misses) * 100\` for \`hits = 850, misses = 150\`.

<details>
<summary>Show Hint</summary>
\`850 / 1000 * 100 = 85.0%\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
hits, misses = 850, 150
print(f"CDN Hit Ratio: {hits / (hits + misses) * 100:.1f}%")
\`\`\`

**Output:**
\`\`\`output
CDN Hit Ratio: 85.0%
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which load balancer layer can route /api/* to Node servers and /images/* to Object Storage?',
            options: ['Layer 1', 'Layer 4 (TCP/IP only)', 'Layer 7 (HTTP Application)', 'Layer 2'],
            correctOptionIndex: 2,
            explanation: 'L7 load balancers parse HTTP URLs, hosts, headers, and cookies.'
          },
          {
            prompt: 'What is the primary role of a CDN (Content Delivery Network)?',
            options: ['Run SQL migrations', 'Serve cached static assets from edge PoPs geographically close to users to cut latency', 'Replace passwords', 'Assign MAC addresses'],
            correctOptionIndex: 1,
            explanation: 'Edge caching shortens physical round-trip latency and offloads origin servers.'
          },
          {
            prompt: 'Why must an Express app behind Nginx/Cloudflare set app.set("trust proxy", 1)?',
            options: ['So req.ip and HTTPS detection honor X-Forwarded-For/Proto instead of treating every user as localhost', 'To disable CORS', 'To speed up JSON', 'To open port 22'],
            correctOptionIndex: 0,
            explanation: 'Without trust proxy, IP rate limiters lump all users under the proxy IP.'
          },
          {
            prompt: 'How does a Reverse Proxy differ from a Forward Proxy?',
            options: ['Reverse proxy sits in front of backend servers; forward proxy sits in front of clients', 'They are identical', 'Forward proxy only uses UDP', 'Reverse proxy runs inside the browser'],
            correctOptionIndex: 0,
            explanation: 'Reverse proxies protect and load-balance origin servers.'
          },
          {
            prompt: 'Which balancing algorithm avoids piling requests onto a server currently stuck on slow AI/report queries?',
            options: ['Least Connections', 'Always pick server 0', 'Random ignoring health', 'Static IP'],
            correctOptionIndex: 0,
            explanation: 'Least-Connections steers new traffic toward servers with the fewest in-flight requests.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Real-Time Networking: WebSockets, SSE & gRPC',
        topic: 'WebSockets, SSE & gRPC',
        summary: 'Choose between REST, Server-Sent Events (SSE), full-duplex WebSockets, and Protobuf gRPC for real-time and microservice traffic.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Polling vs WebSockets vs SSE vs gRPC',
            channel: 'ByteByteGo',
            url: 'https://www.youtube.com/watch?v=2gbL3e5aQ6w',
            duration: '10 min'
          }
        ],
        notesMarkdown: `# Real-Time Networking: WebSockets, SSE & gRPC

## 1. Comparing REST, SSE, WebSockets & gRPC

### Definition
Modern applications go beyond simple request/response REST using **SSE** (server-to-client streaming over HTTP), **WebSockets** (persistent full-duplex bidirectional channel), and **gRPC** (high-speed binary Protobuf RPC over HTTP/2 for internal microservices).

### Detailed Theory: What, Why & How It Works

| Technology | Direction | Payload | Best Use Case |
| --- | --- | --- | --- |
| **REST (HTTP/JSON)** | Client -> Server request/response | JSON | Public CRUD APIs, web/mobile apps |
| **SSE (Server-Sent Events)** | Server -> Client (1-way stream) | UTF-8 text | Live AI token streaming, notifications, stock tickers |
| **WebSockets (\`wss://\`)** | Full-duplex bidirectional | Text/Binary | Collaborative editing, live chat, multiplayer games |
| **gRPC** | Unary + Bi-directional streaming | Binary **Protobuf** over HTTP/2 | Low-latency internal microservice-to-microservice RPC |

### Real-Life Example
- **Polling:** Calling the pizza shop every 30 seconds asking "Is it ready yet?"
- **SSE:** Subscribing to live delivery status texts pushed by the shop (1-way).
- **WebSocket:** Staying on a live two-way phone call where either side can speak instantly!

### Syntax
\`\`\`python
# Format an SSE event frame per W3C spec (double newline terminates frame)
frame = f"event: {event_name}\\ndata: {json_payload}\\n\\n"
\`\`\`

### Sample Program & Output
\`\`\`python
import json

def format_sse(event, data):
    return f"event: {event}\\ndata: {json.dumps(data)}\\n\\n"

stream = format_sse("token", {"chunk": "Hello"}) + format_sse("done", {"tokens": 1})
frames = [f for f in stream.strip().split("\\n\\n") if f]
print("SSE frame count:", len(frames))
print("First frame:", frames[0].replace("\\n", " | "))
\`\`\`

**Output:**
\`\`\`output
SSE frame count: 2
First frame: event: token | data: {"chunk": "Hello"}
\`\`\`

### Line-by-Line Explanation
- **Lines 3–4:** Formats standard W3C Server-Sent Events frames separated by blank lines (\`\\n\\n\`), the exact protocol used by ChatGPT/Gemini streaming responses!
- **Lines 6–9:** Parses the framed SSE stream cleanly and prints the structured event count and first frame.

### Key Points to Remember
- **SSE** works over ordinary HTTP/HTTPS with built-in browser auto-reconnect (\`EventSource\`)—prefer SSE over WebSockets whenever only the server needs to push live updates!
- Always send **ping/pong heartbeats** on long-lived WebSockets so proxies and NAT tables don't silently drop idle connections.

### Common Mistakes
- **Building a full WebSocket cluster just to stream AI chat tokens:** SSE over standard HTTP is far simpler, works through corporate proxies, and reconnects automatically.
- **Forgetting authentication during WebSocket upgrade:** Validate the session/token on the initial HTTP \`Upgrade\` handshake!

### Interview Questions & Answers
- **Q1: When should you choose SSE instead of WebSockets?**
  **Answer:** When real-time updates flow strictly server -> client (AI token streaming, live alerts, dashboards). SSE uses plain HTTP, supports automatic browser reconnection, and avoids WebSocket proxy complexity.
- **Q2: Why is gRPC significantly faster than REST+JSON between internal microservices?**
  **Answer:** gRPC serializes strongly typed schemas into compact binary **Protocol Buffers** (much smaller & faster to parse than text JSON) over multiplexed **HTTP/2** connections.

### Practice Problems

**Problem 1:** Compare byte size of a JSON string \`{"userId":42,"score":95}\` vs a compact 8-byte binary representation (two 32-bit ints) in Python.

<details>
<summary>Show Hint</summary>
Compare \`len(json.dumps({"userId": 42, "score": 95}).encode())\` with \`struct.calcsize("!II")\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import json, struct
json_bytes = len(json.dumps({"userId": 42, "score": 95}).encode("utf-8"))
bin_bytes = struct.calcsize("!II")
print(f"JSON: {json_bytes} bytes vs Binary: {bin_bytes} bytes")
\`\`\`

**Output:**
\`\`\`output
JSON: 27 bytes vs Binary: 8 bytes
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which real-time protocol is simplest and ideal for 1-way server-to-client streaming like live AI text tokens?',
            options: ['Server-Sent Events (SSE)', 'FTP', 'ARP', 'SMTP'],
            correctOptionIndex: 0,
            explanation: 'SSE streams over standard HTTP with automatic browser reconnection.'
          },
          {
            prompt: 'Which protocol provides persistent full-duplex bidirectional communication over a single upgraded TCP connection?',
            options: ['WebSockets (wss://)', 'UDP broadcast', 'DNS', 'Static HTML'],
            correctOptionIndex: 0,
            explanation: 'WebSockets upgrade an HTTP handshake into a bidirectional full-duplex socket.'
          },
          {
            prompt: 'What serialization format and transport power gRPC?',
            options: ['XML over HTTP/1.0', 'Binary Protocol Buffers (Protobuf) over HTTP/2', 'CSV over UDP', 'HTML over SSH'],
            correctOptionIndex: 1,
            explanation: 'Protobuf binary encoding + HTTP/2 multiplexing make gRPC ideal for internal microservices.'
          },
          {
            prompt: 'Why should long-lived WebSocket connections send periodic ping/pong heartbeats?',
            options: ['To detect dead peers and prevent intermediate NATs/proxies from closing idle TCP sessions', 'To compress CSS', 'To avoid DNS', 'To encrypt HTML'],
            correctOptionIndex: 0,
            explanation: 'Keep-alive heartbeats keep proxies open and detect silently dropped mobile connections.'
          },
          {
            prompt: 'Why is Short Polling (calling GET /updates every 1 second) inefficient at scale?',
            options: ['Generates massive redundant HTTP overhead when no new data exists', 'Cannot return JSON', 'Only works in Java', 'Breaks HTTPS'],
            correctOptionIndex: 0,
            explanation: 'Most polling responses are empty while consuming server connections and battery.'
          }
        ]
      }
    ]
  }
];
