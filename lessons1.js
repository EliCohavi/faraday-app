/* Faraday curriculum, part 1: units 1-5. Text supports **bold** and `code`. */
const UNITS = [
  { id: 1, name: "Electricity Basics", blurb: "Current, voltage, resistance and the one law that ties them together.", level: "Foundations" },
  { id: 2, name: "Circuit Laws", blurb: "Series, parallel, Kirchhoff and the voltage divider.", level: "Foundations" },
  { id: 3, name: "Analysis and Measurement", blurb: "Use a multimeter and simplify circuits like an engineer.", level: "Foundations" },
  { id: 4, name: "Capacitors, Inductors and AC", blurb: "Components that store energy, and signals that change with time.", level: "Core" },
  { id: 5, name: "Diodes and Transistors", blurb: "One-way valves and electronic switches.", level: "Core" },
  { id: 6, name: "Op-Amps", blurb: "The analog building block behind amplifiers and sensors.", level: "Core" },
  { id: 7, name: "Digital Logic", blurb: "Bits, gates, flip-flops and clocks.", level: "Digital" },
  { id: 8, name: "Microcontrollers", blurb: "GPIO, PWM, ADC and the tiny computer inside every gadget.", level: "Embedded" },
  { id: 9, name: "Peripherals and Protocols", blurb: "UART, I2C, SPI, timers, interrupts and DMA.", level: "Embedded" },
  { id: 10, name: "Embedded Software", blurb: "Registers, bit tricks, ISRs and state machines.", level: "Embedded" },
  { id: 11, name: "RTOS", blurb: "Tasks, schedulers, queues, mutexes and real-time design.", level: "Real-time" }
];

const LESSONS = [];
const Q = (q, o, a, e) => ({ q, o, a, e });
const L = (unit, title, cards, quiz, key, viz) => LESSONS.push({ unit, title, cards, quiz, key, viz: viz || null });

/* ---------- Unit 1: Electricity Basics ---------- */
L(1, "What is current?", [
  "Everything in electronics starts with charge. Electrons carry a tiny negative charge, and when many of them drift the same way through a wire, that flow is **current**.",
  "Current is measured in **amperes (A)**. One ampere is about 6.24 quintillion electrons passing a point every second. A phone charger delivers 1 to 3 A. A small LED needs only about 0.01 A, which is 10 mA.",
  "By convention we draw current flowing from **+ to −**, the opposite way the electrons actually move. This was decided before electrons were discovered and it stuck. It is called **conventional current**, and every schematic uses it."
], [
  Q("What is the unit of electric current?", ["Volt", "Ampere", "Ohm", "Watt"], 1, "Current is measured in amperes, often shortened to amps."),
  Q("In a schematic, conventional current flows from...", ["Negative to positive", "Positive to negative", "Ground to ground", "Left to right"], 1, "Conventional current is drawn from + to −, opposite to electron motion."),
  Q("An LED draws 10 mA. In amperes that is...", ["0.1 A", "0.01 A", "0.001 A", "10 A"], 1, "milli means one thousandth: 10 mA = 0.010 A.")
], "Current is the flow of charge, measured in amperes and drawn from + to −.");

L(1, "What is voltage?", [
  "**Voltage** is the push that moves charge. Technically it is energy per unit of charge: one **volt** is one joule of energy for each coulomb of charge.",
  "Voltage is always measured **between two points**. When we say a battery is 9 V, we mean the positive terminal sits 9 V above the negative one. A point we pick as the reference is called **ground**, and we call it 0 V.",
  "Use the water analogy. Voltage is like water pressure, current is like flow rate, and a wire is like a pipe. A tall water tower gives high pressure even when no water is flowing, just as a battery has voltage even with nothing connected."
], [
  Q("Voltage is measured...", ["At a single point only", "Between two points", "Only inside wires", "In amperes"], 1, "Voltage is a difference in potential between two points."),
  Q("In the water analogy, voltage corresponds to...", ["Pipe length", "Flow rate", "Water pressure", "Water temperature"], 2, "Pressure pushes the water, as voltage pushes the charge."),
  Q("A battery sits on a shelf with nothing connected. It has...", ["Voltage but no current", "Current but no voltage", "Neither", "Both"], 0, "Voltage exists across the terminals. Current only flows when a path is connected.")
], "Voltage is the push between two points. Current flows because of it.");

L(1, "Resistance and resistors", [
  "**Resistance** opposes current. It is measured in **ohms (Ω)**. A long, thin wire has more resistance than a short, thick one, and copper has far less than rubber.",
  "A **resistor** is a part made to have an exact resistance. Engineers use resistors to limit current, divide voltages and set timing. You will see values like 330 Ω, 4.7 kΩ (4,700 Ω) and 1 MΩ (1,000,000 Ω).",
  "Through-hole resistors carry **colour bands**. Read the first two bands as digits and the third as a multiplier. **Brown-Black-Red** means 1, 0, ×100, so it is **1 kΩ**."
], [
  Q("What is the unit of resistance?", ["Ohm", "Farad", "Henry", "Joule"], 0, "Resistance is measured in ohms, written Ω."),
  Q("A resistor is banded Brown, Black, Red. Its value is...", ["100 Ω", "1 kΩ", "10 kΩ", "102 Ω"], 1, "Brown=1, Black=0, Red=×100, so 10 × 100 = 1,000 Ω."),
  Q("4.7 kΩ equals...", ["47 Ω", "470 Ω", "4,700 Ω", "47,000 Ω"], 2, "kilo means a thousand: 4.7 × 1,000 = 4,700 Ω.")
], "Resistance, in ohms, limits current. Resistors let you control it on purpose.");

L(1, "Ohm's Law", [
  "Ohm's Law links the three basics: **V = I × R**. Voltage equals current times resistance. Rearranged: **I = V / R** and **R = V / I**.",
  "Example: a 9 V battery across a 450 Ω resistor gives I = 9 / 450 = 0.02 A, which is **20 mA**. Double the resistance and the current halves. Double the voltage and the current doubles.",
  "Try it yourself below. Move the sliders and watch current and power change. Notice that more resistance always means less current for the same voltage."
], [
  Q("What current flows when 12 V is applied across 600 Ω?", ["2 mA", "20 mA", "200 mA", "7.2 A"], 1, "I = V / R = 12 / 600 = 0.02 A = 20 mA."),
  Q("Voltage stays fixed and resistance doubles. Current...", ["Doubles", "Halves", "Stays the same", "Becomes zero"], 1, "I = V / R, so doubling R halves I."),
  Q("A resistor drops 5 V while 10 mA flows through it. Its resistance is...", ["50 Ω", "500 Ω", "5 kΩ", "50 kΩ"], 1, "R = V / I = 5 / 0.01 = 500 Ω.")
], "V = I × R. Know any two and you can find the third.", "ohm");

L(1, "Electrical power", [
  "**Power** is how fast energy is used, measured in **watts (W)**. For any part, **P = V × I**. A 5 V supply delivering 0.5 A is providing 2.5 W.",
  "Combine this with Ohm's Law and you get two more forms: **P = I² × R** and **P = V² / R**. These tell you how much heat a resistor makes. Example: 5 V across 100 Ω gives P = 25 / 100 = **0.25 W**.",
  "Parts have a power rating. A common resistor is rated ¼ W. At exactly 0.25 W it is at its limit and gets hot, so engineers leave a safety margin and pick a ½ W or 1 W part."
], [
  Q("A device runs on 12 V and draws 2 A. Its power is...", ["6 W", "14 W", "24 W", "0.17 W"], 2, "P = V × I = 12 × 2 = 24 W."),
  Q("5 V is placed across a 50 Ω resistor. Power dissipated is...", ["0.1 W", "0.5 W", "2.5 W", "250 W"], 1, "P = V² / R = 25 / 50 = 0.5 W."),
  Q("A ¼ W resistor must dissipate 0.5 W. What happens?", ["Nothing, it is fine", "It overheats and may fail", "It becomes a capacitor", "Resistance drops to zero"], 1, "Exceeding the rating makes it overheat and possibly burn out.")
], "P = V × I. Power ends up as heat, so check the rating of every part.");

/* ---------- Unit 2: Circuit Laws ---------- */
L(2, "Resistors in series", [
  "Parts are in **series** when they share one single path, so the same current flows through all of them.",
  "Series resistances simply add: **R_total = R1 + R2 + R3**. A 100 Ω and a 220 Ω in series make 320 Ω. The total is always bigger than the biggest single resistor.",
  "The supply voltage is shared among them in proportion to resistance. Bigger resistor, bigger voltage drop. That idea becomes the voltage divider in a few lessons."
], [
  Q("Three resistors of 1 kΩ, 2 kΩ and 3 kΩ are in series. Total is...", ["0.55 kΩ", "2 kΩ", "6 kΩ", "1 kΩ"], 2, "Series resistances add: 1 + 2 + 3 = 6 kΩ."),
  Q("In a series circuit, what is the same through every part?", ["Voltage", "Current", "Power", "Resistance"], 1, "A single path means identical current in every part."),
  Q("10 V is applied to 100 Ω and 400 Ω in series. Current is...", ["20 mA", "50 mA", "100 mA", "10 mA"], 0, "R_total = 500 Ω, I = 10 / 500 = 20 mA.")
], "Series: same current, resistances add.");

L(2, "Resistors in parallel", [
  "Parts are in **parallel** when they connect across the same two points, so they all see the **same voltage**. Current splits between the branches.",
  "The formula is **1 / R_total = 1/R1 + 1/R2 + ...**. For exactly two resistors it simplifies to **R_total = (R1 × R2) / (R1 + R2)**. Two equal resistors in parallel give half the value.",
  "Adding a parallel path always makes total resistance **smaller** than the smallest branch, because you have given the current another route. Your home outlets are in parallel, so each appliance gets the full mains voltage."
], [
  Q("Two 100 Ω resistors in parallel give...", ["200 Ω", "100 Ω", "50 Ω", "25 Ω"], 2, "Equal resistors in parallel: R / 2 = 50 Ω."),
  Q("In a parallel circuit, what is the same across every branch?", ["Current", "Voltage", "Resistance", "Power"], 1, "All branches connect across the same two nodes."),
  Q("100 Ω in parallel with 300 Ω gives...", ["75 Ω", "200 Ω", "400 Ω", "133 Ω"], 0, "(100 × 300) / (100 + 300) = 30,000 / 400 = 75 Ω.")
], "Parallel: same voltage, total resistance is lower than any branch.");

L(2, "Kirchhoff's Current Law", [
  "**KCL** says: the current flowing into any junction equals the current flowing out. Charge cannot pile up at a node or vanish.",
  "Example: 5 mA flows into a junction. 2 mA leaves down one wire. The other wire must carry **3 mA**. Always write one equation per node: sum of currents in = sum of currents out.",
  "KCL is the reason parallel branches work. The total current drawn from the supply is the sum of every branch current."
], [
  Q("KCL states that at a node...", ["Voltages sum to zero", "Current in equals current out", "Power in equals power out", "Resistance is constant"], 1, "Current is conserved at a junction."),
  Q("4 mA and 6 mA enter a node. One wire leaves. Its current is...", ["2 mA", "4 mA", "6 mA", "10 mA"], 3, "All 10 mA must exit."),
  Q("A supply feeds three parallel branches drawing 1 A, 2 A and 0.5 A. Supply current is...", ["0.5 A", "2 A", "3.5 A", "7 A"], 2, "KCL: 1 + 2 + 0.5 = 3.5 A.")
], "KCL: currents into a node add up to the currents out.");

L(2, "Kirchhoff's Voltage Law", [
  "**KVL** says: going around any closed loop, the voltage rises and drops add up to **zero**. Energy given by the source is fully used by the parts.",
  "Example: a 12 V battery drives three series resistors. If two of them drop 3 V and 5 V, the third must drop 12 − 3 − 5 = **4 V**.",
  "Tip: pick a direction around the loop, count a source as positive when you go from − to +, and count a drop as negative. Then the total must be zero."
], [
  Q("KVL says the voltages around a closed loop sum to...", ["The supply voltage", "Zero", "Infinity", "The largest drop"], 1, "Sources and drops cancel exactly around a loop."),
  Q("A 9 V source feeds two series resistors. One drops 6 V. The other drops...", ["1.5 V", "3 V", "6 V", "15 V"], 1, "9 − 6 = 3 V."),
  Q("KVL is a statement of conservation of...", ["Charge", "Energy", "Mass", "Momentum"], 1, "Voltage is energy per charge, so KVL is conservation of energy.")
], "KVL: voltage drops around a loop add up to the source voltage.");

L(2, "The voltage divider", [
  "Two series resistors split a voltage. With R1 on top and R2 to ground, the output between them is **Vout = Vin × R2 / (R1 + R2)**.",
  "Example: 5 V across R1 = 10 kΩ and R2 = 10 kΩ gives 2.5 V. With R2 = 20 kΩ you get 5 × 20 / 30 = **3.33 V**. Dividers are everywhere: they scale sensor voltages so a microcontroller can read them.",
  "Play with the sliders below. Keep an eye on how the output depends only on the **ratio** of the two resistors."
], [
  Q("5 V across R1 = 1 kΩ (top) and R2 = 4 kΩ (bottom). Vout is...", ["1 V", "2.5 V", "4 V", "5 V"], 2, "5 × 4 / 5 = 4 V."),
  Q("What decides Vout in a divider?", ["Only the sum R1 + R2", "The ratio of the resistors", "Only R1", "The wire length"], 1, "Vout = Vin × R2 / (R1 + R2), a ratio."),
  Q("You need 3.3 V from a 5 V rail with a divider. Which gets closest?", ["R1 = 10 kΩ, R2 = 10 kΩ", "R1 = 10 kΩ, R2 = 20 kΩ", "R1 = 20 kΩ, R2 = 10 kΩ", "R1 = 1 kΩ, R2 = 1 kΩ"], 1, "5 × 20 / 30 = 3.33 V.")
], "Vout = Vin × R2 / (R1 + R2).", "divider");

L(2, "Loading a divider", [
  "A divider's formula assumes nothing is connected to the output. In real life you connect something, and that **load** is effectively in parallel with R2.",
  "Example: two 10 kΩ resistors should give 2.5 V from 5 V. Connect a 10 kΩ load to the output and R2 becomes 10 kΩ ∥ 10 kΩ = 5 kΩ. Now Vout = 5 × 5 / 15 = **1.67 V**. The load pulled it down.",
  "Rule of thumb: the load should be **at least 10 times larger** than R2. Otherwise buffer the output (an op-amp can do this) or use a proper regulator. A divider is for signals, not for powering things."
], [
  Q("Connecting a load to a divider output usually...", ["Raises Vout", "Lowers Vout", "Does nothing", "Doubles Vin"], 1, "The load is in parallel with R2, lowering its effective value."),
  Q("A good rule for the load on a divider output is...", ["Much smaller than R2", "Equal to R2", "At least 10× larger than R2", "Zero ohms"], 2, "A large load disturbs the divider very little."),
  Q("Why not power a 100 mA motor from a resistor divider?", ["Resistors cannot carry current", "The load would collapse the output and the resistors would waste lots of power", "Dividers only work with AC", "Motors need negative voltage"], 1, "Heavy loads wreck the ratio and waste power as heat.")
], "Loads change a divider's output. Keep the load much larger than R2.");

/* ---------- Unit 3: Analysis and Measurement ---------- */
L(3, "Using a multimeter", [
  "A **multimeter** measures voltage, current and resistance. It has two probes: black goes to **COM**, red goes to the jack for what you measure.",
  "To measure **voltage**, connect the probes **in parallel** across the part. To measure **current**, break the circuit and put the meter **in series**, because all the current must flow through it. Never measure voltage with probes in the current jacks, since that makes almost a short circuit.",
  "To measure **resistance**, power the circuit **off** and remove the part from the circuit if you can. A meter injects its own small current, and other components in parallel will give wrong readings."
], [
  Q("A voltmeter is connected...", ["In series with the part", "In parallel across the part", "Only to ground", "Through a capacitor"], 1, "Voltage is measured across two points."),
  Q("An ammeter is connected...", ["In parallel across the part", "In series with the path", "Across the supply", "To the case"], 1, "Current must flow through the meter."),
  Q("Before measuring resistance you should...", ["Power the circuit on", "Power the circuit off", "Short the probes", "Add a capacitor"], 1, "A live circuit would damage the meter and distort the reading.")
], "Volts in parallel, amps in series, ohms with power off.");

L(3, "Nodal analysis", [
  "For circuits with several loops, **nodal analysis** is a systematic method. Pick a ground node, label each other node with an unknown voltage, and write **KCL** at each one.",
  "Express each branch current with Ohm's Law: current from node A to node B through R is (V_A − V_B) / R. Then solve the equations for the node voltages.",
  "Example: a node with a 10 V source through 1 kΩ in, and 1 kΩ to ground out. KCL: (10 − V) / 1k = V / 1k, so V = **5 V**. For N unknown nodes you get N equations."
], [
  Q("Nodal analysis writes which law at each node?", ["KVL", "KCL", "Ohm's Law only", "Faraday's Law"], 1, "Sum of currents at a node equals zero."),
  Q("In nodal analysis the unknowns are...", ["Loop currents", "Node voltages", "Resistances", "Powers"], 1, "You solve for the voltage at each node relative to ground."),
  Q("10 V feeds a node through 2 kΩ. From the node, 2 kΩ goes to ground. Node voltage is...", ["2.5 V", "5 V", "10 V", "20 V"], 1, "Equal resistances: (10 − V)/2k = V/2k gives V = 5 V.")
], "Nodal analysis: KCL at every node, solve for node voltages.");

L(3, "Thevenin equivalent", [
  "Any linear circuit, seen from two terminals, behaves like **one voltage source in series with one resistor**. This is **Thevenin's theorem**.",
  "To find it: **V_th** is the open-circuit voltage at the terminals. **R_th** is the resistance seen at the terminals with all voltage sources replaced by shorts. A 10 V source with a 1 kΩ / 1 kΩ divider gives V_th = 5 V and R_th = 500 Ω.",
  "Why it matters: you can replace a big messy circuit with two parts, then see at once how it drives any load. A sensor output, a battery and a divider all have a Thevenin model."
], [
  Q("A Thevenin equivalent consists of...", ["A current source and a capacitor", "A voltage source in series with a resistor", "Two resistors in parallel", "An inductor only"], 1, "V_th in series with R_th."),
  Q("V_th is found by measuring the terminal voltage with...", ["The terminals shorted", "The load removed (open circuit)", "A 1 Ω load", "The power off"], 1, "Open-circuit voltage is V_th."),
  Q("To find R_th you replace ideal voltage sources with...", ["Open circuits", "Shorts", "Capacitors", "Resistors of 1 Ω"], 1, "Ideal voltage sources are zeroed by replacing them with a wire.")
], "Any linear circuit looks like V_th in series with R_th.");

L(3, "Maximum power transfer", [
  "A source with Thevenin resistance R_th delivers the most power to a load when **R_load = R_th**. This is the **maximum power transfer theorem**.",
  "At that match, the load receives 50% of the total power and the source's own resistance wastes the other 50%. Efficiency is only 50%.",
  "So matching is used where signal power matters, like radio and audio signals. Power systems do the opposite: they use a load resistance **much larger** than the source resistance to waste as little as possible."
], [
  Q("Maximum power transfers to a load when...", ["R_load = 0", "R_load = R_th", "R_load is infinite", "R_load = 10 × R_th"], 1, "Matching load and source resistance maximises load power."),
  Q("At a matched load, efficiency is...", ["25%", "50%", "90%", "100%"], 1, "Half the power is dissipated in the source resistance."),
  Q("Why do power grids avoid matching?", ["It is illegal", "It wastes half the generated power", "Wires cannot be matched", "It lowers frequency"], 1, "Efficiency matters more than peak power there.")
], "Matching R_load to R_th gives the most power but only 50% efficiency.");

/* ---------- Unit 4: Capacitors, Inductors and AC ---------- */
L(4, "Capacitors", [
  "A **capacitor** stores energy in an electric field between two plates. Capacitance is measured in **farads (F)**, and real parts are usually µF, nF or pF.",
  "Its rule is **I = C × dV/dt**: current flows only when the voltage is changing. Steady DC voltage means no current, so a charged capacitor **blocks DC** but passes changing signals.",
  "Common jobs: smoothing a power rail, decoupling a chip (a 100 nF capacitor placed next to each IC absorbs sudden current spikes), and filtering. Electrolytic types have polarity, so install them the right way round."
], [
  Q("A capacitor in a steady DC circuit, once charged, behaves like...", ["A short circuit", "An open circuit", "A 1 Ω resistor", "A battery"], 1, "No change in voltage means no current: it blocks DC."),
  Q("What is the unit of capacitance?", ["Henry", "Farad", "Ohm", "Tesla"], 1, "Capacitance is measured in farads."),
  Q("A 100 nF capacitor placed next to an IC is mainly there to...", ["Store programs", "Supply quick current bursts and cut noise", "Limit current to the LED", "Convert AC to DC"], 1, "This is decoupling or bypassing.")
], "Capacitors store charge, block DC and pass changes.");

L(4, "The RC time constant", [
  "Charge a capacitor through a resistor and the voltage does not jump. It rises along a curve with time constant **τ = R × C**.",
  "After one τ the capacitor reaches about **63%** of the final voltage. After **5τ** it is above 99% and we call it fully charged. Example: 10 kΩ and 100 µF give τ = 10,000 × 0.0001 = **1 second**.",
  "RC delays are used for debouncing buttons, resetting chips on power-up and simple timers. Try the sliders and watch the curve."
], [
  Q("The time constant of a series RC circuit is...", ["R + C", "R / C", "R × C", "1 / (R × C)"], 2, "τ = R × C."),
  Q("After one time constant a charging capacitor reaches about...", ["37%", "50%", "63%", "99%"], 2, "1 − e⁻¹ is about 63%."),
  Q("R = 100 kΩ and C = 10 µF. τ is...", ["0.1 s", "1 s", "10 s", "1 ms"], 1, "100,000 × 0.00001 = 1 s.")
], "τ = RC. About 63% after 1τ, fully charged by 5τ.", "rc");

L(4, "Inductors", [
  "An **inductor** is a coil that stores energy in a magnetic field. Inductance is measured in **henries (H)**, usually mH or µH.",
  "Its rule is **V = L × dI/dt**: an inductor resists changes in current. Steady DC through an inductor passes freely, like a wire. Try to cut the current suddenly and the inductor generates a large voltage spike.",
  "That spike is why a relay or motor needs a **flyback diode** across it. Inductors are also used in switching power supplies and radio filters. With a resistor, the time constant is **τ = L / R**."
], [
  Q("An inductor opposes changes in...", ["Voltage", "Current", "Resistance", "Temperature"], 1, "V = L dI/dt: it fights changes in current."),
  Q("Why does a relay coil need a flyback diode?", ["To make it magnetic", "To absorb the voltage spike when current is cut off", "To reduce its weight", "To raise frequency"], 1, "Interrupting inductor current causes a high-voltage spike."),
  Q("A steady DC current in an ideal inductor behaves like...", ["An open circuit", "A short circuit", "A resistor", "A battery"], 1, "With no change in current there is no voltage across it.")
], "Inductors resist changes in current and make spikes when interrupted.");

L(4, "AC and RMS", [
  "**Alternating current** reverses direction in a regular cycle. A sine wave has a **frequency** in hertz (Hz), the cycles per second, and a **peak** voltage.",
  "To compare AC with DC we use **RMS**, the DC value that would heat a resistor equally. For a sine wave, **V_rms = V_peak / √2**, about 0.707 × peak.",
  "That is why a 230 V mains outlet really swings to about **325 V** peak, and a 120 V outlet to about 170 V. Frequency is 50 Hz in much of the world and 60 Hz in North America."
], [
  Q("For a sine wave, RMS equals...", ["Peak × 2", "Peak / √2", "Peak / 2", "Peak"], 1, "V_rms = V_peak / √2 ≈ 0.707 × V_peak."),
  Q("A 10 V peak sine wave has an RMS value of about...", ["3.5 V", "5 V", "7.07 V", "14.1 V"], 2, "10 × 0.707 = 7.07 V."),
  Q("What does 'frequency' of an AC signal mean?", ["Its peak voltage", "Cycles per second", "Its resistance", "Its power"], 1, "Frequency is measured in cycles per second, or Hz.")
], "RMS is the DC-equivalent value. V_rms = V_peak / √2 for sines.");

L(4, "Reactance and impedance", [
  "Capacitors and inductors resist AC in a way that depends on frequency. This is **reactance**, measured in ohms. For a capacitor **X_C = 1 / (2πfC)**, and it falls as frequency rises. For an inductor **X_L = 2πfL**, and it rises with frequency.",
  "A capacitor is easy for fast signals and hard for slow ones. An inductor is the opposite. That opposite behaviour is what makes filters possible.",
  "**Impedance (Z)** combines resistance and reactance into a single AC resistance, also in ohms. In a pure resistor Z = R at every frequency."
], [
  Q("As frequency rises, a capacitor's reactance...", ["Rises", "Falls", "Stays constant", "Becomes negative"], 1, "X_C = 1 / (2πfC), so higher f gives lower X_C."),
  Q("As frequency rises, an inductor's reactance...", ["Rises", "Falls", "Stays constant", "Is zero"], 0, "X_L = 2πfL increases with frequency."),
  Q("Impedance is measured in...", ["Farads", "Henries", "Ohms", "Hertz"], 2, "Impedance is AC opposition, measured in ohms.")
], "Reactance depends on frequency. Impedance is AC's version of resistance.");

L(4, "RC filters", [
  "A resistor and capacitor make a simple **low-pass filter**: signal in through R, output taken across C. Slow signals pass, fast signals are shorted away by the capacitor.",
  "The **cutoff frequency** is **f_c = 1 / (2π R C)**. At f_c the output has dropped to 70.7% of the input, which is −3 dB. A 1 kΩ resistor and 100 nF capacitor give f_c ≈ **1.6 kHz**.",
  "Swap the positions and you get a **high-pass filter**, which blocks slow signals and DC. You use low-pass filters to clean noise before an ADC and high-pass filters to remove DC offset from audio."
], [
  Q("A low-pass filter passes...", ["High frequencies", "Low frequencies", "Only DC blocked", "Only one frequency"], 1, "It lets slow signals through and attenuates fast ones."),
  Q("At the cutoff frequency, output amplitude is about...", ["50%", "70.7%", "90%", "100%"], 1, "−3 dB corresponds to 70.7% of the input amplitude."),
  Q("R = 1 kΩ, C = 100 nF. f_c is closest to...", ["16 Hz", "160 Hz", "1.6 kHz", "16 kHz"], 2, "1 / (2π × 1000 × 100e-9) ≈ 1,592 Hz.")
], "Low-pass: f_c = 1 / (2πRC). It keeps slow signals and removes fast noise.");

/* ---------- Unit 5: Diodes and Transistors ---------- */
L(5, "Diodes", [
  "A **diode** is a one-way valve for current. It conducts from **anode to cathode** and blocks the other way. The cathode is marked with a stripe.",
  "When conducting, a silicon diode drops about **0.7 V**. A Schottky diode drops less, around 0.3 V. Below that forward voltage almost no current flows.",
  "Uses: reverse-polarity protection, rectifying AC into DC, and **flyback protection** across relay and motor coils."
], [
  Q("A diode conducts current from...", ["Cathode to anode", "Anode to cathode", "Either direction", "Neither"], 1, "Current flows from anode to cathode."),
  Q("A silicon diode's forward drop is about...", ["0.007 V", "0.7 V", "7 V", "12 V"], 1, "About 0.6 to 0.7 V for silicon."),
  Q("A flyback diode across a relay coil protects against...", ["Overheating", "Voltage spikes when the coil switches off", "Low supply voltage", "Magnetism"], 1, "It gives the inductor current a safe path.")
], "Diodes pass current one way and drop about 0.7 V.");

L(5, "LEDs and current limiting", [
  "An **LED** is a diode that emits light. It has a forward voltage of roughly 1.8 to 3.3 V depending on colour. An LED has almost no resistance once it conducts, so without limiting it will draw excessive current and burn out.",
  "Always put a **series resistor**: **R = (V_supply − V_f) / I_LED**. For a 5 V supply, a red LED (V_f ≈ 2 V) and 10 mA: R = (5 − 2) / 0.01 = **300 Ω**. Use the next standard value, 330 Ω.",
  "Brightness follows current, not voltage. Typical indicator LEDs run at 2 to 20 mA. Microcontroller pins can usually source only about 20 mA, so check the datasheet."
], [
  Q("Why does an LED need a series resistor?", ["To make it brighter than rated", "To limit current", "To change its colour", "To allow AC"], 1, "The LED itself does not limit current."),
  Q("5 V supply, LED V_f = 2 V, target 10 mA. Resistor is...", ["30 Ω", "300 Ω", "3 kΩ", "500 Ω"], 1, "(5 − 2) / 0.01 = 300 Ω."),
  Q("LED brightness mostly depends on...", ["Supply voltage alone", "Current through it", "Resistor colour", "Wire length"], 1, "Light output follows current.")
], "R = (Vsupply − Vf) / I. Never drive an LED without limiting its current.");

L(5, "Rectifiers", [
  "A **rectifier** turns AC into DC using diodes. A **half-wave** rectifier uses one diode and passes only the positive half of each cycle.",
  "A **full-wave bridge** uses four diodes so both halves of the AC wave come out the same way. The output is a bumpy DC that rises and falls at twice the line frequency (100 or 120 Hz). Two diodes conduct at a time, so you lose about 1.4 V.",
  "A large **smoothing capacitor** after the bridge fills the dips. Bigger capacitance or lighter load means less **ripple**. A linear regulator then turns that into clean, fixed DC."
], [
  Q("A full-wave bridge rectifier uses how many diodes?", ["1", "2", "4", "8"], 2, "Four diodes in a bridge arrangement."),
  Q("What does the smoothing capacitor do?", ["Increases AC frequency", "Reduces ripple by storing charge", "Blocks all current", "Cuts voltage in half"], 1, "It fills the gaps between peaks."),
  Q("A bridge rectifier on 50 Hz mains gives ripple at...", ["25 Hz", "50 Hz", "100 Hz", "400 Hz"], 2, "Full-wave doubles the ripple frequency.")
], "Diodes turn AC into bumpy DC. A capacitor smooths it.");

L(5, "The bipolar transistor", [
  "A **BJT** has three pins: **base, collector and emitter**. A small current into the base controls a much larger current from collector to emitter. In an NPN transistor, current flows collector to emitter when the base is about 0.7 V above the emitter.",
  "The relation is **I_C = β × I_B**, where β (also called h_FE) is typically 100 or more. A base current of 0.1 mA could control up to about 10 mA of collector current.",
  "That makes it an **amplifier** when operated in its linear region, and a **switch** when you push it fully on (saturation) or fully off (cutoff)."
], [
  Q("A BJT is controlled by...", ["Base current", "Gate voltage only", "Light", "Temperature"], 0, "A small base current controls a larger collector current."),
  Q("A transistor has β = 100 and I_B = 0.2 mA. Maximum linear I_C is...", ["2 mA", "20 mA", "200 mA", "0.2 mA"], 1, "100 × 0.2 mA = 20 mA."),
  Q("An NPN BJT turns on when the base is about ___ above the emitter.", ["0.07 V", "0.7 V", "7 V", "70 V"], 1, "The base-emitter junction is a diode with about 0.7 V.")
], "A BJT uses a small base current to control a large collector current.");

L(5, "The MOSFET", [
  "A **MOSFET** has **gate, drain and source**. Unlike a BJT it is controlled by **voltage** at the gate, and the gate draws almost no current (only while charging its tiny capacitance).",
  "An N-channel MOSFET turns on when V_GS exceeds the **threshold voltage**. A **logic-level** MOSFET turns fully on with 3.3 V or 5 V, so a microcontroller pin can drive it directly. When on, its resistance R_DS(on) can be a few milliohms.",
  "Because it wastes little power when fully on or fully off, MOSFETs dominate modern **switching** work: motor drivers, power supplies and every digital chip, where billions of them form the logic gates."
], [
  Q("A MOSFET is controlled by...", ["Gate voltage", "Gate current", "Heat", "Frequency"], 0, "It is voltage controlled."),
  Q("A logic-level MOSFET lets you...", ["Skip the power supply", "Drive it directly from a microcontroller pin", "Use it with AC only", "Avoid heat sinks completely"], 1, "It turns on fully at 3.3 V or 5 V gate drive."),
  Q("Why are MOSFETs efficient switches?", ["They are tiny", "Their on-resistance is very low", "They generate light", "They store charge"], 1, "Low R_DS(on) means little power lost as heat.")
], "MOSFETs are voltage-controlled switches with very low on-resistance.");

L(5, "Transistor as a switch", [
  "To switch a load like a motor, buzzer or relay from a microcontroller pin, use a transistor as a **low-side switch**. The load goes between the supply and the transistor; the transistor connects the load to ground.",
  "With an NPN, put a **base resistor** (1 kΩ is common) between the pin and base. With a logic-level N-MOSFET, connect the pin to the gate and add a ~10 kΩ **pull-down** from gate to ground so the load is off while the pin is undefined during boot.",
  "For any coil load, add a **flyback diode** across it, cathode to the supply side. And **share a common ground** between the microcontroller and the load supply, or nothing will switch."
], [
  Q("Where does a low-side switch sit relative to the load?", ["Between supply and load", "Between load and ground", "In parallel with the load", "Inside the supply"], 1, "The switch connects the load's bottom end to ground."),
  Q("The pull-down resistor on a MOSFET gate ensures...", ["Higher speed", "The load is off when the pin floats", "Lower power rating", "AC operation"], 1, "It holds the gate low when the microcontroller pin is not driving it."),
  Q("Why must the grounds be shared?", ["For style", "The control voltage needs a common reference", "To reduce size", "To raise voltage"], 1, "Gate or base voltage is measured relative to the source or emitter ground.")
], "Low-side switch: load to supply, transistor to ground, flyback diode on coils.");
