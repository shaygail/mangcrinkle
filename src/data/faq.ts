export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqPageContent {
  title: string;
  intro: string;
  items: FaqItem[];
}

export const fallbackFaq: FaqPageContent = {
  title: "FAQ",
  intro: "Pickup orders, boxes, and what is sold on its own.",
  items: [
    {
      question: "How do I order?",
      answer:
        "Browse the shop, add a single crinkle or build a box, then checkout and choose a pickup window.",
    },
    {
      question: "Where do I pick up?",
      answer:
        "Pickup is in Auckland. Choose a window that is still open when you review your box.",
    },
    {
      question: "How do I pay?",
      answer:
        "Pay by bank transfer, or when you pick up. The site does not charge a card.",
    },
    {
      question: "What can I put in a box?",
      answer:
        "Classic boxes take Ube, Pandan, Choco Butternut, and Chocolate. Crunch boxes take Ube Matcha Crunch, Pistachio Crunch, Red Velvet Crunch, and Chocolate Mint Crunch.",
    },
    {
      question: "Can I add lava crinkles to a box?",
      answer:
        "Lava crinkles are sold on their own. They are not part of the build-a-box flavours.",
    },
    {
      question: "Can I order a drink with my box?",
      answer:
        "Drinks are sold only when we’re at an event, not with regular pickup.",
    },
  ],
};
