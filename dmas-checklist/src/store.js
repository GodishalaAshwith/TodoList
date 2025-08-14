// Zustand store with persistence
import { create } from "zustand";
import { persist } from "zustand/middleware";

const STORAGE_KEY = "dmas_full_checklist_v1";

// Helper to create unique ids
const nid = (pref = "t") => pref + Math.random().toString(36).slice(2, 9);

const defaultState = {
  title: "DMAS — Solo SCRUM Implementation Checklist",
  meta: { owner: "Ashwith", created: new Date().toISOString() },
  sections: [
    {
      id: "backlog",
      title: "Product Backlog",
      items: [
        { id: nid(), text: "Finalize product vision & elevator pitch", done: false },
        { id: nid(), text: "Complete SRS document (v1.0)", done: false },
        { id: nid(), text: "Create Trello solo-scrum board", done: false },
        { id: nid(), text: "Define MVP features & acceptance criteria", done: false },
        { id: nid(), text: "Collect sample dashcam & in-cabin footage dataset", done: false },
        { id: nid(), text: "Research IR/low-light camera options", done: false },
        { id: nid(), text: "Investigate OBD-II / phone IMU integration options", done: false }
      ]
    },

    // Sprint 1 (detailed tasks)
    {
      id: "sprint1",
      title: "Sprint 1 — Core MVP (2 weeks) — Face ID & Camera Pipeline",
      items: [
        { id: nid(), text: "Create GitHub repo, README, license, branch strategy", done: false },
        { id: nid(), text: "Setup dev environment: Python (CV) & React (frontend) boilerplate", done: false },
        { id: nid(), text: "Implement camera capture module (OpenCV) for dev laptop", done: false },
        { id: nid(), text: "Integrate face detector (RetinaFace or OpenCV DNN) and test", done: false },
        { id: nid(), text: "Implement face cropping & alignment (112x112 standard crop)", done: false },
        { id: nid(), text: "Add enrollment CLI/UI: capture 30-50 face samples per driver", done: false },
        { id: nid(), text: "Integrate face recognition embeddings (ArcFace/InsightFace) for enrollment", done: false },
        { id: nid(), text: "Create identity match logic (cosine similarity threshold + rolling average)", done: false },
        { id: nid(), text: "Build overlay UI that displays live feed, bbox, name, confidence", done: false },
        { id: nid(), text: "Write unit tests for enrollment & identity functions", done: false },
        { id: nid(), text: "Record Sprint 1 demo video (30–60s) showing live match", done: false },
        { id: nid(), text: "CI: Add basic GitHub Actions to run lint & tests", done: false }
      ]
    },

    // Sprint 2 (detailed tasks)
    {
      id: "sprint2",
      title: "Sprint 2 — Road Scene & Attentiveness (2 weeks)",
      items: [
        { id: nid(), text: "Integrate MediaPipe Face Mesh for landmarks (gaze & EAR)", done: false },
        { id: nid(), text: "Implement drowsiness detection (EAR threshold, PERCLOS calculation)", done: false },
        { id: nid(), text: "Implement head-pose estimation (SolvePnP) to get yaw/pitch/roll", done: false },
        { id: nid(), text: "Implement gaze-on-road detection logic (±15° yaw, ±12° pitch rule)", done: false },
        { id: nid(), text: "Integrate YOLOv8n for forward camera vehicle detection", done: false },
        { id: nid(), text: "Add ByteTrack (or LightTracker) for consistent object IDs across frames", done: false },
        { id: nid(), text: "Implement lane detection (Ultra-fast lane model or OpenCV Hough/edge fallback)", done: false },
        { id: nid(), text: "Implement headway estimation (bbox scale + GPS/OBD speed when available)", done: false },
        { id: nid(), text: "Add rules engine that emits events: distraction, drowsy, short-headway, lane-departure", done: false },
        { id: nid(), text: "Save event clips to local buffer and persist event metadata (timestamp, severity)", done: false },
        { id: nid(), text: "Record Sprint 2 demo video showing attentiveness + road detection", done: false }
      ]
    },

    // Sprint 3 (detailed tasks)
    {
      id: "sprint3",
      title: "Sprint 3 — Scoring, Backend & Dashboard (2 weeks)",
      items: [
        { id: nid(), text: "Design scoring formula: Identity(10) + Attentiveness(40) + Road(40)", done: false },
        { id: nid(), text: "Implement scoring engine (per-second metrics → trip score 0-100)", done: false },
        { id: nid(), text: "Create FastAPI backend stub with /trips endpoint", done: false },
        { id: nid(), text: "Design trip JSON schema (trip summary + events + identity confidence)", done: false },
        { id: nid(), text: "Implement uploader: send only event clips + trip summaries to backend", done: false },
        { id: nid(), text: "Create React dashboard to visualize trips, events, and scores", done: false },
        { id: nid(), text: "Add user auth (JWT) and simple driver profile CRUD", done: false },
        { id: nid(), text: "Polish UI, add PDF export for reports, attach demo video", done: false },
        { id: nid(), text: "End-to-end test: capture a sample trip, upload, visualize on dashboard", done: false },
        { id: nid(), text: "Record Sprint 3 polished demo & create a case-study document", done: false }
      ]
    },

    // deployment / QA section
    {
      id: "qa",
      title: "Testing, Deployment & Handover",
      items: [
        { id: nid(), text: "Write unit tests for core CV functions & scoring logic", done: false },
        { id: nid(), text: "Integration tests for camera pipeline + event capture", done: false },
        { id: nid(), text: "Configure Dockerfile for backend & edge app (optional)", done: false },
        { id: nid(), text: "Deploy backend (Render / Heroku / DigitalOcean)", done: false },
        { id: nid(), text: "Deploy frontend (Vercel / Netlify)", done: false },
        { id: nid(), text: "Prepare README, demo video, and case study PDF", done: false }
      ]
    }
  ]
};

export const useChecklistStore = create(
  persist(
    (set, get) => ({
      ...defaultState,
      // actions
      toggle: (sectionId, itemId) =>
        set(state => {
          const sections = state.sections.map(s =>
            s.id === sectionId
              ? { ...s, items: s.items.map(it => (it.id === itemId ? { ...it, done: !it.done } : it)) }
              : s
          );
          return { sections };
        }),
      addItem: (sectionId, text) =>
        set(state => {
          const id = nid();
          const sections = state.sections.map(s => (s.id === sectionId ? { ...s, items: [{ id, text, done: false }, ...s.items] } : s));
          return { sections };
        }),
      deleteItem: (sectionId, itemId) =>
        set(state => {
          const sections = state.sections.map(s => (s.id === sectionId ? { ...s, items: s.items.filter(it => it.id !== itemId) } : s));
          return { sections };
        }),
      resetToDefault: () => set(defaultState),
      exportJSON: () => JSON.stringify(get(), null, 2),
      importJSON: parsed => set(parsed)
    }),
    { name: STORAGE_KEY, version: 1 }
  )
);
