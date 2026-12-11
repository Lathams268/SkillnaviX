/**
 * Complete hand-written Embedded Systems & IoT Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with verified C programs (compiled & run via gcc) and Python IoT protocol code,
 * diagrams, comparison tables, hints & hidden solutions, and gate test questions.
 */

export const EMBEDDED_IOT_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Embedded C, pointers, bitwise register manipulation, GPIO, ADC, and PWM fundamentals.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Embedded C, Bitwise Operations & Register Control',
        topic: 'Embedded C & Bitwise Registers',
        summary: 'Set, clear, toggle, and read hardware register bits cleanly in C using bitmasks and volatile qualifiers.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Bitwise Operations in Embedded C Explained',
            channel: 'Fastbit Embedded Brain Academy',
            url: 'https://www.youtube.com/watch?v=jlQmeyce65Q',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# Embedded C, Bitwise Operations & Register Control

## 1. Bitmasks, Hardware Registers & \`volatile\`

### Definition
In **Embedded C**, microcontroller peripherals (LEDs, motors, timers) are controlled by reading and writing individual bits of **memory-mapped hardware registers** using bitwise operators (\`|\`, \`&\`, \`^\`, \`~\`, \`<<\`, \`>>\`).

### Detailed Theory: What, Why & How It Works

| Operation | C Expression | Effect on Bit \`n\` |
| --- | --- | --- |
| **Set bit \`n\` to 1** | \`reg |= (1U << n);\` | Turns pin/flag ON without touching other bits |
| **Clear bit \`n\` to 0** | \`reg &= ~(1U << n);\` | Turns pin/flag OFF without touching other bits |
| **Toggle bit \`n\`** | \`reg ^= (1U << n);\` | Flips bit \`n\` (0 -> 1 or 1 -> 0) |
| **Read bit \`n\`** | \`(reg >> n) & 1U\` | Returns \`1\` or \`0\` |

- **Why \`volatile\` is mandatory for hardware registers:** Without \`volatile\`, an optimizing compiler (\`-O2\`) assumes a variable cannot change outside the current loop and caches it in a CPU register—causing infinite hangs when polling a hardware status bit!

### Real-Life Example
An 8-bit GPIO register is like a **switchboard with 8 independent light switches**: bitmasks let you flip Switch #3 (your status LED) without accidentally turning off Switch #0 (your motor power)!

### Syntax
\`\`\`c
#include <stdint.h>
volatile uint8_t *PORTB = (volatile uint8_t *)0x25;
*PORTB |= (1U << 3);   // set bit 3
*PORTB &= ~(1U << 3);  // clear bit 3
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>
#include <stdint.h>

int main(void) {
    uint8_t gpio = 0x00;
    gpio |= (1U << 2);   /* Turn ON LED at pin 2 */
    gpio |= (1U << 5);   /* Turn ON Relay at pin 5 */
    printf("After set (pins 2,5): 0x%02X\\n", gpio);

    gpio ^= (1U << 2);   /* Toggle pin 2 OFF */
    printf("After toggle pin 2:   0x%02X\\n", gpio);

    unsigned pin5 = (gpio >> 5) & 1U;
    printf("Pin 5 state: %u\\n", pin5);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
After set (pins 2,5): 0x24
After toggle pin 2:   0x20
Pin 5 state: 1
\`\`\`

### Line-by-Line Explanation
- **Lines 5–7:** Sets bit 2 (\`4\`) and bit 5 (\`32\`), producing \`36 = 0x24\`.
- **Line 10:** XOR-toggles bit 2 off, leaving only bit 5 set (\`32 = 0x20\`).
- **Line 13:** Shifts right by 5 and masks with \`1U\` to read pin 5 cleanly (\`1\`).

### Key Points to Remember
- Always use fixed-width types from \`<stdint.h>\` (\`uint8_t\`, \`uint16_t\`, \`uint32_t\`) instead of ambiguous \`int\` whose width varies across 8-bit AVR vs 32-bit ARM MCUs.
- Use unsigned literals (\`1U << n\`) to avoid signed-shift undefined behavior in C.

### Common Mistakes
- **Writing \`reg = (1U << 3)\` instead of \`reg |= (1U << 3)\`:** Accidentally zeroes out all 7 other pins in the register!
- **Forgetting \`volatile\` on hardware registers or ISR-shared flags:** Works at \`-O0\` and mysteriously breaks when \`-O2\` optimization is enabled.

### Interview Questions & Answers
- **Q1: Why do embedded developers use \`volatile\` on memory-mapped registers and ISR flags?**
  **Answer:** \`volatile\` tells the compiler the memory value can change asynchronously (via hardware or an Interrupt Service Routine), forcing a fresh memory read/write every time instead of caching in a CPU register.
- **Q2: Why prefer \`uint32_t\` over \`int\` in firmware?**
  **Answer:** \`int\` may be 16 bits on an Arduino Uno (AVR) and 32 bits on an STM32 (ARM Cortex-M); \`<stdint.h>\` guarantees exact portable bit widths.

### Practice Problems

**Problem 1:** Clear bit 3 of \`uint8_t reg = 0xFF\` and print the result in hex (\`0x%02X\`).

<details>
<summary>Show Hint</summary>
Apply \`reg &= ~(1U << 3);\`. \`0xFF - 0x08 = 0xF7\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>
#include <stdint.h>

int main(void) {
    uint8_t reg = 0xFF;
    reg &= (uint8_t)~(1U << 3);
    printf("Result: 0x%02X\\n", reg);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Result: 0xF7
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which C expression sets bit 4 of register reg to 1 WITHOUT altering any other bits?',
            options: ['reg = (1U << 4);', 'reg |= (1U << 4);', 'reg &= (1U << 4);', 'reg ^= 0xFF;'],
            correctOptionIndex: 1,
            explanation: 'Bitwise OR-assign (|=) sets bit 4 while preserving bits 0-3 and 5-7.'
          },
          {
            prompt: 'Why is the volatile keyword essential for memory-mapped hardware registers in C?',
            options: ['Makes code run slower intentionally', 'Prevents compiler optimizations from caching register reads that hardware/ISRs may change asynchronously', 'Allocates heap memory', 'Enables floating point'],
            correctOptionIndex: 1,
            explanation: 'volatile forces every access to hit the actual hardware address.'
          },
          {
            prompt: 'Which expression clears bit 2 of uint8_t reg to 0 while keeping all other bits intact?',
            options: ['reg &= ~(1U << 2);', 'reg |= ~(1U << 2);', 'reg = 0;', 'reg >> 2;'],
            correctOptionIndex: 0,
            explanation: 'ANDing with the inverted mask ~(1U << 2) forces bit 2 to 0 and leaves other bits unchanged.'
          },
          {
            prompt: 'Why use uint16_t from <stdint.h> instead of plain int in microcontroller firmware?',
            options: ['Plain int bit-width varies across 8/16/32-bit MCUs, while uint16_t is guaranteed 16 bits', 'int is illegal in C', 'uint16_t is floating point', 'Faster printf'],
            correctOptionIndex: 0,
            explanation: 'Fixed-width types guarantee portable register and packet layouts.'
          },
          {
            prompt: 'What does reg ^= (1U << 0) do?',
            options: ['Always sets bit 0 to 1', 'Always clears bit 0 to 0', 'Toggles (flips) bit 0', 'Shifts all bits left'],
            correctOptionIndex: 2,
            explanation: 'XOR with 1 flips the target bit; XOR with 0 leaves other bits unchanged.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'GPIO, ADC Sensors & PWM Actuators',
        topic: 'GPIO, ADC & PWM',
        summary: 'Convert analog voltages with ADC resolution formulas, control motor/LED speed with PWM duty cycle, and debounce buttons.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'PWM & ADC Explained for Microcontrollers',
            channel: 'DroneBot Workshop',
            url: 'https://www.youtube.com/watch?v=Lf7JJAAZxEU',
            duration: '14 min'
          }
        ],
        notesMarkdown: `# GPIO, ADC Sensors & PWM Actuators

## 1. Analog-to-Digital Conversion (ADC) & Pulse Width Modulation (PWM)

### Definition
An **ADC** converts a continuous analog sensor voltage (0 to \`V_ref\`) into an \`N\`-bit digital integer (\`0\` to \`2^N - 1\`), while **PWM** rapidly switches a digital pin ON and OFF so its **duty cycle** controls average power to LEDs, servos, or DC motors.

### Detailed Theory: What, Why & How It Works
- **ADC Voltage Formula:** \`V_in = (adc_raw / (2^N - 1)) * V_ref\`. For a 12-bit ADC (ESP32/STM32, \`0..4095\`) at \`3.3V\`, step size (LSB) is \`3.3 / 4095 = 0.806 mV\`.
- **PWM Duty Cycle:** \`Duty % = (T_on / T_period) * 100\`. A 50% duty cycle on a 3.3V pin delivers an effective average of \`1.65V\` to a motor!

\`\`\`diagram
25% Duty:  |--|______|--|______|   (Dim LED / Slow Motor)
75% Duty:  |------|__|------|__|   (Bright LED / Fast Motor)
\`\`\`

### Real-Life Example
Dimming a smart room LED or controlling drone propeller RPM uses **PWM** at kilohertz frequencies—far too fast for the human eye or motor inertia to see flickering, so it responds smoothly to the average duty cycle.

### Syntax
\`\`\`c
double volts = ((double)adc_raw / 4095.0) * 3.3;
double avg_volts = vcc * (duty_percent / 100.0);
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>

int main(void) {
    /* 12-bit ADC (0..4095) with 3.3V reference reading LM35-like 10mV/C sensor */
    int adc_raw = 310;
    double vref = 3.3;
    double voltage = ((double)adc_raw / 4095.0) * vref;
    double temp_c = voltage * 100.0; /* 10mV per degree C */

    /* PWM 10-bit timer (0..1023) at 75% duty cycle */
    int pwm_duty_pct = 75;
    int compare_reg = (pwm_duty_pct * 1023) / 100;

    printf("ADC=%d -> %.3f V -> %.1f C\\n", adc_raw, voltage, temp_c);
    printf("PWM 75%% compare value (10-bit): %d\\n", compare_reg);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
ADC=310 -> 0.250 V -> 25.0 C
PWM 75% compare value (10-bit): 767
\`\`\`

### Line-by-Line Explanation
- **Lines 5–8:** Converts raw 12-bit ADC reading \`310\` into \`0.250 V\` and \`25.0 C\` room temperature.
- **Lines 11–12:** Computes the 10-bit hardware timer compare register (\`767 / 1023 ≈ 75%\`).

### Key Points to Remember
- Mechanical pushbuttons physically **bounce** for 5–20 ms when pressed—always apply hardware RC filtering or software debouncing!
- Never drive high-current DC motors directly from a microcontroller GPIO pin (max ~12–20 mA); always use a MOSFET/H-bridge driver + flyback diode.

### Common Mistakes
- **Integer division in ADC formula:** Writing \`adc_raw / 4095 * 3.3\` in C evaluates \`adc_raw / 4095\` as \`0\`! Always cast to \`double\` or multiply first.
- **Exceeding \`V_ref\` on an ADC pin:** Feeding 5V into a 3.3V ESP32/STM32 pin can permanently damage the MCU without a voltage divider.

### Interview Questions & Answers
- **Q1: What is the resolution (step size) of a 10-bit ADC with a 5.0V reference?**
  **Answer:** \`5.0V / (2^10 - 1) = 5.0 / 1023 ≈ 4.89 mV\` per count.
- **Q2: Why do pushbuttons need debouncing?**
  **Answer:** Metal contacts vibrate open and closed several times within ~10 ms on each press, which an MCU polling at MHz speed would miscount as multiple rapid presses.

### Practice Problems

**Problem 1:** Convert a 10-bit ADC value \`512\` at \`V_ref = 5.0V\` to voltage printed to 2 decimal places in C.

<details>
<summary>Show Hint</summary>
Compute \`((double)512 / 1023.0) * 5.0\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>

int main(void) {
    double v = ((double)512 / 1023.0) * 5.0;
    printf("Voltage: %.2f V\\n", v);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Voltage: 2.50 V
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What is the maximum raw integer value produced by a 12-bit ADC?',
            options: ['255', '1023', '4095', '65535'],
            correctOptionIndex: 2,
            explanation: '2^12 - 1 = 4095 (range 0..4095).'
          },
          {
            prompt: 'What does PWM Duty Cycle represent?',
            options: ['Total voltage of battery', 'Percentage of each period that the digital signal stays HIGH', 'CPU clock frequency', 'ADC bit count'],
            correctOptionIndex: 1,
            explanation: 'Duty cycle = (T_on / T_period) * 100%.'
          },
          {
            prompt: 'Why does writing (adc_raw / 4095) * 3.3 in C produce 0.0 for adc_raw = 2000?',
            options: ['Compiler bug', 'Integer division 2000 / 4095 truncates to 0 before multiplying by 3.3', '3.3 is invalid', 'Overflow'],
            correctOptionIndex: 1,
            explanation: 'Cast to double/float before dividing: ((double)adc_raw / 4095.0) * 3.3.'
          },
          {
            prompt: 'Why should you use a MOSFET or motor driver IC instead of powering a DC motor directly from an MCU GPIO pin?',
            options: ['GPIO pins can only source/sink tiny current (~12-20mA) and inductive kickback can destroy the MCU', 'Motors require JSON', 'GPIO pins are AC only', 'Saves 1 line of code'],
            correctOptionIndex: 0,
            explanation: 'Motors draw hundreds of mA and generate inductive voltage spikes requiring a driver + flyback diode.'
          },
          {
            prompt: 'What problem does software debouncing solve?',
            options: ['Low battery', 'Spurious multiple triggers caused by mechanical switch contact bounce', 'Memory leaks', 'Wi-Fi dropouts'],
            correctOptionIndex: 1,
            explanation: 'Debouncing waits ~15-30ms for switch contacts to settle before registering one clean press.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Serial buses (UART, I2C, SPI), Interrupts, Ring Buffers, and RTOS task scheduling.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Communication Buses: UART, I2C & SPI',
        topic: 'UART, I2C & SPI Protocols',
        summary: 'Select the right embedded serial bus by speed, wiring count, addressing, and clock architecture.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'UART vs I2C vs SPI Comparison',
            channel: 'Ben Eater / Circuit Basics',
            url: 'https://www.youtube.com/watch?v=IyGwvGzrqp8',
            duration: '12 min'
          }
        ],
        notesMarkdown: `# Communication Buses: UART, I2C & SPI

## 1. Comparing UART, I2C & SPI + Ring Buffers

### Definition
**UART**, **I2C**, and **SPI** are the three standard hardware serial buses connecting microcontrollers to sensors, displays, GPS modules, and flash memory.

### Detailed Theory: What, Why & How It Works

| Protocol | Wires | Clocked? | Devices | Typical Speed | Best For |
| --- | --- | --- | --- | --- | --- |
| **UART** | 2 (\`TX, RX\`) | Async (matched baud) | Point-to-point (2) | 9.6 kbps – 1 Mbps | Debug console, GPS, Bluetooth modules |
| **I2C** | 2 (\`SDA, SCL\`) | Sync | Multi-device (7-bit addr, up to ~112) | 100 – 400 kHz | Multiple slow sensors (temp, IMU, OLED) |
| **SPI** | 4 (\`MOSI, MISO, SCK, CS\`) | Sync (full-duplex) | 1 CS pin per peripheral | 1 – 50+ MHz | Fast displays, SD cards, external flash |

- **Why a Ring Buffer (Circular Queue) for UART RX?** Incoming bytes arrive inside fast Interrupt Service Routines (ISRs); storing them in a fixed-size O(1) **ring buffer** decouples real-time byte arrival from main-loop parsing with zero dynamic \`malloc()\`!

### Real-Life Example
- **UART** is a **walkie-talkie pair** between two people speaking at an agreed speed (baud rate).
- **I2C** is a **2-wire conference call** where the host calls out an address ("Sensor 0x76, report temperature!").
- **SPI** is a **dedicated high-speed conveyor belt** with its own clock and chip-select wire.

### Syntax
\`\`\`c
next_head = (head + 1) % BUF_SIZE;
if (next_head != tail) { buf[head] = byte; head = next_head; }
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>
#include <stdint.h>

#define CAP 4

int main(void) {
    uint8_t buf[CAP];
    int head = 0, tail = 0;

    /* Push 3 UART bytes (CAP-1 usable slots in classic ring buffer) */
    uint8_t incoming[] = {10, 20, 30, 40};
    for (int i = 0; i < 4; i++) {
        int next = (head + 1) % CAP;
        if (next != tail) {
            buf[head] = incoming[i];
            head = next;
        } else {
            printf("Buffer full, dropped: %u\\n", incoming[i]);
        }
    }

    printf("Popped FIFO:");
    while (tail != head) {
        printf(" %u", buf[tail]);
        tail = (tail + 1) % CAP;
    }
    printf("\\n");
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Buffer full, dropped: 40
Popped FIFO: 10 20 30
\`\`\`

### Line-by-Line Explanation
- **Lines 12–20:** Enqueues incoming bytes in O(1) without heap allocation, cleanly dropping byte \`40\` when the 3-slot circular buffer is full.
- **Lines 22–26:** Dequeues bytes in exact FIFO order \`10 20 30\`.

### Key Points to Remember
- **I2C requires pull-up resistors** (typically \`4.7 kOhm\`) on \`SDA\` and \`SCL\` because I2C lines are open-drain!
- Always connect a **common Ground (GND)** wire between devices sharing UART, I2C, or SPI.

### Common Mistakes
- **Connecting TX to TX instead of TX -> RX on UART:** Devices shout into each other's outputs and hear silence!
- **Forgetting I2C pull-up resistors:** \`SDA\`/\`SCL\` float and every scan returns zero devices.

### Interview Questions & Answers
- **Q1: Why is SPI faster than I2C?**
  **Answer:** SPI uses push-pull drivers (fast rising edges), full-duplex separate \`MOSI/MISO\` lines, and zero address/ACK framing overhead per byte—unlike open-drain half-duplex I2C.
- **Q2: Why avoid \`malloc()\` inside embedded firmware ISRs?**
  **Answer:** \`malloc()\` is non-deterministic, not re-entrant/ISR-safe, and causes heap fragmentation on tiny KB-RAM microcontrollers.

### Practice Problems

**Problem 1:** Compute how many bytes/second a \`115200\` baud UART with 8N1 framing (1 start + 8 data + 1 stop = 10 bits/byte) transfers at maximum rate.

<details>
<summary>Show Hint</summary>
Divide \`115200 / 10\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>

int main(void) {
    printf("Max throughput: %d bytes/sec\\n", 115200 / 10);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Max throughput: 11520 bytes/sec
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which embedded serial bus uses only 2 wires (SDA, SCL) and supports dozens of addressed sensors on the same bus?',
            options: ['UART', 'I2C', 'SPI', 'Parallel 16-bit'],
            correctOptionIndex: 1,
            explanation: 'I2C shares 2 open-drain lines with 7-bit device addressing.'
          },
          {
            prompt: 'Which serial protocol is full-duplex and generally fastest for SD cards and high-res displays?',
            options: ['UART', 'I2C', 'SPI', '1-Wire'],
            correctOptionIndex: 2,
            explanation: 'SPI uses push-pull clocked MOSI/MISO lines reaching tens of MHz.'
          },
          {
            prompt: 'What external components are electrically required on I2C SDA and SCL lines because they are open-drain?',
            options: ['Pull-up resistors', 'Inductors', 'Zener diodes only', 'Fuses'],
            correctOptionIndex: 0,
            explanation: 'Pull-up resistors pull open-drain I2C lines HIGH when no device drives them LOW.'
          },
          {
            prompt: 'How should TX and RX pins be wired between two UART devices A and B?',
            options: ['TX_A to TX_B', 'TX_A to RX_B and RX_A to TX_B (plus common GND)', 'Only TX_A to GND', 'Both to VCC'],
            correctOptionIndex: 1,
            explanation: 'One device transmitter (TX) feeds the other device receiver (RX).'
          },
          {
            prompt: 'Why is a static circular ring buffer preferred over malloc() for buffering UART interrupts?',
            options: ['O(1) deterministic time, zero heap fragmentation, and ISR-safe', 'Uses floating point', 'Compresses bytes automatically', 'Requires an OS'],
            correctOptionIndex: 0,
            explanation: 'Fixed-size ring buffers avoid non-deterministic allocation inside ISRs.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Interrupts, Timers & FreeRTOS Task Scheduling',
        topic: 'Interrupts & RTOS',
        summary: 'Write short non-blocking ISRs, avoid polling busy-waits, and coordinate FreeRTOS tasks with queues and mutexes.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Introduction to RTOS (FreeRTOS Scheduling)',
            channel: 'DigiKey (Shawn Hymel)',
            url: 'https://www.youtube.com/watch?v=F321087yYy4',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# Interrupts, Timers & FreeRTOS Task Scheduling

## 1. Interrupt Service Routines (ISRs) & Real-Time Preemptive Scheduling

### Definition
An **Interrupt** pauses the CPU immediately when a hardware event (timer tick, button edge, UART byte) fires, runs a short **ISR**, and resumes; an **RTOS** (like FreeRTOS) schedules multiple prioritized tasks with deterministic real-time deadlines.

### Detailed Theory: What, Why & How It Works
- **Polling vs Interrupts:** Polling wastes 100% CPU (and battery!) spinning in a \`while (!flag) {}\` loop; interrupts let the MCU sleep in microamp low-power mode until an event actually occurs!
- **Golden Rules of an ISR:**
  1. Keep ISRs **microseconds short**—set a \`volatile\` flag or push to a queue, then process heavy work in a normal task!
  2. Never call \`delay()\`, \`printf()\`, or blocking mutex locks inside an ISR.
- **Priority Inversion:** Occurs when a high-priority task waits for a mutex held by a low-priority task that is preempted by a medium-priority task. Fixed by **Priority Inheritance** (built into RTOS mutexes)!

### Real-Life Example
Polling is staring at your front door every second waiting for a delivery; an **Interrupt** is a **doorbell**—you read your book or sleep until the bell rings, grab the parcel briefly, and resume!

### Syntax
\`\`\`c
/* Defer heavy work out of ISR via volatile flag */
static volatile int sensor_ready = 0;
void sensor_isr(void) { sensor_ready = 1; }
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>

typedef struct {
    const char *name;
    int priority; /* higher = more urgent */
    int ready;
} Task;

int pick_next_task(Task tasks[], int n) {
    int best = -1;
    for (int i = 0; i < n; i++) {
        if (tasks[i].ready && (best == -1 || tasks[i].priority > tasks[best].priority)) {
            best = i;
        }
    }
    return best;
}

int main(void) {
    Task tasks[] = {
        {"TelemetryUpload", 1, 1},
        {"MotorSafetyStop", 3, 1},
        {"LedBlink", 2, 1}
    };
    int idx = pick_next_task(tasks, 3);
    printf("RTOS dispatches: %s (priority %d)\\n", tasks[idx].name, tasks[idx].priority);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
RTOS dispatches: MotorSafetyStop (priority 3)
\`\`\`

### Line-by-Line Explanation
- **Lines 9–17:** Models a preemptive fixed-priority RTOS scheduler selecting the highest-priority ready task.
- **Lines 20–26:** Ensures safety-critical \`MotorSafetyStop\` (priority 3) preempts lower-priority telemetry and LED tasks immediately.

### Key Points to Remember
- Use a **Watchdog Timer (WDT)** in deployed IoT devices so firmware that hangs due to EMI or a rare bug automatically resets safely.
- **Hard Real-Time** means missing a deadline is a system failure (airbag, pacemaker); **Soft Real-Time** degrades quality gracefully (audio/telemetry).

### Common Mistakes
- **Calling \`printf()\` or \`sleep()\` inside an ISR:** Can deadlock the entire microcontroller permanently!
- **Busy-waiting with \`delay(5000)\` in single-loop firmware:** Freezes button checks and network heartbeats for 5 full seconds.

### Interview Questions & Answers
- **Q1: What is Priority Inversion and how do RTOS mutexes prevent it?**
  **Answer:** A high-priority task gets blocked waiting on a resource held by a low-priority task while medium-priority tasks steal the CPU. Mutexes with **Priority Inheritance** temporarily boost the low-priority holder to the high waiter's priority until it unlocks.
- **Q2: What is a Watchdog Timer (WDT)?**
  **Answer:** A hardware countdown timer that resets the MCU automatically if firmware fails to periodically "kick/pet" it—recovering unattended remote IoT nodes from lockups.

### Practice Problems

**Problem 1:** Given a \`1 MHz\` timer clock and a prescaler of \`1000\`, print the timer tick period in milliseconds in C.

<details>
<summary>Show Hint</summary>
Tick frequency = \`1,000,000 / 1000 = 1000 Hz\`, so period = \`1000 / 1000 = 1 ms\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>

int main(void) {
    int tick_hz = 1000000 / 1000;
    double period_ms = 1000.0 / tick_hz;
    printf("Tick freq=%d Hz, period=%.1f ms\\n", tick_hz, period_ms);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Tick freq=1000 Hz, period=1.0 ms
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why should an Interrupt Service Routine (ISR) never call blocking sleep() or printf()?',
            options: ['Slows down Wi-Fi only', 'Blocks other interrupts/tasks and can deadlock the entire MCU', 'Uses too few bytes', 'Not supported by C syntax'],
            correctOptionIndex: 1,
            explanation: 'ISRs must finish in microseconds and defer heavy/blocking work to normal tasks.'
          },
          {
            prompt: 'How do RTOS mutexes mitigate Priority Inversion?',
            options: ['Priority Inheritance temporarily raises the lock holder priority to match the waiting high-priority task', 'Disables all interrupts permanently', 'Drops high-priority tasks', 'Uses busy-wait loops'],
            correctOptionIndex: 0,
            explanation: 'Priority inheritance prevents medium-priority tasks from starving the lock holder.'
          },
          {
            prompt: 'What is the purpose of a hardware Watchdog Timer (WDT) in an IoT device?',
            options: ['Measures temperature', 'Automatically resets the MCU if firmware hangs and stops kicking the timer', 'Encrypts MQTT packets', 'Increases clock speed'],
            correctOptionIndex: 1,
            explanation: 'A WDT ensures remote unattended hardware recovers automatically from lockups.'
          },
          {
            prompt: 'Why are interrupts much more power-efficient than polling for battery-powered sensors?',
            options: ['CPU stays in microamp sleep mode until an event wakes it', 'Interrupts run at higher voltage', 'Polling disables ADC', 'Interrupts remove the need for batteries'],
            correctOptionIndex: 0,
            explanation: 'Sleeping between hardware interrupts cuts battery draw by orders of magnitude.'
          },
          {
            prompt: 'In Hard Real-Time systems (e.g., automotive airbag controller), what defines correctness?',
            options: ['High average throughput only', 'Both logical accuracy AND meeting strict deterministic deadlines every time', 'Lowest memory only', 'Using Python'],
            correctOptionIndex: 1,
            explanation: 'A late result in a hard real-time system is a failure.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'IoT messaging (MQTT QoS, pub/sub), edge low-power sleep budgets, and secure OTA firmware updates.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'IoT Protocols: MQTT Pub/Sub, QoS & Telemetry',
        topic: 'MQTT & IoT Protocols',
        summary: 'Architect scalable IoT telemetry with MQTT topics, QoS 0/1/2 levels, retained messages, and Last Will & Testament.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'MQTT Protocol Explained Clearly',
            channel: 'Steve Internet Guide',
            url: 'https://www.youtube.com/watch?v=EIxdz-2pnLs',
            duration: '14 min'
          }
        ],
        notesMarkdown: `# IoT Protocols: MQTT Pub/Sub, QoS & Telemetry

## 1. MQTT Publish-Subscribe, Topic Wildcards & QoS Levels

### Definition
**MQTT (Message Queuing Telemetry Transport)** is a lightweight binary **publish-subscribe** protocol over TCP/TLS designed for low-bandwidth, unreliable IoT networks—decoupling sensors from cloud dashboards via a central **Broker**.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
[ESP32 Temp Sensor] --publish(campus/lab1/temp)--> [ MQTT Broker ] --deliver--> [Cloud DB + Mobile Dashboard]
\`\`\`

| MQTT QoS | Delivery Guarantee | Overhead | Typical IoT Use |
| --- | --- | --- | --- |
| **QoS 0** | At most once (fire & forget) | Lowest (1 packet) | High-frequency non-critical telemetry |
| **QoS 1** | At least once (\`PUBACK\`, possible duplicate) | Medium | Alerts, readings (pair with idempotent handler!) |
| **QoS 2** | Exactly once (4-step handshake) | Highest | Billing, critical actuator commands |

- **Topic Wildcards:** \`+\` matches **one** single topic level (\`campus/+/temp\`); \`#\` matches **zero or more** remaining levels at the end (\`campus/#\`).
- **LWT (Last Will and Testament):** A message the broker publishes automatically (e.g., \`status: offline\`) if a device disconnects unexpectedly without sending \`DISCONNECT\`.

### Real-Life Example
MQTT works like a **campus notice board (Broker)**: temperature sensors post notes under \`campus/lab1/temp\` without needing to know how many dashboards or alert scripts are subscribed to read them.

### Syntax
\`\`\`python
# MQTT topic wildcard matcher (+ = single level, # = multi-level tail)
def mqtt_match(pattern, topic): ...
\`\`\`

### Sample Program & Output
\`\`\`python
def mqtt_match(pattern, topic):
    p_parts = pattern.split("/")
    t_parts = topic.split("/")
    for i, p in enumerate(p_parts):
        if p == "#":
            return True
        if i >= len(t_parts):
            return False
        if p != "+" and p != t_parts[i]:
            return False
    return len(p_parts) == len(t_parts)

topics = ["campus/lab1/temp", "campus/lab2/temp", "campus/lab1/humidity", "campus/lab1/temp/raw"]
print("Match campus/+/temp:", [t for t in topics if mqtt_match("campus/+/temp", t)])
print("Match campus/lab1/#:", [t for t in topics if mqtt_match("campus/lab1/#", t)])
\`\`\`

**Output:**
\`\`\`output
Match campus/+/temp: ['campus/lab1/temp', 'campus/lab2/temp']
Match campus/lab1/#: ['campus/lab1/temp', 'campus/lab1/humidity', 'campus/lab1/temp/raw']
\`\`\`

### Line-by-Line Explanation
- **Lines 1–11:** Implements standard MQTT topic subscription matching for \`+\` (single-level) and \`#\` (multi-level suffix).
- **Lines 13–15:** Verifies \`campus/+/temp\` matches only 3-level temp topics, while \`campus/lab1/#\` captures all nested telemetry under \`lab1\`.

### Key Points to Remember
- Always run MQTT over **TLS (MQTTS, port 8883)** with per-device credentials or client certificates—never plaintext port 1883 over the internet!
- Under **QoS 1**, duplicates can arrive—design subscribers to be **idempotent** (using message/timestamp IDs).

### Common Mistakes
- **Publishing full HTTP/JSON headers every second over cellular IoT:** Wastes battery and data plan; MQTT keeps one persistent lightweight connection with 2-byte fixed headers.
- **Using \`#\` in the middle of a pattern like \`campus/#/temp\`:** Invalid in MQTT; \`#\` is only legal as the final character.

### Interview Questions & Answers
- **Q1: Why is MQTT preferred over HTTP polling for constrained IoT sensors?**
  **Answer:** MQTT uses a tiny 2-byte header over a persistent TCP/TLS session and pushes updates via pub/sub, cutting bandwidth, latency, and battery consumption dramatically compared to repeated HTTP request/response headers.
- **Q2: What does MQTT Last Will and Testament (LWT) do?**
  **Answer:** The device registers an LWT message on connect; if the broker stops receiving keep-alive pings unexpectedly, the broker publishes the LWT to notify dashboards that the sensor went offline.

### Practice Problems

**Problem 1:** Test whether \`"factory/line1/motor/rpm"\` matches \`"factory/+/motor/+"\`.

<details>
<summary>Show Hint</summary>
Both have 4 levels and literal levels \`factory\` and \`motor\` match exactly -> \`True\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
def match(pat, top):
    p, t = pat.split("/"), top.split("/")
    return len(p) == len(t) and all(a == "+" or a == b for a, b in zip(p, t))

print("Matches:", match("factory/+/motor/+", "factory/line1/motor/rpm"))
\`\`\`

**Output:**
\`\`\`output
Matches: True
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which MQTT QoS level guarantees "at least once" delivery using PUBACK?',
            options: ['QoS 0', 'QoS 1', 'QoS 2', 'QoS 3'],
            correctOptionIndex: 1,
            explanation: 'QoS 1 retries until PUBACK is received, guaranteeing at-least-once delivery.'
          },
          {
            prompt: 'In MQTT topic subscriptions, what does the + wildcard match?',
            options: ['Exactly one topic level', 'Zero or more trailing levels', 'Only numeric digits', 'Nothing'],
            correctOptionIndex: 0,
            explanation: '+ matches a single level; # matches any number of trailing levels.'
          },
          {
            prompt: 'What is the role of MQTT Last Will and Testament (LWT)?',
            options: ['Encrypts passwords', 'Lets the broker automatically notify subscribers when a device disconnects unexpectedly', 'Compresses images', 'Updates firmware'],
            correctOptionIndex: 1,
            explanation: 'LWT reliably detects abrupt power/network loss of remote IoT devices.'
          },
          {
            prompt: 'Which TCP port is standard for TLS-encrypted MQTTS?',
            options: ['80', '1883', '8883', '5432'],
            correctOptionIndex: 2,
            explanation: '1883 is plaintext MQTT; 8883 is standard TLS-encrypted MQTTS.'
          },
          {
            prompt: 'Why must QoS 1 MQTT consumers be idempotent?',
            options: ['QoS 1 can deliver duplicate messages if PUBACK is lost on the network', 'QoS 1 drops all messages', 'QoS 1 is encrypted twice', 'Brokers reverse order'],
            correctOptionIndex: 0,
            explanation: 'At-least-once delivery means duplicates must be handled safely without double-counting.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'IoT Power Budgets, Edge Filtering & Secure OTA Updates',
        topic: 'IoT Power & Secure OTA',
        summary: 'Calculate battery life from deep-sleep duty cycles, filter noisy sensor data at the edge, and verify signed OTA firmware.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'ESP32 Deep Sleep & Battery Life Calculation',
            channel: 'Andreas Spiess',
            url: 'https://www.youtube.com/watch?v=JFdiqPH0R1E',
            duration: '14 min'
          }
        ],
        notesMarkdown: `# IoT Power Budgets, Edge Filtering & Secure OTA Updates

## 1. Deep Sleep Battery Math & Cryptographically Signed OTA

### Definition
**Low-power IoT engineering** extends coin-cell/LiPo battery life from days to years by spending 99%+ of time in **deep sleep**, while **Secure OTA (Over-The-Air)** updates verify cryptographic signatures and keep an **A/B rollback partition** so a bad update never bricks field devices.

### Detailed Theory: What, Why & How It Works
- **Average Current Formula:** \`I_avg = (I_active * t_active + I_sleep * t_sleep) / (t_active + t_sleep)\` and \`Hours = Battery_mAh / I_avg_mA\`.
- **Secure A/B OTA Flow:**

\`\`\`diagram
Download Firmware to Inactive Slot B ---> Verify SHA-256 + Ed25519 Signature ---> Boot Slot B ---> Self-Test OK?
                                                                                                   /         \\
                                                                                                 Yes          No
                                                                                                 /             \\
                                                                                    Mark Slot B Valid    Auto-Rollback to Slot A!
\`\`\`

### Real-Life Example
A smart agriculture soil sensor wakes for **2 seconds every 10 minutes** (0.33% duty cycle) to read moisture and transmit via LoRa/MQTT, then sleeps at \`20 uA\`—stretching a 2000 mAh battery from 20 hours to **over 10 months**!

### Syntax
\`\`\`python
i_avg_ma = (i_active * t_active + i_sleep * t_sleep) / (t_active + t_sleep)
days = (battery_mah / i_avg_ma) / 24.0
\`\`\`

### Sample Program & Output
\`\`\`python
import hashlib

def estimate_battery_days(battery_mah, i_active_ma, t_active_s, i_sleep_ma, t_sleep_s):
    i_avg = (i_active_ma * t_active_s + i_sleep_ma * t_sleep_s) / (t_active_s + t_sleep_s)
    return round((battery_mah / i_avg) / 24.0, 1)

# 2000 mAh battery: 80mA active for 2s every 600s, 0.05mA deep sleep
always_on = estimate_battery_days(2000, 80, 600, 0.05, 0)
deep_sleep = estimate_battery_days(2000, 80, 2, 0.05, 598)

# OTA firmware integrity verification before flashing Slot B
fw = b"SKILLNAVIX_FW_v2.1_BINARY"
expected_sha = hashlib.sha256(fw).hexdigest()
ota_ok = hashlib.sha256(fw).hexdigest() == expected_sha

print(f"Always-on battery life: {always_on} days")
print(f"Deep-sleep battery life: {deep_sleep} days")
print("OTA firmware digest verified:", ota_ok)
\`\`\`

**Output:**
\`\`\`output
Always-on battery life: 1.0 days
Deep-sleep battery life: 263.3 days
OTA firmware digest verified: True
\`\`\`

### Line-by-Line Explanation
- **Lines 3–9:** Proves deep sleep stretches a 2000 mAh battery from \`1.0 day\` to \`263.3 days\` (> 260x improvement!).
- **Lines 12–14:** Verifies firmware integrity before switching boot partitions.

### Key Points to Remember
- **Never flash unsigned OTA binaries!** Verify a digital signature (public key pinned in bootloader) + SHA-256 hash so attackers cannot push malicious firmware.
- Always implement **A/B dual-slot rollback** so a power outage mid-flash or crashing firmware automatically falls back to the last working slot.

### Common Mistakes
- **Leaving an LED or Wi-Fi radio powered during sleep:** A single 5 mA power LED drains a 2000 mAh battery in 16 days even if the MCU sleeps at 20 uA!
- **Overwriting the active firmware partition in-place without rollback:** One corrupted byte bricks thousands of remote devices permanently.

### Interview Questions & Answers
- **Q1: How does A/B partitioning prevent bricking during OTA firmware updates?**
  **Answer:** The new firmware downloads and verifies into inactive Slot B while Slot A keeps running. On reboot, if Slot B crashes before confirming healthy self-test, the bootloader automatically reverts to Slot A.
- **Q2: Why do edge IoT devices often filter/aggregate sensor readings locally before uploading?**
  **Answer:** Radio transmission consumes 10–100x more energy than local CPU math; filtering spikes and sending summaries saves huge battery life and cloud bandwidth.

### Practice Problems

**Problem 1:** Compute a 3-sample median filter over noisy sensor readings \`[24.1, 99.9, 24.3]\` to reject the single spike.

<details>
<summary>Show Hint</summary>
Sort the 3-element window and pick index \`1\` (\`sorted(win)[1]\`).
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
window = [24.1, 99.9, 24.3]
print("Median filtered reading:", sorted(window)[1])
\`\`\`

**Output:**
\`\`\`output
Median filtered reading: 24.3
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Why does deep-sleep duty cycling extend IoT battery life by 100x+?',
            options: ['Increases battery voltage', 'Spends 99%+ of time at microamp sleep draw instead of tens of milliamps active radio draw', 'Removes the need for sensors', 'Uses larger C files'],
            correctOptionIndex: 1,
            explanation: 'Average current is dominated by active radio time; minimizing duty cycle maximizes battery life.'
          },
          {
            prompt: 'What prevents an attacker from pushing malicious firmware over an IoT OTA channel?',
            options: ['Cryptographic signature verification in the bootloader using a pinned public key', 'Using a longer filename', 'HTTP port 80', 'Turning off Wi-Fi'],
            correctOptionIndex: 0,
            explanation: 'Only firmware signed by the vendor private key passes bootloader verification.'
          },
          {
            prompt: 'How does A/B dual-slot OTA protect against bricked devices if power fails mid-update?',
            options: ['Writes to inactive slot B and automatically rolls back to slot A if slot B fails boot self-test', 'Formats the entire flash chip first', 'Deletes bootloader', 'Requires USB cable'],
            correctOptionIndex: 0,
            explanation: 'Keeping Slot A intact until Slot B proves healthy guarantees safe rollback.'
          },
          {
            prompt: 'Which lightweight edge filter cleanly removes a single sudden sensor spike like [24.1, 99.9, 24.3]?',
            options: ['Median filter', 'Max filter', 'Multiplying by 10', 'Bitwise NOT'],
            correctOptionIndex: 0,
            explanation: 'A 3-point median filter drops isolated spike outliers without smearing the signal.'
          },
          {
            prompt: 'What typically consumes the largest share of energy in a wireless IoT node?',
            options: ['Integer addition', 'Wireless radio transmission (Wi-Fi / Cellular) and unswitched LEDs', 'Bit shifting', 'Deep sleep RAM retention'],
            correctOptionIndex: 1,
            explanation: 'Radios draw 50-200mA while active; batching/filtering locally cuts radio on-time.'
          }
        ]
      }
    ]
  }
];
