/**
 * Complete hand-written Full Stack Web Development Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with verified Node.js JavaScript programs + exact outputs, diagrams/tables,
 * hints & hidden solutions, and gate test questions.
 */

export const FULL_STACK_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Semantic HTML5, responsive CSS Flexbox/Grid, and modern ES6+ JavaScript fundamentals.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Semantic HTML5, CSS Box Model & Responsive Layout',
        topic: 'HTML & CSS Layouts',
        summary: 'Structure accessible web pages with semantic HTML5 and build responsive mobile-first layouts with Flexbox and CSS Grid.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'HTML & CSS Full Course for Beginners',
            channel: 'SuperSimpleDev',
            url: 'https://www.youtube.com/watch?v=G3e-cpL7ofc',
            duration: '35 min segment'
          }
        ],
        notesMarkdown: `# Semantic HTML5, CSS Box Model & Responsive Layout

## 1. Box Model, Flexbox vs Grid & Accessibility

### Definition
**Semantic HTML5** uses meaningful tags (\`<header>\`, \`<nav>\`, \`<main>\`, \`<article>\`) to describe document structure, while **CSS Box Model**, **Flexbox**, and **CSS Grid** control spacing and responsive page layout across mobile and desktop screens.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
+------------------ Margin (outside space) ------------------+
|  +---------------- Border -------------------------------+ |
|  |  +------------- Padding (inside space) ------------+  | |
|  |  |                 Content Area                    |  | |
|  |  +-------------------------------------------------+  | |
|  +-------------------------------------------------------+ |
+------------------------------------------------------------+
\`\`\`

| Layout System | Dimensions | Best Used For |
| --- | --- | --- |
| **Flexbox** | 1-D (row **or** column) | Navbars, button groups, card footers, centering |
| **CSS Grid** | 2-D (rows **and** columns) | Full page shells, dashboards, responsive card grids |

- **\`box-sizing: border-box\`:** Makes \`width\` include padding and border so a \`100%\` element with \`16px\` padding never overflows its container!

### Real-Life Example
Think of HTML as the **building's concrete structure** (rooms, doors, stairs), CSS as the **interior layout and paint**, and JavaScript as the **electricity and interactive switches**.

### Syntax
\`\`\`css
* { box-sizing: border-box; }
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}
\`\`\`

### Sample Program & Output
\`\`\`javascript
// Compute total rendered element width under content-box vs border-box
function renderedWidth({ width, padding, border, boxSizing }) {
  return boxSizing === 'border-box' ? width : width + 2 * (padding + border);
}

console.log('content-box:', renderedWidth({ width: 300, padding: 16, border: 2, boxSizing: 'content-box' }));
console.log('border-box:', renderedWidth({ width: 300, padding: 16, border: 2, boxSizing: 'border-box' }));
\`\`\`

**Output:**
\`\`\`output
content-box: 336
border-box: 300
\`\`\`

### Line-by-Line Explanation
- **Lines 2–4:** Models CSS box sizing: \`content-box\` adds \`2 * (padding + border)\` onto \`width\`, whereas \`border-box\` keeps the total box strictly equal to \`width\`.
- **Lines 6–7:** Demonstrates why \`300px\` with \`16px\` padding and \`2px\` border unexpectedly expands to \`336px\` without \`border-box\`.

### Key Points to Remember
- Always include \`<meta name="viewport" content="width=device-width, initial-scale=1.0">\` for mobile layouts.
- Prefer \`<button>\` for actions and \`<a href>\` for navigation—never clickable \`<div>\` tags without keyboard support.
- Write **mobile-first** CSS and scale up with \`@media (min-width: ...)\` or fluid Grid \`minmax()\`.

### Common Mistakes
- **Forgetting \`min-width: 0\` on Grid/Flex children:** Causes long code blocks or tables to blow out container widths on mobile.
- **Fixed \`px\` widths like \`width: 800px\`:** Forces horizontal scrolling on 390px phone screens; use \`max-width: 800px; width: 100%;\`.

### Interview Questions & Answers
- **Q1: What is the difference between \`content-box\` and \`border-box\`?**
  **Answer:** \`content-box\` applies \`width\` only to the inner content (padding and border expand total size); \`border-box\` includes content, padding, and border inside the declared \`width\`.
- **Q2: Why do semantic tags matter if \`<div>\` looks identical?**
  **Answer:** Semantic tags give screen readers landmark navigation, improve SEO indexing, and make markup self-documenting.

### Practice Problems

**Problem 1:** Write a JS helper \`columnsForViewport(width)\` returning \`1\` for \`< 640\`, \`2\` for \`640..1023\`, and \`3\` for \`>= 1024\`, and test it on \`390\`, \`768\`, and \`1280\`.

<details>
<summary>Show Hint</summary>
Use a clean \`if (width < 640) return 1; if (width < 1024) return 2; return 3;\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
function columnsForViewport(width) {
  if (width < 640) return 1;
  if (width < 1024) return 2;
  return 3;
}
console.log([390, 768, 1280].map(columnsForViewport).join(', '));
\`\`\`

**Output:**
\`\`\`output
1, 2, 3
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which CSS property makes declared width include padding and border?',
            options: ['box-sizing: content-box', 'box-sizing: border-box', 'display: inline-block', 'overflow: hidden'],
            correctOptionIndex: 1,
            explanation: 'box-sizing: border-box includes content, padding, and border within width.'
          },
          {
            prompt: 'Which layout system is specifically designed for 2-dimensional (rows AND columns) layouts?',
            options: ['Float', 'Flexbox', 'CSS Grid', 'Inline'],
            correctOptionIndex: 2,
            explanation: 'CSS Grid natively positions items across both rows and columns.'
          },
          {
            prompt: 'Which HTML element should be used for an in-page interactive action that does not navigate to a URL?',
            options: ['<div>', '<span>', '<button type="button">', '<p>'],
            correctOptionIndex: 2,
            explanation: 'Native <button> elements provide built-in keyboard focus, Enter/Space activation, and accessibility.'
          },
          {
            prompt: 'What is the total rendered width of a 200px content-box element with 10px padding and 2px border on all sides?',
            options: ['200px', '212px', '224px', '220px'],
            correctOptionIndex: 2,
            explanation: '200 + 2*10 + 2*2 = 224px.'
          },
          {
            prompt: 'Which CSS pattern prevents horizontal overflow on mobile for a card with an 800px desktop width?',
            options: ['width: 800px', 'max-width: 800px; width: 100%', 'min-width: 800px', 'position: fixed'],
            correctOptionIndex: 1,
            explanation: 'max-width caps desktop size while width: 100% shrinks cleanly on narrow mobile screens.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Modern JavaScript (ES6+), Closures & Async/Await',
        topic: 'JavaScript ES6+ & Async',
        summary: 'Master let/const, closures, destructuring, Promises, async/await, and the JavaScript Event Loop.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'JavaScript Event Loop Visualized',
            channel: 'Lydia Hallie',
            url: 'https://www.youtube.com/watch?v=eiC58R16hb8',
            duration: '12 min'
          }
        ],
        notesMarkdown: `# Modern JavaScript (ES6+), Closures & Async/Await

## 1. Closures, Immutability & The Event Loop

### Definition
A **closure** is a function bundled with references to its surrounding lexical variables, and **\`async/await\`** is syntactic sugar over **Promises** that lets asynchronous JavaScript read like synchronous code without blocking the single-threaded Event Loop.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Call Stack (sync) ---> empty ---> Microtask Queue (Promise.then / await) ---> Macrotask Queue (setTimeout)
\`\`\`

| Declaration | Scope | Reassignable? | Hoisted TDZ? |
| --- | --- | --- | --- |
| \`const\` | Block | No (binding) | Yes |
| \`let\` | Block | Yes | Yes |
| \`var\` | Function | Yes | Initialized to \`undefined\` |

- **Microtasks beat Macrotasks:** Resolved \`Promise\` callbacks (\`.then\`, \`await\` continuations) always drain **before** \`setTimeout(..., 0)\` callbacks!

### Real-Life Example
A Promise is like a **restaurant pager buzzer**: you order food (start an API fetch), get a buzzer immediately (Pending Promise), and keep talking at your table until it buzzes (Fulfilled) or the kitchen says they're out (Rejected).

### Syntax
\`\`\`javascript
const fetchUser = async (id) => {
  const res = await fetch(\`/api/users/\${id}\`);
  return res.json();
};
\`\`\`

### Sample Program & Output
\`\`\`javascript
function createCounter(start = 0) {
  let count = start;
  return () => ++count;
}

const nextId = createCounter(10);
console.log('Closure IDs:', nextId(), nextId());

async function runOrder() {
  const log = [];
  log.push('1:sync');
  setTimeout(() => {
    log.push('4:macrotask');
    console.log('Order:', log.join(' -> '));
  }, 0);
  await Promise.resolve();
  log.push('3:microtask');
}
runOrder();
console.log('2:after-call');
\`\`\`

**Output:**
\`\`\`output
Closure IDs: 11 12
2:after-call
Order: 1:sync -> 3:microtask -> 4:macrotask
\`\`\`

### Line-by-Line Explanation
- **Lines 1–7:** \`createCounter\` returns a closure capturing \`count\`, producing \`11\` and \`12\` across calls without exposing \`count\` globally.
- **Lines 9–20:** Proves exact JS Event Loop order: synchronous code runs first, then \`await Promise.resolve()\` (microtask), and finally \`setTimeout(..., 0)\` (macrotask).

### Key Points to Remember
- Always use \`===\` (strict equality) instead of \`==\` to avoid coercive surprises like \`"0" == false\`.
- Prefer \`const\` by default, \`let\` only when reassigning, and avoid \`var\`.
- Use \`Promise.all([...])\` to run independent async calls in parallel instead of sequential \`await\`s.

### Common Mistakes
- **Awaiting independent requests sequentially in a loop:** Wastes latency; run them concurrently with \`Promise.all\`.
- **Mutating arrays/objects directly in React state:** Spread into a new copy (\`[...items, newItem]\`) so change detection triggers.

### Interview Questions & Answers
- **Q1: Why does \`Promise.resolve().then(...)\` run before \`setTimeout(..., 0)\`?**
  **Answer:** Promise callbacks enter the **Microtask Queue**, which the Event Loop empties completely after each call stack turn before dequeuing the next Macrotask (\`setTimeout\`).
- **Q2: Does \`const obj = { a: 1 }\` make \`obj\` deeply immutable?**
  **Answer:** No; \`const\` prevents reassigning \`obj\`, while \`obj.a = 2\` is still allowed unless frozen with \`Object.freeze()\`.

### Practice Problems

**Problem 1:** Destructure \`{ name: 'SkillnaviX', scores: [70, 85, 95] }\` and compute the average score using \`reduce\`.

<details>
<summary>Show Hint</summary>
Destructure \`const { name, scores } = data;\` and sum with \`scores.reduce((a, b) => a + b, 0) / scores.length\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
const data = { name: 'SkillnaviX', scores: [70, 85, 95] };
const { name, scores } = data;
const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
console.log(\`\${name} avg: \${avg.toFixed(1)}\`);
\`\`\`

**Output:**
\`\`\`output
SkillnaviX avg: 83.3
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which queue drains FIRST once the JavaScript call stack becomes empty?',
            options: ['Macrotask queue (setTimeout)', 'Microtask queue (Promise callbacks)', 'DOM paint queue', 'Network thread queue'],
            correctOptionIndex: 1,
            explanation: 'Microtasks (Promise.then / await continuations) always execute before macrotasks.'
          },
          {
            prompt: 'What is a JavaScript closure?',
            options: ['A syntax error', 'A function bundled with references to its lexical outer scope variables', 'A frozen JSON object', 'A CSS rule'],
            correctOptionIndex: 1,
            explanation: 'Closures let inner functions retain access to outer variables even after the outer function returns.'
          },
          {
            prompt: 'Which operator compares both value AND type without implicit coercion?',
            options: ['==', '===', '!=', '='],
            correctOptionIndex: 1,
            explanation: 'Strict equality (===) checks type and value without coercion.'
          },
          {
            prompt: 'How do you run three independent async fetches concurrently in JavaScript?',
            options: ['Three sequential awaits', 'Promise.all([p1, p2, p3])', 'setTimeout()', 'JSON.stringify()'],
            correctOptionIndex: 1,
            explanation: 'Promise.all executes all promises concurrently and resolves with an array of their results.'
          },
          {
            prompt: 'What scope do let and const have in ES6+?',
            options: ['Global scope only', 'Block scope ({ ... })', 'Function scope only', 'Module-only'],
            correctOptionIndex: 1,
            explanation: 'Both let and const are block-scoped inside nearest { }.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'React components, hooks, state management, and Node.js / Express REST API architecture.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'React Components, Props, State & Hooks',
        topic: 'React & Frontend State',
        summary: 'Build declarative UIs with functional components, useState, useEffect cleanup, and unidirectional data flow.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'React Hooks Explained Clearly',
            channel: 'Web Dev Simplified',
            url: 'https://www.youtube.com/watch?v=O6P86uwfdR0',
            duration: '16 min'
          }
        ],
        notesMarkdown: `# React Components, Props, State & Hooks

## 1. Unidirectional Data Flow, Hooks & Reconciliation

### Definition
**React** is a component-based UI library where the screen is a pure function of **props** (read-only inputs from parent) and **state** (mutable component memory managed via hooks like \`useState\` and \`useEffect\`).

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
User Click ---> setState(next) ---> React Re-renders Component ---> Virtual DOM Diff ---> Minimal Real DOM Patch
\`\`\`

| Hook | Purpose | Common Pitfall |
| --- | --- | --- |
| \`useState\` | Local reactive state | Mutating arrays/objects in place instead of creating a new copy |
| \`useEffect\` | Sync with external APIs/timers/events | Missing dependency array or forgetting cleanup function |
| \`useMemo\` | Cache expensive derived values | Overusing on trivial calculations |
| \`useRef\` | Persist mutable DOM/timer handle without re-render | Expecting \`.current\` mutations to trigger re-renders |

### Real-Life Example
Think of a React component like an **Excel formula cell**: you never manually erase and rewrite the displayed total—you change the underlying input numbers (state), and React recalculates the display automatically.

### Syntax
\`\`\`javascript
function Counter({ initial = 0 }) {
  const [count, setCount] = useState(initial);
  return <button onClick={() => setCount((c) => c + 1)}>{count}</button>;
}
\`\`\`

### Sample Program & Output
\`\`\`javascript
// Immutable reducer illustrating React state transitions
function todoReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [...state, { id: action.id, title: action.title, done: false }];
    case 'TOGGLE':
      return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    default:
      return state;
  }
}

let state = [];
state = todoReducer(state, { type: 'ADD', id: 1, title: 'Learn React Hooks' });
state = todoReducer(state, { type: 'TOGGLE', id: 1 });
console.log('Done count:', state.filter((t) => t.done).length, '| Title:', state[0].title);
\`\`\`

**Output:**
\`\`\`output
Done count: 1 | Title: Learn React Hooks
\`\`\`

### Line-by-Line Explanation
- **Lines 2–10:** Pure reducer returns brand-new arrays/objects (\`[...state, ...]\`, \`{ ...t, done: !t.done }\`) without mutating previous state.
- **Lines 12–15:** Dispatches \`ADD\` and \`TOGGLE\` actions and verifies derived UI state cleanly.

### Key Points to Remember
- Always give list items a **stable unique \`key\`** (like database \`id\`), never the array index when lists reorder or delete.
- Use functional updates \`setCount(prev => prev + 1)\` when the new state depends on the previous state.
- Return a cleanup function from \`useEffect\` to cancel timers, listeners, or stale fetches.

### Common Mistakes
- **Calling hooks inside \`if\` statements or loops:** Breaks React's hook call-order tracking; always call hooks at the top level.
- **Omitting the \`useEffect\` dependency array:** Causes the effect (and API fetch!) to re-run on *every* render in an infinite loop.

### Interview Questions & Answers
- **Q1: Why should you avoid using array index as React \`key\` on dynamic lists?**
  **Answer:** When items are inserted, deleted, or sorted, indices shift and React binds old DOM/input state to the wrong item.
- **Q2: What is lifting state up?**
  **Answer:** Moving shared state to the closest common parent component and passing values down via props and updater callbacks.

### Practice Problems

**Problem 1:** Filter an array of courses \`[{id:1,name:'Java'},{id:2,name:'DSA'}]\` by case-insensitive search query \`'ds'\`.

<details>
<summary>Show Hint</summary>
Normalize both strings with \`.toLowerCase()\` and check \`.includes(q)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
const courses = [{ id: 1, name: 'Java' }, { id: 2, name: 'DSA' }];
const q = 'ds'.toLowerCase();
const matches = courses.filter((c) => c.name.toLowerCase().includes(q));
console.log(matches.map((m) => m.name).join(', '));
\`\`\`

**Output:**
\`\`\`output
DSA
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why must React hooks always be called at the top level of a component?',
            options: ['For CSS styling', 'React tracks hooks by their exact call order across renders', 'To speed up JSON parsing', 'Hooks cannot read props otherwise'],
            correctOptionIndex: 1,
            explanation: 'Conditional hook calls shift hook indices between renders and corrupt state.'
          },
          {
            prompt: 'What happens if you pass NO dependency array at all to useEffect(fn)?',
            options: ['Runs only once on mount', 'Runs after EVERY render', 'Never runs', 'Runs only on unmount'],
            correctOptionIndex: 1,
            explanation: 'Without a dependency array, useEffect executes after every render; pass [] to run once.'
          },
          {
            prompt: 'Which value makes the best React key when rendering database rows?',
            options: ['Math.random()', 'Array index', 'Stable unique record ID', 'Current timestamp'],
            correctOptionIndex: 2,
            explanation: 'Stable unique IDs preserve component identity across inserts, deletes, and sorts.'
          },
          {
            prompt: 'How should you append an item to an array stored in useState?',
            options: ['items.push(x); setItems(items)', 'setItems(prev => [...prev, x])', 'items[0] = x', 'delete items[0]'],
            correctOptionIndex: 1,
            explanation: 'React detects changes by reference; create a new array copy using spread syntax.'
          },
          {
            prompt: 'Which hook stores a mutable reference without triggering a re-render when updated?',
            options: ['useState', 'useRef', 'useEffect', 'useContext'],
            correctOptionIndex: 1,
            explanation: 'Updating ref.current persists across renders without scheduling a re-render.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Node.js, Express REST APIs & Middleware',
        topic: 'Node.js & REST APIs',
        summary: 'Design clean RESTful HTTP routes, status codes, validation middleware, and centralized error handling in Express.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Node.js and Express REST API Crash Course',
            channel: 'Traversy Media',
            url: 'https://www.youtube.com/watch?v=L72fhGm1tfE',
            duration: '30 min segment'
          }
        ],
        notesMarkdown: `# Node.js, Express REST APIs & Middleware

## 1. HTTP Methods, Status Codes & Express Middleware Chain

### Definition
A **REST API** exposes application resources over HTTP using standard verbs (\`GET\`, \`POST\`, \`PATCH\`, \`DELETE\`) and status codes, while **Express middleware** is a pipeline of functions \`(req, res, next)\` that inspect, authenticate, validate, and respond to each request.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
HTTP Request ---> Helmet / CORS ---> JSON Parser ---> Auth Middleware ---> Route Handler ---> Error Handler ---> Response
\`\`\`

| HTTP Status | Meaning | Typical Backend Scenario |
| --- | --- | --- |
| \`200 OK\` | Success | Fetching or updating a resource |
| \`201 Created\` | Resource created | Successful \`POST\` signup or record insert |
| \`400 Bad Request\` | Invalid client input | Schema validation failed (Zod/Joi) |
| \`401 Unauthorized\` | Missing/invalid auth | Expired or missing JWT Bearer token |
| \`403 Forbidden\` | Authenticated, not allowed | Student accessing Mentor/TPO route |
| \`404 Not Found\` | Resource missing | Non-existent chapter or ID |
| \`429 Too Many Requests\` | Rate limited | Exceeded OTP or API burst limit |

### Real-Life Example
Express middleware works like **airport security checkpoints**: ticket check (Auth) -> bag scan (Input Validation) -> boarding gate (Route Handler). If any checkpoint rejects you, you stop early without reaching the plane.

### Syntax
\`\`\`javascript
app.post('/api/items', requireAuth, (req, res, next) => {
  try {
    res.status(201).json({ created: true });
  } catch (err) {
    next(err);
  }
});
\`\`\`

### Sample Program & Output
\`\`\`javascript
// Mini middleware pipeline demonstrating req -> auth -> validation -> handler
function runPipeline(req, middlewares) {
  let idx = 0;
  const res = { status: 200, body: null };
  function next() {
    const fn = middlewares[idx++];
    if (fn) fn(req, res, next);
  }
  next();
  return res;
}

const requireAuth = (req, res, next) => {
  if (!req.user) { res.status = 401; res.body = { error: 'UNAUTHORIZED' }; return; }
  next();
};
const handler = (req, res) => { res.status = 200; res.body = { ok: true, user: req.user }; };

console.log('Guest:', JSON.stringify(runPipeline({}, [requireAuth, handler])));
console.log('Signed in:', JSON.stringify(runPipeline({ user: 'Aarav' }, [requireAuth, handler])));
\`\`\`

**Output:**
\`\`\`output
Guest: {"status":401,"body":{"error":"UNAUTHORIZED"}}
Signed in: {"status":200,"body":{"ok":true,"user":"Aarav"}}
\`\`\`

### Line-by-Line Explanation
- **Lines 2–10:** Implements Express's core \`next()\` chain pattern in 9 lines.
- **Lines 12–16:** \`requireAuth\` short-circuits with HTTP \`401\` if \`req.user\` is absent; otherwise invokes \`next()\` to reach \`handler\`.

### Key Points to Remember
- Never trust client inputs—validate body, query, and URL params on the server with a schema library like **Zod**.
- Keep secrets (\`DATABASE_URL\`, \`JWT_SECRET\`, API keys) strictly in backend \`.env\` files, never in frontend bundles.
- Always forward async errors to \`next(err)\` so centralized error middleware returns clean JSON instead of hanging the connection.

### Common Mistakes
- **Sending two responses (\`res.json()\` twice):** Throws \`ERR_HTTP_HEADERS_SENT\`; always \`return res.status(...).json(...)\`.
- **Returning \`200 OK\` for errors:** Clients rely on proper \`4xx\`/\`5xx\` status codes for error handling and retries.

### Interview Questions & Answers
- **Q1: What is the difference between \`401 Unauthorized\` and \`403 Forbidden\`?**
  **Answer:** \`401\` means the client is not authenticated (missing/invalid credentials); \`403\` means the client *is* authenticated, but lacks permission/role for that resource.
- **Q2: What makes an HTTP method idempotent?**
  **Answer:** Calling it once or multiple times yields the same server state (\`GET\`, \`PUT\`, \`DELETE\` are idempotent; \`POST\` is typically non-idempotent).

### Practice Problems

**Problem 1:** Write a validator function returning \`{ ok: false, status: 400 }\` if \`email\` lacks \`'@'\` or \`password.length < 8\`, else \`{ ok: true, status: 201 }\`.

<details>
<summary>Show Hint</summary>
Check \`!email.includes('@') || password.length < 8\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
function validateSignup({ email = '', password = '' }) {
  if (!email.includes('@') || password.length < 8) {
    return { ok: false, status: 400 };
  }
  return { ok: true, status: 201 };
}
console.log(JSON.stringify(validateSignup({ email: 'bad', password: '123' })));
console.log(JSON.stringify(validateSignup({ email: 'a@b.com', password: 'Strong@1' })));
\`\`\`

**Output:**
\`\`\`output
{"ok":false,"status":400}
{"ok":true,"status":201}
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which HTTP status code means the user is authenticated but lacks permission for the requested role/resource?',
            options: ['400', '401', '403', '404'],
            correctOptionIndex: 2,
            explanation: '403 Forbidden denotes insufficient authorization/permissions.'
          },
          {
            prompt: 'What happens in Express if a middleware neither sends a response nor calls next()?',
            options: ['Returns 200 automatically', 'The client request hangs until timeout', 'Server restarts', 'Returns 404 immediately'],
            correctOptionIndex: 1,
            explanation: 'Every middleware must either terminate the response or pass control via next().'
          },
          {
            prompt: 'Which HTTP status code is most appropriate when a POST request successfully creates a new resource?',
            options: ['201 Created', '204 No Content', '301 Moved', '409 Conflict'],
            correctOptionIndex: 0,
            explanation: '201 Created signals that a new resource was successfully created.'
          },
          {
            prompt: 'How does Express distinguish an error-handling middleware from regular middleware?',
            options: ['Name starts with err', 'Function declares 4 parameters: (err, req, res, next)', 'Uses app.error()', 'Must be async'],
            correctOptionIndex: 1,
            explanation: 'Express inspects function.length === 4 to route errors passed to next(err).'
          },
          {
            prompt: 'Where should secret API keys and JWT signing secrets live in a Full Stack app?',
            options: ['In React client .env with VITE_ prefix', 'Strictly on the backend server environment variables', 'Hardcoded in index.html', 'In browser localStorage'],
            correctOptionIndex: 1,
            explanation: 'Frontend bundles are public; secrets must stay strictly on the server.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Authentication (JWT, bcrypt, RBAC), SQL injection prevention, caching, and production deployment.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Authentication, JWT, RBAC & Web Security',
        topic: 'Full Stack Auth & Security',
        summary: 'Protect users with bcrypt password hashing, signed JWTs, RBAC, parameterized SQL, CORS, and rate limiting.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'JWT Authentication & Web Security Explained',
            channel: 'Web Dev Simplified',
            url: 'https://www.youtube.com/watch?v=mbsmsi7l3r4',
            duration: '20 min'
          }
        ],
        notesMarkdown: `# Authentication, JWT, RBAC & Web Security

## 1. Password Hashing, Signed Tokens & Parameterized Queries

### Definition
**Authentication** verifies *who* a user is (bcrypt + OTP/JWT), **Authorization (RBAC)** verifies *what* they may access, and **parameterized SQL** prevents attackers from injecting malicious commands into database queries.

### Detailed Theory: What, Why & How It Works

| Threat | Root Cause | Defense |
| --- | --- | --- |
| **SQL Injection** | String-concatenating user input into SQL | Parameterized queries (\`$1, $2\`) |
| **XSS (Cross-Site Scripting)** | Injecting raw HTML/JS into the DOM | Escape output (React default) + CSP headers |
| **Credential Stuffing** | Unlimited login attempts | Rate limiting + temporary lockout + bcrypt |
| **Token Forgery** | Unsigned/weak session claims | HMAC/RSA-signed JWT verified server-side |

- **Why bcrypt (or Argon2) instead of SHA-256 for passwords?** SHA-256 is designed to be *fast* (billions of guesses/sec on GPUs); bcrypt adds a random **salt** and a configurable **cost factor** to intentionally slow brute-force attacks.

### Real-Life Example
A signed **JWT** is like a **tamper-evident concert wristband**: anyone can read the zone printed on it (Base64 payload), so never put secrets inside—but nobody can forge the venue's cryptographic signature without the secret key!

### Syntax
\`\`\`javascript
// Parameterized PostgreSQL query (safe from SQL injection)
const res = await db.query('SELECT id, name FROM users WHERE email = $1', [email]);
\`\`\`

### Sample Program & Output
\`\`\`javascript
const crypto = require('node:crypto');

function signToken(payload, secret) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return \`\${body}.\${sig}\`;
}

function verifyToken(token, secret) {
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
}

const tok = signToken({ userId: 7, role: 'student' }, 'demo-secret');
console.log('Valid verify:', JSON.stringify(verifyToken(tok, 'demo-secret')));
console.log('Tampered verify:', verifyToken(tok + 'x', 'demo-secret'));
\`\`\`

**Output:**
\`\`\`output
Valid verify: {"userId":7,"role":"student"}
Tampered verify: null
\`\`\`

### Line-by-Line Explanation
- **Lines 3–7:** Encodes the JSON payload as Base64URL and signs it with HMAC-SHA256.
- **Lines 9–16:** Recomputes the HMAC signature and compares with \`crypto.timingSafeEqual\` to avoid timing side-channel leaks.
- **Lines 18–20:** Verifies an intact token cleanly and rejects any tampered token as \`null\`.

### Key Points to Remember
- Never put passwords or private keys inside a JWT payload—JWT payloads are Base64-encoded, **not** encrypted!
- Enforce role checks on the **backend** middleware; hiding buttons in React is UX only, not security.
- Use \`timingSafeEqual\` when comparing cryptographic digests or tokens.

### Common Mistakes
- **Concatenating SQL strings like \`"WHERE email = '" + email + "'"\`:** Opens an immediate SQL injection vulnerability.
- **Trusting \`req.body.role\` during public signup:** Always hardcode \`role = 'student'\` on public registration endpoints!

### Interview Questions & Answers
- **Q1: Why is JWT payload readable without the secret key?**
  **Answer:** Standard JWS tokens are Base64URL-encoded and cryptographically **signed** (integrity), not encrypted (confidentiality).
- **Q2: Why do password hashes use a unique random salt per user?**
  **Answer:** Salting ensures two users with the same password produce completely different hashes, defeating precomputed rainbow tables.

### Practice Problems

**Problem 1:** Write a simple RBAC helper \`canAccess(userRole, allowedRoles)\` and verify \`student\` vs \`tpo\` on \`['mentor', 'tpo']\`.

<details>
<summary>Show Hint</summary>
Return \`allowedRoles.includes(userRole)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
const canAccess = (role, allowed) => allowed.includes(role);
console.log('student:', canAccess('student', ['mentor', 'tpo']));
console.log('tpo:', canAccess('tpo', ['mentor', 'tpo']));
\`\`\`

**Output:**
\`\`\`output
student: false
tpo: true
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why should passwords be hashed with bcrypt/Argon2 instead of plain SHA-256?',
            options: ['SHA-256 cannot hash strings', 'bcrypt/Argon2 use salting and intentional slow work factors to resist GPU brute force', 'bcrypt is reversible', 'SHA-256 produces empty output'],
            correctOptionIndex: 1,
            explanation: 'Slow adaptive KDFs with per-user salts dramatically slow down offline cracking.'
          },
          {
            prompt: 'What is the primary defense against SQL injection in Node/PostgreSQL backends?',
            options: ['Hiding input boxes', 'Parameterized queries ($1, $2)', 'Base64 encoding SQL', 'Turning off CORS'],
            correctOptionIndex: 1,
            explanation: 'Parameterized queries send SQL code and data values separately so input can never alter query syntax.'
          },
          {
            prompt: 'Is a standard JWT payload encrypted by default?',
            options: ['Yes, AES-256 encrypted', 'No, it is Base64URL-encoded and signed for integrity', 'Yes, RSA encrypted', 'Only on HTTPS'],
            correctOptionIndex: 1,
            explanation: 'Standard JWTs (JWS) guarantee tamper-resistance via signature, not payload secrecy.'
          },
          {
            prompt: 'Why must role-based access control (RBAC) be enforced on the server?',
            options: ['React cannot run if statements', 'Attackers can bypass frontend UI and call APIs directly with curl/scripts', 'Browsers disable JavaScript', 'SQL requires it'],
            correctOptionIndex: 1,
            explanation: 'Client-side checks can always be bypassed; authorization must happen in server middleware.'
          },
          {
            prompt: 'Why use crypto.timingSafeEqual when comparing token signatures?',
            options: ['Shorter code', 'Prevents timing attacks that infer matching prefix bytes', 'Compresses strings', 'Avoids UTF-8'],
            correctOptionIndex: 1,
            explanation: 'Constant-time comparison leaks zero information about where two byte buffers first differ.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Performance, Caching & Production Deployment',
        topic: 'Full Stack Production & Caching',
        summary: 'Optimize latency with HTTP caching, LRU caches, DB indexes, health checks, and CI/CD deployment.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Web Performance & Caching Strategies',
            channel: 'ByteByteGo',
            url: 'https://www.youtube.com/watch?v=dGAgxozNWFE',
            duration: '11 min'
          }
        ],
        notesMarkdown: `# Performance, Caching & Production Deployment

## 1. Caching Layers, Compression & Zero-Downtime Readiness

### Definition
**Caching** stores frequently accessed results closer to the requester (browser, CDN, or in-memory LRU/Redis) to cut latency and database load, while **production deployment** adds HTTPS, health checks, structured logs, and automated builds.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Browser Cache ---> CDN (Static JS/CSS) ---> Reverse Proxy (HTTPS) ---> API Server + LRU/Redis ---> Indexed PostgreSQL
\`\`\`

| Layer | What It Caches | Invalidation Strategy |
| --- | --- | --- |
| **Browser / CDN** | Hashed Vite bundles (\`index-abc123.js\`) | Content hash in filename (\`immutable\`) |
| **Application / Redis** | Hot read-heavy API responses | TTL expiration + write-through / delete on update |
| **Database** | Buffer pool + B-Tree indexes | Managed by PostgreSQL |

### Real-Life Example
Keeping your most-used formula sheet taped to your desk instead of walking to the library every time is **caching**—and taking down an outdated sheet when the syllabus changes is **cache invalidation**.

### Syntax
\`\`\`javascript
// Cache-Aside pattern
const cached = cache.get(key);
if (cached !== undefined) return cached;
const fresh = await fetchFromDb(key);
cache.set(key, fresh);
\`\`\`

### Sample Program & Output
\`\`\`javascript
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  put(key, val) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, val);
    if (this.map.size > this.capacity) {
      const oldestKey = this.map.keys().next().value;
      this.map.delete(oldestKey);
    }
  }
}

const cache = new LRUCache(2);
cache.put('py', 100);
cache.put('java', 90);
console.log('Get py:', cache.get('py'));
cache.put('dsa', 95); // evicts 'java' (least recently used)
console.log('Get java (evicted):', cache.get('java'));
console.log('Get dsa:', cache.get('dsa'));
\`\`\`

**Output:**
\`\`\`output
Get py: 100
Get java (evicted): -1
Get dsa: 95
\`\`\`

### Line-by-Line Explanation
- **Lines 1–21:** Uses JavaScript's insertion-ordered \`Map\` to implement an O(1) **LRU (Least Recently Used)** cache!
- **Lines 23–29:** Accessing \`'py'\` refreshes its recency, so inserting \`'dsa'\` evicts \`'java'\` instead of \`'py'\`.

### Key Points to Remember
- Always expose a lightweight \`GET /api/health\` endpoint for load balancers and uptime monitors.
- Avoid caching personalized private API responses in shared public CDNs (\`Cache-Control: private, no-store\`).
- Measure before optimizing: inspect Network waterfall, LCP, and slow SQL \`EXPLAIN ANALYZE\`.

### Common Mistakes
- **Caching unbounded keys in server RAM without eviction:** Eventually triggers an Out-Of-Memory crash; always bound cache size (LRU) and TTL.
- **Serving unhashed \`app.js\` with \`max-age=31536000\`:** Users stay stuck on stale broken JS after deploys.

### Interview Questions & Answers
- **Q1: Explain the Cache-Aside (Lazy Loading) pattern.**
  **Answer:** The app checks the cache first; on a miss, it queries the DB, stores the result in cache with a TTL, and returns it. On writes, it updates the DB and invalidates/deletes the cached key.
- **Q2: Why do Vite/Webpack production builds add hashes like \`index-C3Bb5wXW.js\`?**
  **Answer:** Content hashes enable aggressive long-term caching (\`Cache-Control: immutable\`) while automatically busting the cache whenever file contents change.

### Practice Problems

**Problem 1:** Add a \`size()\` helper check showing how many entries remain in a capacity-3 \`LRUCache\` after inserting 5 unique keys.

<details>
<summary>Show Hint</summary>
Insert 5 distinct keys into \`new LRUCache(3)\` and inspect \`cache.map.size\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
class MiniLRU {
  constructor(cap) { this.cap = cap; this.m = new Map(); }
  put(k, v) {
    if (this.m.has(k)) this.m.delete(k);
    this.m.set(k, v);
    if (this.m.size > this.cap) this.m.delete(this.m.keys().next().value);
  }
}
const c = new MiniLRU(3);
['a', 'b', 'c', 'd', 'e'].forEach((k, i) => c.put(k, i));
console.log('Size:', c.m.size, '| Keys:', [...c.m.keys()].join(','));
\`\`\`

**Output:**
\`\`\`output
Size: 3 | Keys: c,d,e
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which cache eviction policy removes the entry that has not been accessed for the longest time?',
            options: ['FIFO', 'LRU (Least Recently Used)', 'Random', 'LIFO'],
            correctOptionIndex: 1,
            explanation: 'LRU tracks recency of access and evicts the least recently used key.'
          },
          {
            prompt: 'Why do production JS/CSS build assets include a content hash in their filenames?',
            options: ['Security encryption', 'Safe long-term caching with automatic cache busting on changes', 'Smaller variable names', 'Required by SQL'],
            correctOptionIndex: 1,
            explanation: 'Any code change creates a new filename, letting browsers cache unchanged files indefinitely.'
          },
          {
            prompt: 'What is the time complexity of get() and put() in a Map-based LRU cache?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
            correctOptionIndex: 0,
            explanation: 'Hash map lookup plus O(1) linked/ordered insertion gives O(1) get and put.'
          },
          {
            prompt: 'What is the purpose of a /api/health endpoint in production?',
            options: ['User login', 'Automated load-balancer readiness and uptime monitoring', 'Database migrations', 'File uploads'],
            correctOptionIndex: 1,
            explanation: 'Orchestrators and load balancers probe /api/health to route traffic only to healthy instances.'
          },
          {
            prompt: 'Why is an unbounded in-memory cache dangerous on a long-running Node.js server?',
            options: ['Slows CSS', 'Causes progressive memory leaks leading to Out-Of-Memory crashes', 'Breaks HTTPS', 'Deletes database rows'],
            correctOptionIndex: 1,
            explanation: 'Always enforce maximum entry count (LRU) and TTL expiration on caches.'
          }
        ]
      }
    ]
  }
];
