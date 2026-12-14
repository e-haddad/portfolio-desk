// Single source of truth for all project copy.
// Used by the 3D realms (src/realms) and by scripts/build-pages.mjs for the static Projects pages.
// Facts come from Edward's résumé. Anything not yet supplied is marked [TODO].

export const SITE = {
  name: 'Edward Haddad',
  title: 'Electrical & Computer Engineer',
  tagline: 'I build where circuits meet intelligence.',
  email: 'you@example.com', // [TODO] replace with Edward's email
  linkedin: 'https://www.linkedin.com/in/e-haddad/',
  resume: '/resume.pdf',
};

export const projects = [
  {
    slug: 'sports',
    title: 'AI Sports Training System',
    object: 'Basketball figurine',
    hook: 'Real-time basketball tracking with two cameras at 60 fps on edge hardware.',
    role: 'ECE Lead · Senior Design',
    stack: ['NVIDIA Jetson Orin Nano', 'YOLO', 'MIPI CSI-2', 'Python', 'DVP&R'],
    result: 'Dual-camera inference at 60 fps',
    demo: 'stub',
    body: [
      'Led the ECE subsystem for a six-person cross-functional team, owning hardware-software integration, architecture documentation and DVP&R (Design Verification Plan & Report) for an AI basketball analytics system on an NVIDIA Jetson Orin Nano.',
      'Built a real-time tracking pipeline using YOLO and MIPI CSI-2 cameras, achieving real-time dual-camera inference at 60 fps on constrained edge hardware.',
      'Coordinated deliverables across electrical, computer and mechanical subsystems, drove root-cause analysis on detection failures, and presented system performance results to faculty and the industry client at the final expo.',
    ],
  },
  {
    slug: 'synth',
    title: 'FPGA Digital Synthesizer',
    object: 'DJ controller + FPGA board',
    hook: 'A real-time subtractive synthesizer designed in VHDL, with live waveform display.',
    role: 'Designer · VHDL',
    stack: ['VHDL', 'FPGA', 'I²S (Digilent I2S2 Pmod)', 'VGA', 'DSP'],
    result: 'Real-time DSP pipeline under hard timing constraints',
    demo: 'live',
    body: [
      'Designed the VHDL architecture for a real-time DSP pipeline: a numerically controlled oscillator (sine, square, triangle, sawtooth), a biquad low-pass/high-pass filter, an ADSR envelope and a programmable amplifier, with module interfaces defined under hard timing constraints.',
      'Implemented clock-domain crossing between the processing pipeline and the I²S audio interface (Digilent I2S2 Pmod), with real-time VGA visualization of raw versus processed signals for validation.',
      'Integrated external audio input, keyboard-controlled note generation and runtime parameter control into the pipeline.',
    ],
  },
  {
    slug: 'juise',
    title: 'Juise Mobility — EV Charging',
    object: 'Charging dock',
    hook: 'Smart charging stations for e-bikes and scooters, from PCB to CAN bus.',
    role: 'Engineering Specialist · led a team of four',
    stack: ['Particle Boron 404x', 'CAN bus', 'NFC', 'PCB', 'AutoCAD'],
    result: 'Directed four engineers across design, implementation and test',
    demo: 'stub',
    body: [
      'Directed a team of four engineers, allocating tasks across design changes, implementation and testing procedures, and providing technical guidance through issue resolution.',
      'Designed and assembled smart EV charging stations for micro-mobility (e-bikes and scooters).',
      'Implemented hardware/software integration using IoT boards (Particle Boron 404x), Wi-Fi and CAN bus protocols, and worked with NFC antennas, PCB circuits and power distribution components to ensure reliable charging performance.',
      'Redesigned product enclosures and produced engineering drawings in AutoCAD as corrective solutions for identified hardware issues.',
    ],
  },
  {
    slug: 'iris',
    title: 'Iris — Gesture-Controlled Smart Home',
    object: 'Raspberry Pi 5',
    hook: 'Control the lights and music in a room with a wave of your hand. No cloud.',
    role: 'Solo build',
    stack: ['Raspberry Pi 5', 'Python', 'MediaPipe', 'OpenCV', 'Flask', 'React', 'tinytuya', 'systemd'],
    result: 'Fully autonomous on boot, zero manual intervention',
    demo: 'live',
    body: [
      'Built a fully autonomous gesture-controlled smart home system on a Raspberry Pi 5 using MediaPipe, OpenCV and a custom state machine, deployed headlessly via systemd with zero manual intervention on boot.',
      'Engineered local LAN device control with tinytuya to avoid any cloud API dependency, and integrated Spotify OAuth playback control.',
      'Built a React touchscreen dashboard with live device status, gesture mapping and a real-time now-playing display.',
    ],
  },
  {
    slug: 'ai-lab',
    title: 'Local AI Lab — Jarvis, Claude Brain, Hermes',
    object: 'Mac Studio',
    hook: 'A voice assistant and AI agents that run entirely on my own machine.',
    role: 'Solo builds',
    stack: ['Python', 'Whisper', 'Ollama / Gemma', 'OpenWakeWord', 'Kokoro TTS', 'Obsidian'],
    result: 'All inference on-device, no cloud dependency',
    demo: 'stub',
    body: [
      'Jarvis: a fully local voice assistant on macOS — OpenWakeWord for wake detection, Whisper for speech-to-text, Ollama/Gemma for LLM inference and Kokoro for text-to-speech, with all inference on-device.',
      'Jarvis reads and updates my Obsidian vault — personal notes, project logs and task lists — through natural-language commands.',
      'Claude Brain: a long-term memory system for an AI assistant. [TODO: description from Edward]',
      'Hermes: a local AI agent running the Qwen model family. [TODO: description from Edward]',
    ],
  },
  {
    slug: 'shiftkom',
    title: 'Shiftkom (شفتكم) — Founder',
    object: 'iPhone',
    hook: 'A shift-work platform for Jordan, with worker and manager apps in Arabic and English.',
    role: 'Founder · product & engineering',
    stack: ['Native mobile apps', 'Web', 'Arabic RTL', 'Admin panel'],
    result: 'Shipped worker and manager apps plus shiftkom.com',
    demo: 'stub',
    body: [
      'A shift-work platform in Jordan with a native worker app, a manager app (web and native, with full Arabic right-to-left support), an admin panel and a marketing site at shiftkom.com.',
      '[TODO: one paragraph from Edward on what the business does and who it connects.]',
      'The code is private; this case study shows the product rather than the source.',
    ],
  },
];

export const slugs = projects.map((p) => p.slug);
export const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));
