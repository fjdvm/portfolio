import { afterEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { mockMatchMedia } from "../vitest.setup";
import WorksPage from "@/app/works/page";

// jsdom has no WebGL; HalftoneReveal draws its canvas with WebGL.
vi.mock("@/components/ui/halftone-reveal", () => ({ default: () => null }));

afterEach(cleanup);

function cards() {
  return screen.getAllByRole("article");
}

function card(title: string) {
  return within(
    cards().find((c) => within(c).queryByRole("heading", { name: title }))!,
  );
}

test("shows the intro line", () => {
  render(<WorksPage />);
  expect(
    screen.getByText(
      "Things I've built for clients, class, hackathons, and for fun.",
    ),
  ).toBeDefined();
});

test("lists the five Works in order", () => {
  render(<WorksPage />);
  const titles = cards().map((c) => within(c).getByRole("heading").textContent);
  expect(titles).toEqual(["AGAPAI", "INGAT Remit", "PACE", "CREOMS", "Ecommerce Website"]);
});

test("each card shows its year and no stack tags", () => {
  render(<WorksPage />);
  for (const title of ["AGAPAI", "INGAT Remit", "PACE", "CREOMS", "Ecommerce Website"]) {
    const c = card(title);
    expect(c.getByText("2026")).toBeDefined();
    expect(c.queryByRole("list")).toBeNull();
  }
});

test("CREOMS shows no status and no links", () => {
  render(<WorksPage />);
  const c = card("CREOMS");
  expect(c.queryByText(/Launching/)).toBeNull();
  expect(c.queryAllByRole("link")).toHaveLength(0);
});

test("AGAPAI and INGAT Remit link Live only", () => {
  render(<WorksPage />);
  for (const title of ["AGAPAI", "INGAT Remit"]) {
    const links = card(title).getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual(["Live"]);
  }
});

test("PACE links Live only, no Code link", () => {
  render(<WorksPage />);
  const links = card("PACE").getAllByRole("link");
  expect(links.map((l) => l.textContent)).toEqual(["Live"]);
});

test("never names the client", () => {
  const { container } = render(<WorksPage />);
  expect(container.textContent).not.toMatch(/bren\s*raphael/i);
});

test("has no filter chips", () => {
  render(<WorksPage />);
  expect(screen.queryByRole("button")).toBeNull();
});

test("summaries state the Owner's role and the award", () => {
  render(<WorksPage />);
  expect(card("CREOMS").getByText(/I lead its development/)).toBeDefined();
  expect(
    card("AGAPAI").getByText(
      /Champion and Most Innovative Prototype.*team of five.*AI and lead developer/,
    ),
  ).toBeDefined();
});

test("INGAT Remit and PACE show an image Cover with credit and no gradient", () => {
  render(<WorksPage />);
  const expected: Record<string, string> = {
    "INGAT Remit": "Rise In and Stellar",
    PACE: "PACE",
  };
  for (const [title, credit] of Object.entries(expected)) {
    const c = card(title);
    expect(c.getByRole("img")).toBeDefined();
    expect(c.getByText(`Photo: ${credit}`)).toBeDefined();
    expect(c.queryByTestId("cover-pattern")).toBeNull();
  }
});

test("AGAPAI shows an image Cover with no credit", () => {
  render(<WorksPage />);
  const c = card("AGAPAI");
  expect(c.getByRole("img")).toBeDefined();
  expect(c.queryByText(/^Photo:/)).toBeNull();
});

test("CREOMS and the Ecommerce Website show a screenshot Cover with no credit", () => {
  render(<WorksPage />);
  for (const title of ["CREOMS", "Ecommerce Website"]) {
    const c = card(title);
    expect(c.getByRole("img")).toBeDefined();
    expect(c.queryByTestId("cover-pattern")).toBeNull();
    expect(c.queryByText(/^Photo:/)).toBeNull();
  }
});

test("every Work has a photo, so no card shows the Status badge", () => {
  render(<WorksPage />);
  expect(screen.queryByText("Under development")).toBeNull();
});

test("CREOMS and the Ecommerce Website are capstone projects with no links", () => {
  render(<WorksPage />);
  for (const title of ["CREOMS", "Ecommerce Website"]) {
    expect(card(title).getByText(/capstone project/)).toBeDefined();
    expect(card(title).queryAllByRole("link")).toHaveLength(0);
  }
});

test("AGAPAI Cover carries the Award badge, others do not", () => {
  render(<WorksPage />);
  expect(card("AGAPAI").getByText("Winner · PUP Hackathon 2026")).toBeDefined();
  expect(card("PACE").queryByText(/^Winner/)).toBeNull();
});

test("under reduced motion, photo Covers show the unprocessed image with alt text", () => {
  render(<WorksPage />);
  const img = card("AGAPAI").getByRole("img");
  expect(img.tagName).toBe("IMG");
  expect(img.getAttribute("alt")).toMatch(/Champion and Most Innovative/);
});

test("photo Covers carry the edge shine", () => {
  render(<WorksPage />);
  for (const title of ["AGAPAI", "INGAT Remit", "PACE", "CREOMS", "Ecommerce Website"]) {
    expect(card(title).getByTestId("photo-shine")).toBeDefined();
  }
});

test("under reduced motion the shine is a static highlight", () => {
  const { container } = render(<WorksPage />);
  const rims = container.querySelectorAll(".shine-rim");
  expect(rims).toHaveLength(5);
  for (const rim of rims) expect(rim.getAttribute("data-static")).toBe("true");
});

test("the shine follows the pointer when motion is allowed", () => {
  mockMatchMedia(false);
  try {
    const { container } = render(<WorksPage />);
    const rim = container.querySelector<HTMLElement>(".shine-rim")!;
    expect(rim.getAttribute("data-static")).toBeNull();
    fireEvent.pointerMove(rim.parentElement!, { clientX: 10, clientY: 0 });
    expect(rim.dataset.follow).toBe("true");
    fireEvent.pointerLeave(rim.parentElement!);
    expect(rim.dataset.follow).toBeUndefined();
  } finally {
    mockMatchMedia(true);
  }
});

// One sweep of the glint. jsdom's style makes React listen for the WebKit-prefixed name.
function sweep(sheen: Element) {
  for (const type of ["animationiteration", "webkitAnimationIteration"])
    sheen.dispatchEvent(new Event(type, { bubbles: true }));
  act(() => vi.advanceTimersByTime(1500));
}

test("a card with more images shows one at a time and moves on with each sweep of the shine", () => {
  vi.useFakeTimers();
  mockMatchMedia(false);
  try {
    render(<WorksPage />);
    const c = card("PACE");
    expect(c.getByRole("img").getAttribute("alt")).toMatch(/landing page/);
    const sheen = c.getByTestId("photo-shine").parentElement!.querySelector(".shine-sheen")!;
    sweep(sheen);
    expect(c.getByRole("img").getAttribute("alt")).toMatch(/What is PACE/);
    sweep(sheen);
    sweep(sheen);
    expect(c.getByRole("img").getAttribute("alt")).toMatch(/landing page/);
  } finally {
    vi.useRealTimers();
    mockMatchMedia(true);
  }
});

test("a card with one image stays on it", () => {
  vi.useFakeTimers();
  mockMatchMedia(false);
  try {
    render(<WorksPage />);
    const c = card("INGAT Remit");
    const sheen = c.getByTestId("photo-shine").parentElement!.querySelector(".shine-sheen")!;
    sweep(sheen);
    expect(c.getByRole("img").getAttribute("alt")).toMatch(/Stellar APAC/);
  } finally {
    vi.useRealTimers();
    mockMatchMedia(true);
  }
});

test("under reduced motion a card stays on its first image", () => {
  vi.useFakeTimers();
  try {
    render(<WorksPage />);
    const c = card("PACE");
    sweep(c.getByTestId("photo-shine").parentElement!.querySelector(".shine-sheen")!);
    expect(c.getByRole("img").getAttribute("alt")).toMatch(/landing page/);
  } finally {
    vi.useRealTimers();
  }
});
