export type Cover =
  | {
      kind: "photo";
      src: string;
      alt: string;
      credit?: string;
      position?: string;
      // Further images the Works page card cross-fades to, one per sweep of the shine.
      more?: { src: string; alt: string; position?: string }[];
    }
  | { kind: "gradient" };

export const categories = ["Web", "Mobile", "Hackathon", "Research"] as const;
export type Category = (typeof categories)[number];

export type Work = {
  cover: Cover;
  title: string;
  year: number;
  summary: string;
  categories: Category[];
  badge?: string;
  liveUrl?: string;
};

export const works: Work[] = [
  {
    title: "AGAPAI",
    cover: {
      kind: "photo",
      src: "/images/works/AGAPAI_Champion.jpg",
      alt: "Team AI Did It holding the Champion and Most Innovative Prototype plaques",
      position: "center 5%",
      more: [
        {
          src: "/images/works/AGAPAI_landing.jpg",
          alt: "The AGAPAI landing page: Care that works, even when the signal doesn't",
        },
        {
          src: "/images/works/AGAPAI_how-it-works.jpg",
          alt: "AGAPAI in three steps: snap or tap, answer a few questions, care at home or get help",
        },
      ],
    },
    year: 2026,
    badge: "Winner · PUP Hackathon 2026",
    summary:
      "Offline-first injury first-aid app with a health-office dashboard. Champion and Most Innovative Prototype at PUP Hackathon 2026, built by a team of five with me as AI and lead developer.",
    categories: ["Mobile", "Hackathon"],
    liveUrl: "https://agapai-web.vercel.app",
  },
  {
    title: "INGAT Remit",
    cover: {
      kind: "photo",
      src: "/images/works/INGAT_Stellar.jpg",
      alt: "Participants at the Stellar APAC Hackathon 2026 in Manila",
      credit: "Rise In and Stellar",
    },
    year: 2026,
    summary:
      "Split-remittance app for OFWs on Stellar, built for the Stellar APAC Hackathon 2026.",
    categories: ["Web", "Hackathon"],
    liveUrl: "https://ingat-ten.vercel.app",
  },
  {
    title: "PACE",
    cover: {
      kind: "photo",
      src: "/images/works/PACE_landing.jpg",
      alt: "The PACE landing page: A coding platform with regulated AI for programming courses",
      more: [
        {
          src: "/images/works/PACE_what-is-pace.jpg",
          alt: "What is PACE: a hint-only AI tutor inside a browser code editor",
        },
        {
          src: "/images/works/PACE_study.jpg",
          alt: "The PACE study: what it measures, and what it does not claim",
        },
      ],
      credit: "PACE",
      position: "top",
    },
    year: 2026,
    summary:
      "A coding workspace with an AI tutor that guides you instead of solving it for you. Undergraduate research.",
    categories: ["Web", "Research"],
    liveUrl: "https://pace-rnd.vercel.app",
  },
  {
    title: "CREOMS",
    cover: {
      kind: "photo",
      src: "/images/works/CREOMS_landing.jpg",
      alt: "The CREOMS landing page: A taste of heritage, run with care",
      more: [
        {
          src: "/images/works/CREOMS_dashboard.jpg",
          alt: "The CREOMS Summary dashboard with sales, orders and items needing attention",
        },
        {
          src: "/images/works/CREOMS_orders.jpg",
          alt: "The CREOMS Orders board, grouped by To pay, To ship, To receive and Completed",
        },
        {
          src: "/images/works/CREOMS_tickets.jpg",
          alt: "The CREOMS Tickets list",
        },
      ],
    },
    year: 2026,
    summary:
      "Customer relationship and e-commerce ordering management system for a client, built as a capstone project. I lead its development.",
    categories: ["Web"],
  },
  {
    title: "Ecommerce Website",
    cover: {
      kind: "photo",
      src: "/images/works/Ecommerce_landing.jpg",
      alt: "The online store's landing page: Premium Ube Jam & Ube Halaya",
      more: [
        {
          src: "/images/works/Ecommerce_signin.jpg",
          alt: "The online store's sign-in page",
        },
      ],
    },
    year: 2026,
    summary:
      "Online store for the same client as CREOMS, built alongside it as a capstone project.",
    categories: ["Web"],
  },
];

export const selectedWorks = ["CREOMS", "AGAPAI", "INGAT Remit"].map((title) =>
  works.find((p) => p.title === title)!,
);

export type CommunityEvent = {
  title: string;
  date: string;
  detail: string;
};

export const events: CommunityEvent[] = [
  {
    title: "PUP Hackathon 2026",
    date: "Oct 2026",
    detail: "Champion and Most Innovative Prototype · AGAPAI",
  },
  {
    title: "Stellar APAC Hackathon",
    date: "Jul 2026",
    detail: "INGAT Remit",
  },
];
