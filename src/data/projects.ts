// Your projects and the apps you host. Each entry gets its own page at /projects/<slug>.
//
// To host a new app:
//   1. Deploy it (see README.md: Vercel, Render, Railway or Hugging Face Spaces).
//   2. Set app.url to its address, e.g. "https://knightmare.yourdomain.com".
//   3. Set app.status to "live" and app.host to where it runs.
//   4. Optional: set app.embed to a URL that allows framing, and the project page
//      will show the running app inline.

export type AppStatus = "live" | "code" | "building";

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  kind: string;
  stack: string[];
  figure: { value: string; label: string; note?: string };
  points: string[];
  app: {
    status: AppStatus;
    url?: string;
    host?: string;
    embed?: string;
  };
  repo?: string;
};

export const statusLabel: Record<AppStatus, string> = {
  live: "Live",
  code: "Code only",
  building: "In progress",
};

export const projects: Project[] = [
  {
    slug: "storemitr",
    name: "StoreMitr",
    tagline: "Offline-first point of sale and inventory for Indian retail shops",
    kind: "Desktop app, team of 4",
    stack: ["Electron", "React", "TypeScript", "SQLite"],
    figure: { value: "3", label: "desktop installers built on every release: Windows, macOS, Linux" },
    points: [
      "Built the desktop counter app for StoreMitr, a live POS and inventory platform for Indian retail shops (web, Android, desktop), in a 4-member team; billing runs fully offline on a local SQLite database.",
      "Designed an outbox sync engine: every local write queues an idempotent change that is pushed to the API with exponential backoff, while a cursor-based pull loop brings in changes from the shop’s other devices.",
      "Implemented ESC/POS thermal receipt printing over Bluetooth, the Windows spooler and USB on macOS (libusb), plus offline PDF invoices and queued WhatsApp receipts.",
      "Set up a GitHub Actions pipeline that builds Windows, macOS and Linux installers with native modules and publishes them to Cloudflare R2.",
    ],
    app: { status: "live", url: "https://storemitr.com", host: "storemitr.com" },
  },
  {
    slug: "spamgpt",
    name: "SpamGPT",
    tagline: "A GPT-2 transformer written from scratch, fine-tuned to catch SMS spam",
    kind: "Machine learning",
    stack: ["Python", "PyTorch", "Streamlit", "Hugging Face", "Docker"],
    figure: { value: "97.0%", label: "test precision on the UCI SMS Spam dataset" },
    points: [
      "Implemented a GPT-2–style transformer from scratch in PyTorch (multi-head attention, GELU, layer normalization, feed-forward blocks) and loaded pre-trained GPT-2 124M weights.",
      "Fine-tuned it with a 2-class head on the UCI SMS Spam dataset, reaching 97.0% test precision; model weights are hosted on Hugging Face.",
      "Shipped the full pipeline (tokenizer, model, classifier, Streamlit UI), containerized with Docker and deployed on Streamlit Cloud.",
    ],
    app: {
      status: "live",
      url: "https://spamgpt.streamlit.app/",
      host: "Streamlit Cloud",
      embed: "https://spamgpt.streamlit.app/?embed=true",
    },
  },
  {
    slug: "knightmare",
    name: "KnightMare",
    tagline: "A full-rules chess platform with Stockfish opponents",
    kind: "Full-stack web app",
    stack: ["React", "Node.js", "MongoDB", "Stockfish.js"],
    figure: { value: "8", label: "AI difficulty levels, driven by Stockfish.js over UCI" },
    points: [
      "Built a full-rules chess platform (castling, en passant, promotion, checkmate, 50-move and threefold repetition) on a bitboard move generator and FEN parser.",
      "Added AI opponents at 8 difficulty levels by running Stockfish.js over the UCI protocol; a Node.js backend with MongoDB stores player data and match history.",
    ],
    app: { status: "code" },
    repo: "https://github.com/sakshi-911/KnightMare",
  },
  {
    slug: "ideaboard",
    name: "Idea Board",
    tagline: "An Android home screen made of the ideas you want to work on next",
    kind: "Android app",
    stack: ["Kotlin", "Jetpack Compose", "DataStore"],
    figure: { value: "30 s", label: "hold before any app other than Phone, Gmail and WhatsApp opens" },
    points: [
      "A launcher that replaces the Android home screen with a list of ideas; every gesture (swipe in, tap, hold, double-tap) runs the board.",
      "Phone, Gmail and WhatsApp open straight away; every other app waits behind a 30-second hold, so the board stays the first thing you see.",
      "Five space themes, ideas saved on the phone with DataStore, and no internet permission.",
    ],
    // The install page and APK live in public/ideaboard on this site.
    app: { status: "live", url: "/ideaboard/index.html", host: "this site" },
  },
  {
    slug: "vera",
    name: "VERA",
    tagline: "Verified Evidence-Restricted Answering: RAG that won’t state what its sources don’t say",
    kind: "Final-year capstone, solo",
    stack: ["Python", "NumPy", "BM25", "Sentence Transformers", "Hugging Face", "Ollama"],
    figure: {
      value: "41% → 4%",
      label: "hallucinated answers, plain RAG versus full VERA",
      note: "Measured in simulation; real-LLM runs on PubMedQA, HaluBench and LegalBench-RAG are the next stage.",
    },
    points: [
      "Designed an inference-time answering architecture that wraps any OpenAI-compatible LLM, aimed at medicine and law, where a wrong dose or a flipped negation is the dangerous error.",
      "Evidence-constrained decoding edits the model’s next-token distribution: once a sentence cites a passage, any number or domain entity absent from that passage gets probability zero. Alone it cut hallucinated answers from 41% to 30% with no extra LLM calls.",
      "Added sentence-wise verification, risk-aware claim typing (numeric, negation, entity) and conformal abstention, which keeps accepted hallucinations below a chosen level α.",
      "The risk-aware verifier detected 92% of injected near-copy errors with no false positives, where word overlap detected none. About 1,600 lines of Python that run end to end on a laptop CPU without internet.",
    ],
    app: { status: "building" },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
