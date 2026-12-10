/* Faraday curriculum, part 2: units 6-11. */

/* ---------- Unit 6: Op-Amps ---------- */
L(6, "Meet the op-amp", [
  "An **operational amplifier** has two inputs, **non-inverting (+)** and **inverting (−)**, and one output. It amplifies the difference between the inputs by a huge gain, often 100,000 or more.",
  "Open loop that gain is far too large to use, so the output slams to the supply rails. Op-amps become useful when you add **negative feedback**: route some of the output back to the inverting input.",
  "With negative feedback, two **golden rules** let you analyse almost any circuit: (1) the inputs draw **no current**, and (2) the op-amp adjusts its output so that **V+ = V−**."
], [
  Q("Which input is the inverting input?", ["The + input", "The − input", "The output", "The supply"], 1, "The − input inverts the signal."),
  Q("With negative feedback, an ideal op-amp makes...", ["V+ equal to V−", "The output zero", "The gain infinite at the output", "Input current large"], 0, "It adjusts its output until the two inputs match."),
  Q("An ideal op-amp's inputs draw...", ["Large current", "Almost no current", "Exactly 1 mA", "AC only"], 1, "The input impedance is very high.")
], "Negative feedback makes V+ = V−, and no current enters the inputs.");

L(6, "Inverting amplifier", [
  "Connect the + input to ground. Feed the signal through **R_in** to the − input, and place **R_f** from the output back to the − input.",
  "Because V− is held at 0 V (the golden rule), the current through R_in is V_in / R_in and all of it passes through R_f. So **gain = −R_f / R_in**. With R_f = 10 kΩ and R_in = 1 kΩ, gain is **−10**: a 0.2 V input becomes −2 V.",
  "The minus sign means the output is **inverted**. The input resistance equals R_in, so choose it sensibly for your source."
], [
  Q("Gain of an inverting amplifier is...", ["1 + Rf/Rin", "−Rf/Rin", "Rin/Rf", "Rf × Rin"], 1, "Gain = −R_f / R_in."),
  Q("R_in = 2 kΩ, R_f = 20 kΩ. A +0.3 V input gives...", ["+3 V", "−3 V", "−0.03 V", "+0.3 V"], 1, "Gain −10 × 0.3 V = −3 V."),
  Q("In an inverting amp, the − input sits at about...", ["The supply voltage", "0 V (virtual ground)", "The input voltage", "The output voltage"], 1, "With + grounded, V− is forced to 0 V.")
], "Inverting amp: gain = −Rf / Rin, with a virtual ground at the − input.");

L(6, "Non-inverting amplifier", [
  "Feed the signal into the **+ input**. Make a divider from the output through **R_f** and **R_g** to ground, with its midpoint connected to the − input.",
  "The golden rules force the − input to equal V_in, so the divider gives **gain = 1 + R_f / R_g**. With R_f = 9 kΩ and R_g = 1 kΩ, gain is **10**, and the output keeps the same sign as the input.",
  "Because the signal enters the + input, input impedance is extremely high. That makes it great for weak sensors that cannot supply much current."
], [
  Q("Non-inverting gain is...", ["−Rf/Rg", "1 + Rf/Rg", "Rf/Rg", "Rg/Rf"], 1, "Gain = 1 + R_f / R_g."),
  Q("R_f = 19 kΩ, R_g = 1 kΩ. Gain is...", ["19", "20", "−19", "0.05"], 1, "1 + 19 = 20."),
  Q("A key advantage of a non-inverting amp is...", ["Very high input impedance", "It inverts the signal", "It needs no power", "It has gain below 1"], 0, "The signal drives the + input, which draws almost no current.")
], "Non-inverting amp: gain = 1 + Rf / Rg, with very high input impedance.");

L(6, "The voltage follower", [
  "Connect the output directly to the − input and the signal to the + input. This is a **voltage follower** (buffer) with gain exactly **1**.",
  "It looks pointless until you notice what changes: the input impedance is extremely high and the output impedance is very low. It copies a voltage from a source that can't supply current into a load that needs it.",
  "Use it to buffer a voltage divider or sensor before an ADC, so the load no longer disturbs the signal. This fixes the loading problem from the divider lesson."
], [
  Q("A voltage follower has a gain of...", ["0", "1", "10", "−1"], 1, "Output equals input."),
  Q("A follower is useful because it...", ["Amplifies signals 100×", "Isolates a weak source from a load", "Removes DC", "Inverts phase"], 1, "It buffers high impedance to low impedance."),
  Q("The output of a follower connects to...", ["The + input", "The − input", "Ground", "The supply"], 1, "100% negative feedback.")
], "A follower copies voltage with high input and low output impedance.");

L(6, "The comparator", [
  "Remove the feedback and an op-amp becomes a **comparator**: if V+ is above V− the output swings to the high rail, otherwise it swings to the low rail. It answers one question: is this signal above that threshold?",
  "Real comparators are noisy near the threshold, and the output chatters. Adding positive feedback creates **hysteresis** (a Schmitt trigger) with two thresholds, so noise no longer causes false toggling.",
  "Comparators turn analog levels into digital ones: light sensors, battery low-voltage alarms, zero-crossing detectors. Dedicated comparator chips are faster than op-amps and are used in practice."
], [
  Q("An op-amp used without feedback acts as...", ["An amplifier", "A comparator", "A filter", "A diode"], 1, "The output saturates at a rail depending on which input is higher."),
  Q("Hysteresis is added to...", ["Increase gain", "Prevent chatter from noise", "Reduce current", "Raise supply voltage"], 1, "Two thresholds stop noise from toggling the output."),
  Q("With V+ = 2.1 V and V− = 2.0 V, the output is...", ["Low rail", "High rail", "0 V exactly", "Unpredictable"], 1, "V+ is higher, so the output goes high.")
], "No feedback means a comparator. Add hysteresis to ignore noise.");

/* ---------- Unit 7: Digital Logic ---------- */
L(7, "Binary and hexadecimal", [
  "Digital systems use two levels, **0 and 1**, called bits. Each position in a binary number is a power of two: 1, 2, 4, 8, 16... So `1011` is 8 + 0 + 2 + 1 = **11**.",
  "Eight bits make a **byte**, with values 0 to 255. Writing long binary is tiresome, so we use **hexadecimal** (base 16, digits 0 to 9 then A to F). One hex digit is exactly four bits: `0xB` is `1011`, and `0xFF` is 255.",
  "N bits give 2ᴺ values. 10 bits give 1,024 values. 16 bits give 65,536. You will use this constantly with registers and ADCs."
], [
  Q("Binary 1010 equals decimal...", ["8", "10", "12", "5"], 1, "8 + 2 = 10."),
  Q("Hex 0xFF equals decimal...", ["15", "128", "255", "256"], 2, "15 × 16 + 15 = 255."),
  Q("How many values can 12 bits represent?", ["144", "1,024", "4,096", "65,536"], 2, "2¹² = 4,096.")
], "N bits give 2ᴺ values. One hex digit equals four bits.");

L(7, "Logic gates", [
  "**Logic gates** are the basic decision blocks. **AND** outputs 1 only if all inputs are 1. **OR** outputs 1 if any input is 1. **NOT** flips a bit.",
  "**NAND** and **NOR** are AND and OR followed by NOT. **XOR** outputs 1 when the inputs **differ**. NAND is special: you can build every other gate from NAND gates alone.",
  "Inside a chip, gates are built from MOSFET pairs (CMOS). A NOT gate is just one P-type and one N-type transistor, which is why modern logic uses so little power when idle."
], [
  Q("An AND gate outputs 1 when...", ["Any input is 1", "All inputs are 1", "Inputs differ", "All inputs are 0"], 1, "AND needs all inputs high."),
  Q("XOR of 1 and 1 is...", ["0", "1", "2", "Undefined"], 0, "XOR is 1 only when the inputs differ."),
  Q("Which gate can build every other gate?", ["AND", "OR", "NAND", "XOR"], 2, "NAND is functionally complete.")
], "AND, OR, NOT, XOR. NAND alone can build everything.");

L(7, "Boolean algebra", [
  "Boolean algebra lets you simplify logic on paper. Use `+` for OR, `·` for AND and an overbar for NOT. Basics: `A·0 = 0`, `A·1 = A`, `A+0 = A`, `A+1 = 1`, `A·A' = 0`.",
  "**De Morgan's laws** are the big ones: NOT(A AND B) = (NOT A) OR (NOT B), and NOT(A OR B) = (NOT A) AND (NOT B). They let you convert between AND and OR forms by inverting.",
  "Simplifying saves gates, power and delay. Example: `A·B + A·B'` = A·(B + B') = A·1 = **A**. Tools like Karnaugh maps do this visually for up to four inputs."
], [
  Q("De Morgan: NOT(A AND B) equals...", ["NOT A AND NOT B", "NOT A OR NOT B", "A OR B", "A XOR B"], 1, "Inverting an AND gives an OR of inverted inputs."),
  Q("A + 1 equals...", ["A", "0", "1", "NOT A"], 2, "Anything OR 1 is 1."),
  Q("Simplify A·B + A·B'.", ["B", "A", "A + B", "0"], 1, "A·(B + B') = A.")
], "De Morgan: invert the inputs, swap AND with OR, invert the output.");

L(7, "Latches and flip-flops", [
  "Gates alone have no memory. Feed outputs back to inputs and you get a **latch**, which holds one bit. A **flip-flop** is a latch that updates only on a **clock edge**.",
  "A **D flip-flop** copies its D input to output Q on each rising clock edge and holds it until the next edge. Eight of them in parallel make an 8-bit **register**, the working memory of a CPU.",
  "Flip-flops are what make digital systems **synchronous**: everything changes together on the clock tick, so signals have time to settle in between."
], [
  Q("A D flip-flop captures its input...", ["Continuously", "On the clock edge", "Only at power-on", "When D is zero"], 1, "It samples D at the active clock edge."),
  Q("A flip-flop stores...", ["One bit", "One byte", "One volt", "One hertz"], 0, "Each flip-flop holds a single bit."),
  Q("Why use a clock?", ["To save power", "To coordinate when state changes", "To amplify signals", "To clean power"], 1, "Everything changes together, so timing is predictable.")
], "Flip-flops remember one bit and update on the clock edge.");

L(7, "Counters and shift registers", [
  "Chain flip-flops and you get useful blocks. A **counter** increments on each clock pulse. An N-bit counter counts 0 to 2ᴺ − 1 and then wraps to zero.",
  "A **shift register** passes each bit to the next flip-flop on every clock. It converts **serial** data (one bit at a time) to **parallel** (many bits at once) and back. A 74HC595 chip gives a microcontroller 8 extra output pins using only 3 of its own.",
  "A counter fed by a known clock is a **timer**: a 1 MHz clock and a 16-bit counter overflow every 65.536 ms. This is exactly how microcontroller timers work."
], [
  Q("A 4-bit counter counts from 0 up to...", ["4", "8", "15", "16"], 2, "2⁴ − 1 = 15, then wraps to 0."),
  Q("A shift register can convert...", ["AC to DC", "Serial data to parallel", "Voltage to current", "Analog to digital"], 1, "It moves bits one position per clock."),
  Q("A 1 MHz clock drives a 16-bit counter. How long until overflow?", ["1 ms", "65.536 ms", "1 s", "65 s"], 1, "65,536 counts at 1 µs each = 65.536 ms.")
], "Counters count clock pulses. Shift registers convert serial and parallel.");

L(7, "Clocks, setup and hold", [
  "A digital circuit works only if each flip-flop's input is **stable** around the clock edge. **Setup time** is how long data must be steady before the edge. **Hold time** is how long it must stay steady after.",
  "Signals travel through logic gates, and each takes time. The **clock period** must be longer than the slowest path through the logic plus the setup time. That sets the maximum **clock frequency**.",
  "Violate setup or hold and a flip-flop can enter **metastability**: its output hovers between 0 and 1 for a while. That is why signals from asynchronous sources, like a button, pass through two flip-flops (a synchroniser) before being used."
], [
  Q("Setup time is the time data must be stable...", ["After the clock edge", "Before the clock edge", "During power-off", "Only at reset"], 1, "Data needs to arrive early enough."),
  Q("The slowest logic path limits...", ["Supply voltage", "Maximum clock frequency", "LED brightness", "Memory size"], 1, "The clock period must exceed that path delay plus setup."),
  Q("A synchroniser is used for...", ["Asynchronous inputs like buttons", "Increasing speed", "Reducing current", "Generating the clock"], 0, "It reduces the chance of metastability.")
], "Data must be stable around the clock edge. The slowest path caps the clock speed.");

/* ---------- Unit 8: Microcontrollers ---------- */
L(8, "What is a microcontroller?", [
  "A **microcontroller (MCU)** is a small computer on one chip: a CPU, flash memory for your program, RAM for variables, and **peripherals** that talk to the outside world, such as pins, timers, ADCs and serial ports.",
  "Unlike a laptop CPU, an MCU is designed to run one dedicated job, cheaply and with little power. Parts range from 8-bit chips costing cents to 32-bit ARM Cortex-M chips running at hundreds of MHz. Examples: the AVR in Arduino Uno, STM32, ESP32 and RP2040.",
  "Your program is stored in **flash**, which keeps its contents without power. Variables live in **RAM**, which is fast but forgets everything when power is removed. Many MCUs have just 2 KB to a few hundred KB of RAM, so memory is a constraint."
], [
  Q("Where is an MCU's program usually stored?", ["RAM", "Flash memory", "The ADC", "A hard drive"], 1, "Flash keeps the code when power is off."),
  Q("Peripherals on an MCU include...", ["Timers, ADC and serial ports", "Only the CPU", "A screen and keyboard", "A fan"], 0, "They connect the CPU to the outside world."),
  Q("RAM contents when power is removed...", ["Are kept forever", "Are lost", "Move to flash", "Become sound"], 1, "RAM is volatile.")
], "An MCU is a CPU, memory and peripherals on one chip.");

L(8, "GPIO pins", [
  "A **GPIO** (general-purpose input/output) pin can be configured as an input or an output. As an output it drives the pin to 0 V (low) or to the supply voltage such as 3.3 V (high). As an input it reads which of those levels is present.",
  "Pins have limits. A typical pin can supply only about **10 to 25 mA**, and the whole chip has a total current limit. Drive big loads through a transistor, as you learned earlier.",
  "Never apply more voltage than a pin tolerates. A 5 V signal on a 3.3 V-only pin can damage the chip, so use a **level shifter** or a voltage divider."
], [
  Q("An MCU pin set as an output can...", ["Only read levels", "Drive high or low", "Make AC", "Store data"], 1, "As an output it drives the pin."),
  Q("A typical GPIO can supply roughly...", ["10 to 25 mA", "1 to 5 A", "100 A", "Zero"], 0, "Pins deliver small currents only."),
  Q("A 5 V sensor output goes to a 3.3 V-only input. You should...", ["Connect directly", "Use a level shifter or divider", "Add a bigger LED", "Remove ground"], 1, "Otherwise you can exceed the pin's maximum rating.")
], "GPIO pins are inputs or outputs with small current limits.");

L(8, "Pull-ups and debouncing", [
  "A button connected between a pin and ground leaves the pin **floating** when open, so it picks up noise and reads random values. A **pull-up resistor** (typically 10 kΩ to the supply) sets the pin high when the button is open. Pressing it connects the pin to ground and reads low. Most MCUs have built-in pull-ups you can enable in software.",
  "Real switches **bounce**: the contacts rattle for a few milliseconds and generate many fast pulses for one press. Your code would count several presses.",
  "**Debounce** in software by ignoring changes for 10 to 50 ms after one is detected, or require a stable reading for several samples. In hardware, an RC filter and a Schmitt-trigger input do the same job."
], [
  Q("A pull-up resistor makes an open button read...", ["Low", "High", "Random", "Negative"], 1, "It pulls the pin up to the supply."),
  Q("Button bounce lasts about...", ["A few milliseconds", "10 seconds", "Several minutes", "Nanoseconds only"], 0, "Contacts chatter for roughly 1 to 20 ms."),
  Q("A floating input pin...", ["Reads reliably", "Reads random values from noise", "Reads exactly zero", "Burns the MCU"], 1, "With nothing driving it, it picks up noise.")
], "Pull-ups prevent floating inputs. Debounce buttons in code or hardware.");

L(8, "PWM", [
  "**Pulse-width modulation** switches a pin on and off quickly. The fraction of each period that it is high is the **duty cycle**. At 25% duty on a 5 V pin, the average voltage is **1.25 V**.",
  "A load that responds slowly, like an LED, a motor or an RC filter, sees only the average. That gives you analog-like control from a digital pin, and little energy is wasted in a switching transistor.",
  "Typical uses: dimming LEDs, setting motor speed, and driving servos (a 50 Hz signal with a 1 to 2 ms pulse sets the angle). Pick a PWM frequency well above what your eye or ear can detect, such as 20 kHz for audible motor whine."
], [
  Q("Duty cycle is...", ["The frequency", "The fraction of the period the signal is high", "The voltage", "The current"], 1, "Duty = high time / total period."),
  Q("5 V PWM at 40% duty gives an average of...", ["0.4 V", "2 V", "3 V", "5 V"], 1, "0.4 × 5 = 2 V."),
  Q("PWM is efficient because the transistor is...", ["Always half on", "Fully on or fully off", "Heated", "Broken"], 1, "A fully on or off switch dissipates little power.")
], "PWM: average voltage = duty cycle × supply voltage.", "pwm");

L(8, "ADC: reading analog values", [
  "An **ADC** converts a voltage into a number. An N-bit ADC splits its reference range into 2ᴺ steps. A 10-bit ADC with a 3.3 V reference has 1,024 steps, so each step (**1 LSB**) is 3.3 / 1024 ≈ **3.2 mV**.",
  "Reading: `voltage = reading × Vref / 2ᴺ`. A reading of 512 on that ADC means about 1.65 V. More bits give finer resolution, but noise usually limits you before the bits do.",
  "**Sample rate** matters too. The **Nyquist rule** says you must sample at more than twice the highest frequency in the signal, or you get aliasing. In practice, filter the input with an RC low-pass first, and sample faster than the bare minimum."
], [
  Q("A 12-bit ADC has how many steps?", ["1,024", "2,048", "4,096", "65,536"], 2, "2¹² = 4,096."),
  Q("10-bit ADC, 5 V reference. One LSB is about...", ["0.5 mV", "4.9 mV", "49 mV", "0.5 V"], 1, "5 / 1024 ≈ 4.88 mV."),
  Q("Nyquist says to sample at least...", ["The same as the signal", "Twice the highest signal frequency", "Half the signal frequency", "10 Hz"], 1, "Sampling below twice the highest frequency causes aliasing.")
], "ADC resolution = Vref / 2ᴺ. Sample at more than twice the signal's highest frequency.", "adc");

L(8, "Memory: flash, RAM and registers", [
  "An MCU has three kinds of memory. **Flash** holds your program and constant data. **RAM** holds variables, the heap and the stack. **Registers** inside the CPU and in the peripherals hold the values being worked on and the settings.",
  "The **stack** stores local variables and return addresses for function calls. **Deep recursion or large local arrays can overflow it** and silently corrupt other data. The **heap** is for dynamic allocation with `malloc`, which many embedded projects avoid because it fragments.",
  "Flash can be rewritten only a limited number of times (often 10,000 to 100,000 erase cycles), and an erase is done in blocks. **EEPROM** or a flash page is used for settings, but don't write it in a fast loop."
], [
  Q("Local variables in a function live on the...", ["Flash", "Stack", "ADC", "Clock"], 1, "They are allocated on the stack."),
  Q("Why do many embedded projects avoid malloc?", ["It's illegal", "Fragmentation and unpredictable behaviour", "It is too fast", "It needs a hard drive"], 1, "Heap fragmentation can cause late failures."),
  Q("Flash memory has a limit on...", ["Read speed only", "Erase/write cycles", "Colour", "Voltage drop"], 1, "Flash wears out after many erase cycles.")
], "Flash holds code, RAM holds variables and the stack. Watch your stack depth.");

/* ---------- Unit 9: Peripherals and Protocols ---------- */
L(9, "UART serial", [
  "**UART** is the simplest serial link: two wires, **TX** and **RX**, plus a shared ground. No clock line, so both sides must agree on the same **baud rate** in advance, such as 9600 or 115200 bits per second.",
  "A typical frame is **8N1**: one start bit (low), 8 data bits, no parity, one stop bit (high). That is 10 bits per byte, so 115200 baud moves about **11,520 bytes per second**.",
  "Cross the wires: your TX connects to the other device's RX. UART is used for debug logs, GPS modules, Bluetooth modules and talking to a PC through a USB-serial chip."
], [
  Q("Which lines does basic UART use?", ["SDA and SCL", "TX and RX (plus ground)", "MOSI and MISO", "CLK only"], 1, "Two data lines, one in each direction."),
  Q("In 8N1, how many bits make up one byte frame?", ["8", "9", "10", "11"], 2, "1 start + 8 data + 1 stop = 10."),
  Q("Two devices talk over UART. Their TX/RX should be...", ["TX to TX", "TX to RX", "RX to RX", "Both to ground"], 1, "Each transmitter feeds the other's receiver.")
], "UART: two wires, agreed baud rate, 10 bits per byte at 8N1.");

L(9, "I2C bus", [
  "**I2C** connects many chips with just two wires: **SDA** (data) and **SCL** (clock). One **controller** drives the clock, and each **target** has a 7-bit address. Sensors, displays and EEPROMs commonly use it.",
  "Both lines are **open-drain**: devices only pull them low, and **pull-up resistors** (about 4.7 kΩ) bring them high. Without pull-ups, I2C does not work. Standard speed is 100 kHz, with Fast mode at 400 kHz.",
  "A transaction starts with a START condition, then the address plus a read/write bit, then data bytes each followed by an **ACK**. Two devices with the same address on one bus will clash, so check your parts."
], [
  Q("I2C uses how many signal wires?", ["1", "2", "4", "8"], 1, "SDA and SCL."),
  Q("I2C needs pull-up resistors because...", ["Lines are open-drain", "It uses AC", "For decoration", "To reduce speed"], 0, "Devices can pull low but cannot drive high."),
  Q("How does the controller pick a device?", ["A chip-select line", "A 7-bit address", "The baud rate", "The temperature"], 1, "Every target answers to its own address.")
], "I2C: two wires, addressed devices, pull-ups required.");

L(9, "SPI bus", [
  "**SPI** uses four wires: **SCK** (clock), **MOSI** (controller out), **MISO** (controller in) and **CS** (chip select, one per device). It is **full duplex**, so data moves both ways on every clock.",
  "It is faster than I2C, with clocks from several MHz to tens of MHz, and simpler in protocol: no addresses, no ACK. The cost is more pins, since each device needs its own CS line.",
  "SPI is the choice for SD cards, displays, flash chips and fast ADCs. Check the device's **mode** (clock polarity and phase, modes 0 to 3) or you will read garbage."
], [
  Q("Which is NOT an SPI signal?", ["SCK", "MOSI", "SDA", "CS"], 2, "SDA belongs to I2C."),
  Q("SPI selects a device with...", ["An address", "A chip-select line", "A baud rate", "A pull-up"], 1, "Pulling a device's CS low enables it."),
  Q("Compared with I2C, SPI is usually...", ["Slower", "Faster but needs more pins", "Wireless", "Limited to one device"], 1, "Higher clock rates, more wires.")
], "SPI: four wires, fast, a chip-select per device.");

L(9, "Hardware timers", [
  "A **timer** is a counter driven by a clock (see the counter lesson). Software can read it, or let it trigger events when it reaches a value, without using the CPU.",
  "Set a prescaler to divide the clock, and a compare value to set the period. With a 16 MHz clock, a prescaler of 64 gives 250 kHz, and counting to 250 gives a **1 ms tick**. The timer interrupt then fires every millisecond.",
  "Timers also generate **PWM**, measure pulse widths (input capture) and count external events. Accurate timing should come from hardware timers, not from `delay()` loops that waste the CPU."
], [
  Q("A timer is essentially...", ["A counter driven by a clock", "A kind of memory", "A voltage regulator", "A resistor"], 0, "It counts clock pulses."),
  Q("A prescaler...", ["Divides the clock", "Doubles voltage", "Resets the CPU", "Stores a program"], 0, "It slows the count rate."),
  Q("Why prefer hardware timers over delay loops?", ["They free the CPU and are accurate", "They use more power", "They are slower", "They need a PC"], 0, "The CPU can do other work meanwhile.")
], "Timers count clock ticks to make periodic events, PWM and measurements.");

L(9, "Interrupts", [
  "Polling asks a pin or flag again and again. An **interrupt** lets the hardware tap the CPU on the shoulder: the CPU pauses its current code, runs an **interrupt service routine (ISR)**, and then resumes exactly where it left off.",
  "Interrupt sources include a pin change, a timer overflow, a received UART byte and an ADC conversion complete. Each has a **priority**, and on ARM Cortex-M the NVIC decides which one runs first.",
  "Keep ISRs **short and fast**: set a flag, copy a byte, then leave. Don't call slow functions, print text or wait inside one. Variables shared with the main code must be marked `volatile`."
], [
  Q("An interrupt service routine should be...", ["Long and complex", "Short and fast", "Full of delays", "Never used"], 1, "Do minimal work and return."),
  Q("After an ISR finishes, the CPU...", ["Restarts", "Resumes where it was interrupted", "Halts", "Erases RAM"], 1, "Context is saved and restored."),
  Q("A variable shared between an ISR and main code should be...", ["Global and volatile", "A float", "Deleted", "In flash"], 0, "volatile stops the compiler caching a stale value.")
], "Interrupts react to events immediately. Keep ISRs tiny.");

L(9, "DMA", [
  "**DMA (direct memory access)** is a helper that moves data between peripherals and memory without the CPU copying every byte. You set a source, a destination and a count, then start it.",
  "Example: an ADC samples at 100 kHz. Without DMA, the CPU takes 100,000 interrupts a second. With DMA, samples go straight into a buffer and the CPU is interrupted only when the buffer is half full or full.",
  "Use DMA for ADC streaming, audio, SPI displays and fast UART. A common pattern is **double buffering**: while DMA fills one half, your code processes the other half."
], [
  Q("DMA moves data...", ["Using the CPU for every byte", "Without CPU involvement per byte", "Only on PCs", "Only to LEDs"], 1, "The DMA controller does the transfers."),
  Q("A main benefit of DMA is...", ["Lower CPU load", "Higher voltage", "More flash", "Lower resistance"], 0, "The CPU is free for other tasks."),
  Q("Double buffering means...", ["Two CPUs", "DMA fills one half while code processes the other", "Doubling voltage", "Two clocks"], 1, "Processing and filling happen in parallel.")
], "DMA moves data in the background so the CPU can do real work.");

/* ---------- Unit 10: Embedded Software ---------- */
L(10, "Memory-mapped registers", [
  "On an MCU every peripheral is controlled through **registers**, which look like memory locations. Writing to a specific address changes a pin or starts a timer. This is **memory-mapped I/O**.",
  "In C you access one through a pointer to a fixed address: `#define GPIOA_ODR (*(volatile uint32_t*)0x48000014)`. Then `GPIOA_ODR = 1;` writes the output register. Vendors supply headers with these names already defined.",
  "The word **volatile** matters. It tells the compiler the value can change on its own (hardware changes it), so it must really read or write each time. Without it, the optimiser may remove or merge your accesses."
], [
  Q("Memory-mapped I/O means peripherals are accessed...", ["Through special assembly only", "As if they were memory addresses", "Only by Wi-Fi", "By the ADC"], 1, "Registers appear at fixed addresses."),
  Q("The keyword volatile tells the compiler...", ["The variable is constant", "The value can change outside the code's control", "To delete the variable", "To use flash"], 1, "It forces real reads and writes."),
  Q("Writing to a register at a fixed address usually...", ["Does nothing", "Controls hardware", "Erases flash", "Slows the clock"], 1, "That is how you configure peripherals.")
], "Registers are hardware controls at fixed addresses. Mark them volatile.");

L(10, "Bit manipulation", [
  "Registers pack many settings into single bits, so you need four C tools: **set** a bit with `reg |= (1 << n)`, **clear** it with `reg &= ~(1 << n)`, **toggle** it with `reg ^= (1 << n)`, and **test** it with `reg & (1 << n)`.",
  "Example: to turn on bit 5 without touching the others, `PORT |= (1 << 5);`. To turn it off, `PORT &= ~(1 << 5);`. Never write `PORT = (1 << 5)` unless you want to wipe every other bit.",
  "Shifts multiply and divide by powers of two: `x << 3` is x × 8. Masks pick fields out: `(reg >> 4) & 0x0F` extracts a 4-bit field starting at bit 4."
], [
  Q("Which sets bit 3 and leaves others alone?", ["reg = 1 << 3", "reg |= (1 << 3)", "reg &= (1 << 3)", "reg ^= 3"], 1, "OR with a mask sets only that bit."),
  Q("Which clears bit 2?", ["reg |= (1 << 2)", "reg &= ~(1 << 2)", "reg ^= 2", "reg = 2"], 1, "AND with an inverted mask clears it."),
  Q("x << 3 is the same as...", ["x + 3", "x × 3", "x × 8", "x / 8"], 2, "Each left shift doubles: 2³ = 8.")
], "Set with OR, clear with AND-NOT, toggle with XOR, test with AND.");

L(10, "Writing good ISRs", [
  "An ISR steals the CPU from whatever was running, so every microsecond inside it is a microsecond everything else waits. A good ISR **clears the interrupt flag, does the minimum work and exits**.",
  "Pattern: the ISR reads the UART byte, stores it in a **ring buffer** and sets a flag. The main loop (or an RTOS task) later processes the data. Never block, use `printf`, or run long loops in an ISR.",
  "Shared data hazards: a 32-bit value on an 8-bit MCU is read in several steps, and an interrupt in the middle can corrupt it. Briefly **disable interrupts** around such reads, or use atomic types. Also keep ISRs from calling functions that aren't safe for interrupts."
], [
  Q("The best way to process a received UART byte in an ISR is...", ["Print it with printf", "Store it in a buffer and set a flag", "Wait for the next byte", "Run a long calculation"], 1, "Defer the heavy work."),
  Q("Why can reading a multi-byte shared variable go wrong?", ["The ISR may change it mid-read", "Flash is full", "The clock stops", "Bytes cannot be read"], 0, "The value could change between byte reads."),
  Q("A ring buffer is useful to...", ["Hold data between an ISR and main code", "Increase voltage", "Replace the CPU", "Make LEDs blink"], 0, "It decouples a fast producer from a slower consumer.")
], "ISR: clear the flag, do the minimum, get out.");

L(10, "State machines", [
  "A **finite state machine (FSM)** describes behaviour as a set of **states** and the **events** that move between them. It turns tangled if-else code into something predictable.",
  "Example: a traffic light is states RED, GREEN, YELLOW. A timer event moves RED to GREEN, GREEN to YELLOW, YELLOW to RED. In C, use `enum State {RED, GREEN, YELLOW}` and a `switch(state)` that handles each case.",
  "State machines make button handling, protocols and motor control easy to reason about and test. Draw the diagram first, covering every state with every event, including the unexpected ones."
], [
  Q("An FSM is made of...", ["States and transitions", "Only variables", "Resistors", "Loops only"], 0, "States connected by event-driven transitions."),
  Q("In C, a state machine is often written as...", ["A switch on an enum", "A huge array", "Assembly only", "A comment"], 0, "Each case handles one state."),
  Q("A well-designed FSM handles unexpected events by...", ["Ignoring that they exist", "Defining what each state does for every event", "Crashing", "Rebooting always"], 1, "Complete coverage avoids undefined behaviour.")
], "State machines make behaviour explicit: states, events, transitions.");

L(10, "Low-power design", [
  "Battery products live or die by **power**. An MCU's consumption scales with clock speed and voltage, so run slower and at a lower voltage when you can. Dynamic power is roughly proportional to C × V² × f.",
  "The biggest saver is **sleep**. Most MCUs have modes from light sleep (CPU stopped, wakes in microseconds) to deep sleep (almost everything off, microamps of current). The device **wakes on an interrupt** from a timer, pin or sensor.",
  "Example: a sensor that wakes for 10 ms every 10 s at 10 mA and sleeps at 5 µA averages roughly 10 µA + 5 µA = **about 15 µA**, so a 220 mAh coin cell could last more than a year. Measure with a real current meter, as leakage in pull-ups and LEDs often dominates."
], [
  Q("The best way to cut average MCU power is usually...", ["Run the CPU flat out always", "Sleep as much as possible and wake on events", "Add LEDs", "Increase supply voltage"], 1, "Time spent asleep dominates the average."),
  Q("Dynamic power scales with V² and...", ["Frequency", "Colour", "Resistance only", "Temperature only"], 0, "P ≈ C × V² × f."),
  Q("A deep-sleeping MCU wakes through...", ["An interrupt such as a timer or pin", "A reset only", "Nothing", "The ADC input only"], 0, "Wake sources are interrupts.")
], "Sleep most of the time, wake on interrupts, and measure real current.");

/* ---------- Unit 11: RTOS ---------- */
L(11, "Why an RTOS?", [
  "Small projects work with a **super loop**: one `while(1)` that calls each job in turn, plus interrupts. It breaks down when jobs take unpredictable time. A long task, like writing to flash, delays the button check.",
  "A **real-time operating system (RTOS)** lets you split the program into independent **tasks** that look like they run at the same time. The RTOS **scheduler** decides which one gets the CPU, so urgent work can interrupt less urgent work.",
  "**Real-time** does not mean fast. It means **predictable**: a response always arrives before its **deadline**. A hard real-time system (airbag) must never miss; a soft one (video) may drop occasional frames. Popular options: FreeRTOS, Zephyr, ThreadX and RTX."
], [
  Q("'Real-time' mostly means...", ["As fast as possible", "Meeting deadlines predictably", "Using a clock chip", "Wireless"], 1, "Correct behaviour depends on timing deadlines."),
  Q("An RTOS lets you organise a program as...", ["One giant loop", "Independent tasks scheduled by priority", "Only interrupts", "Assembly only"], 1, "The scheduler shares the CPU between tasks."),
  Q("An airbag controller is an example of...", ["Soft real-time", "Hard real-time", "No timing needs", "Batch processing"], 1, "Missing the deadline is a failure.")
], "An RTOS gives you tasks and a scheduler for predictable timing.");

L(11, "Tasks", [
  "A **task** (or thread) is a function with its own infinite loop and its own **stack**. Typical examples: ReadSensors, UpdateDisplay, HandleNetwork. In FreeRTOS: `xTaskCreate(vSensorTask, \"sensor\", 256, NULL, 2, NULL);`.",
  "Each task has a **state**: **Running** (using the CPU), **Ready** (could run, waiting for its turn), **Blocked** (waiting for time or an event), or **Suspended**. Only one task runs per core at a time.",
  "A task must **block** somewhere, such as with a delay or a queue wait. A task that spins without blocking will starve all lower-priority tasks. Stacks are in RAM and are a limited resource, so size them with care."
], [
  Q("Each RTOS task has its own...", ["Stack", "CPU core always", "Flash chip", "Clock"], 0, "A separate stack holds its local data and call history."),
  Q("A task waiting for a delay to end is in which state?", ["Running", "Ready", "Blocked", "Deleted"], 2, "It is blocked until the event occurs."),
  Q("A high-priority task that never blocks will...", ["Share time fairly", "Starve lower-priority tasks", "Stop itself", "Free memory"], 1, "Lower-priority tasks never get the CPU.")
], "Tasks are loops with their own stacks. They must block to let others run.");

L(11, "The scheduler and preemption", [
  "The scheduler picks the **highest-priority Ready task**. In a **preemptive** kernel, if a higher-priority task becomes ready (say, an interrupt unblocks it), the running task is **preempted** immediately and it resumes later.",
  "A **context switch** saves the CPU registers of the old task and loads those of the new one. It takes microseconds, which is overhead, so don't create tasks you don't need. Tasks of **equal priority** typically take turns by **time slicing** each tick.",
  "Priority choice is a design decision. A common rule, **rate-monotonic scheduling**, gives the highest priority to the task that runs most often. Fast, short jobs get high priorities; slow, long jobs get low ones."
], [
  Q("In a preemptive RTOS, a higher-priority task that becomes ready...", ["Waits until the current task finishes", "Immediately takes the CPU", "Is deleted", "Runs on the ADC"], 1, "The scheduler preempts the lower-priority task."),
  Q("A context switch is...", ["Saving one task's CPU state and loading another's", "A power mode", "A kind of interrupt pin", "A memory chip"], 0, "The RTOS swaps registers and stack pointer."),
  Q("Rate-monotonic scheduling gives highest priority to...", ["The slowest task", "The task with the shortest period", "The biggest task", "The newest task"], 1, "Tasks that run more often are more urgent.")
], "The scheduler always runs the highest-priority ready task.");

L(11, "The tick and delays", [
  "The RTOS keeps time with a periodic **tick interrupt**, typically every **1 ms** (1 kHz). On each tick the kernel updates its clock, wakes tasks whose delay expired, and may switch tasks.",
  "To pause a task use `vTaskDelay(pdMS_TO_TICKS(100))`, which **blocks** the task so others run. Never use a busy `for` loop to wait: it burns the CPU and starves others. For a steady period use `vTaskDelayUntil`, which compensates for the time your code took.",
  "Resolution equals the tick period: with a 1 ms tick you can't sleep for 0.3 ms. Raising the tick rate improves timing but adds overhead; many low-power RTOSes use a **tickless** mode that sleeps through idle periods."
], [
  Q("A typical RTOS tick period is...", ["1 ms", "1 µs", "1 hour", "1 second only"], 0, "1 kHz is a common default."),
  Q("To wait 100 ms in a task you should...", ["Spin in a for loop", "Call a blocking delay", "Disable the scheduler", "Reset the MCU"], 1, "A blocking delay frees the CPU."),
  Q("Why use vTaskDelayUntil?", ["For a fixed period regardless of task run time", "To save RAM", "To stop the tick", "To raise voltage"], 0, "It schedules from an absolute wake time.")
], "Block with delays, never busy-wait. Resolution equals the tick.");

L(11, "Queues", [
  "Tasks need to talk to each other. A **queue** is a thread-safe FIFO buffer: one task **sends** items and another **receives** them. The RTOS handles the locking for you.",
  "A receiving task usually **blocks** on `xQueueReceive` with a timeout. It uses no CPU while empty, and wakes as soon as data arrives. A sender on a full queue can block too, which gives you natural **flow control**.",
  "A classic pattern: an ISR reads a sensor and pushes a sample into a queue with `xQueueSendFromISR`, and a processing task wakes up to handle it. Only use the **FromISR** variants inside interrupts."
], [
  Q("A queue is...", ["A thread-safe FIFO between tasks", "A kind of resistor", "A timer", "A sleep mode"], 0, "First in, first out buffer."),
  Q("A task waiting on an empty queue is...", ["Using 100% CPU", "Blocked and using no CPU", "Deleted", "Higher priority"], 1, "It sleeps until data arrives."),
  Q("Inside an ISR you should call...", ["The normal send function", "The FromISR variant", "vTaskDelay", "printf"], 1, "ISR-safe APIs never block.")
], "Queues pass data safely between tasks and ISRs.");

L(11, "Semaphores", [
  "A **semaphore** is a signalling tool. A **binary semaphore** is like a flag: an ISR **gives** it, and a task blocked on **take** wakes at once. This is the standard way to defer work from an ISR to a task.",
  "A **counting semaphore** holds a number. Each give adds one and each take removes one. Use it to count events, so none are lost when several arrive before the task runs, or to manage a pool of identical resources.",
  "Semaphores are about **signalling**, not ownership. The task that takes does not need to be the one that gives. For protecting a resource, use a mutex (next lesson), which has extra safety features."
], [
  Q("A binary semaphore is commonly used to...", ["Signal a task from an ISR", "Store large data", "Raise voltage", "Divide clocks"], 0, "The ISR gives it and a task takes it."),
  Q("A counting semaphore can...", ["Count several pending events", "Only be 0 or 1", "Replace the CPU", "Run tasks"], 0, "Its count tracks how many events happened."),
  Q("Semaphores differ from mutexes because they...", ["Signal without ownership", "Need no RAM", "Run faster than ISRs", "Only work in C++"], 0, "Any task can give, and ownership is not tracked.")
], "Semaphores signal events. Counting versions remember how many.");

L(11, "Mutexes and priority inversion", [
  "When two tasks share a resource, like an I2C bus or a global buffer, they can corrupt it. A **mutex** gives **mutual exclusion**: a task **takes** it before using the resource and **gives** it back after. Others that try to take it block.",
  "**Priority inversion**: a low-priority task L holds a mutex. A high-priority task H wants it and blocks. A medium-priority task M preempts L, so L never finishes and H waits behind M. The **Mars Pathfinder** probe famously reset itself in 1997 due to this.",
  "The fix is **priority inheritance**: while L holds the mutex that H wants, the RTOS temporarily raises L to H's priority so it finishes quickly. FreeRTOS mutexes do this. Plain binary semaphores do not, so use mutexes for protecting resources."
], [
  Q("A mutex is used to...", ["Signal an ISR", "Give one task at a time exclusive access", "Count events", "Set the tick"], 1, "It enforces mutual exclusion."),
  Q("Priority inversion happens when...", ["A high-priority task is delayed by a lower-priority one holding a resource", "Two tasks have the same name", "The tick stops", "RAM is full"], 0, "A medium-priority task can prolong the delay."),
  Q("Priority inheritance fixes it by...", ["Deleting the mutex", "Temporarily boosting the holder's priority", "Disabling interrupts forever", "Lowering the tick rate"], 1, "The holder runs fast and releases the resource.")
], "Protect shared resources with mutexes. Use priority inheritance to avoid inversion.");

L(11, "Deadlock and good design", [
  "**Deadlock** occurs when tasks wait on each other forever. Task A holds mutex 1 and wants mutex 2, while task B holds mutex 2 and wants mutex 1. Neither can proceed.",
  "Prevent it by always acquiring locks in the **same order**, holding them for the **shortest** time, avoiding calls that block while holding a lock, and using **timeouts** when taking so you can detect and recover.",
  "Good RTOS design checklist: **few** tasks with clear jobs, ISRs that only signal, priorities set by deadline, **stack sizes checked** at runtime (high-water-mark tools), no busy waits, and a **watchdog** timer to reset the system if a task hangs. Measure worst-case timing, don't guess."
], [
  Q("Deadlock is...", ["Tasks waiting for each other indefinitely", "A fast task", "A low-power mode", "An ADC error"], 0, "A circular wait that never resolves."),
  Q("A reliable way to avoid deadlock is to...", ["Acquire locks in a consistent order", "Use random priorities", "Disable the scheduler", "Add more tasks"], 0, "A fixed order breaks circular waits."),
  Q("A watchdog timer...", ["Resets the system if software stops responding", "Speeds the clock", "Stores data", "Dims LEDs"], 0, "Software must keep 'feeding' it, or it resets the MCU.")
], "Lock in a fixed order, keep critical sections short and add a watchdog.");

L(11, "Putting it together", [
  "Design a battery sensor node. **Task 1**, SensorTask (priority 3), wakes every second, reads a sensor over I2C using a mutex, and sends the reading to a queue. **Task 2**, LoggerTask (priority 2), receives readings and writes them to flash. **Task 3**, RadioTask (priority 1), sends batches over a radio.",
  "A **button ISR** gives a semaphore to wake a ConfigTask. A **timer tick** drives delays. The **idle task** puts the MCU into sleep when everything is blocked, which is how an RTOS saves power. A **watchdog** is fed only if all tasks check in.",
  "You have now travelled from electrons and Ohm's Law, through transistors, logic and microcontrollers, to a scheduler deciding which task runs. Next steps: build a real project on a dev board such as an STM32 or ESP32, read a datasheet end to end, and run FreeRTOS or Zephyr with an oscilloscope on your pins."
], [
  Q("In the sensor node, why does SensorTask use a mutex around the I2C bus?", ["To prevent two tasks using the bus at once", "To make it faster", "To raise voltage", "To avoid the tick"], 0, "The bus is a shared resource."),
  Q("What does the idle task do in a low-power design?", ["Puts the MCU to sleep", "Raises priority", "Erases flash", "Stops the tick forever"], 0, "When no task is ready, sleep saves energy."),
  Q("The button ISR should mostly...", ["Give a semaphore and exit", "Run the whole configuration", "Wait for release", "Delete tasks"], 0, "Keep it short and defer to a task.")
], "Tasks, queues, semaphores, mutexes, sleep and a watchdog form a complete RTOS design.");
