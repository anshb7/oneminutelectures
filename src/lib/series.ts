/**
 * Series: short, hand-picked sets of stories that build on each other, read in order.
 *
 * To add or change one, edit this list: `stories` are lecture slugs in reading order. A slug the content API
 * doesn't return (unpublished, or not in this database) is skipped, and a series left with fewer than
 * MIN_SERIES_STORIES stories is hidden. A story should belong to one series at most; if it is in several,
 * its page shows the first.
 */
export interface SeriesDef {
  slug: string;
  title: string;
  blurb: string;
  stories: string[];
}

export const MIN_SERIES_STORIES = 2;

export const SERIES: SeriesDef[] = [
  {
    slug: "why-prices-are-weird",
    title: "Why prices are weird",
    blurb:
      "A price rise that makes people want more, a shop that got cheaper by dropping sales, a fee that made people buy more, and a burger that measures money.",
    stories: [
      "veblen-goods-i-am-rich",
      "walmart-everyday-low-pricing",
      "amazon-prime-fee",
      "big-mac-index-currency-prices",
    ],
  },
  {
    slug: "how-platforms-win",
    title: "How platforms win",
    blurb:
      "Rent it out, give it away, make it hard to leave. How a few companies became the ground everyone else builds on.",
    stories: [
      "aws-infrastructure-primitives",
      "android-open-platform-scale",
      "nvidia-cuda-switching-costs",
      "arm-chip-design-licensing",
      "spotify-permission-bargain",
    ],
  },
  {
    slug: "how-giants-miss-the-turn",
    title: "How giants miss the turn",
    blurb:
      "Kodak invented the digital camera. Intel was offered the iPhone. Nokia led the smartphone market. Each lost the next race, for reasons that made sense at the time.",
    stories: ["kodak-digital-profit-trap", "intel-smartphone-margin-filter", "nokia-platform-transition"],
  },
  {
    slug: "less-sells-more",
    title: "Why less sells more",
    blurb:
      "Fewer products, one type of plane, ten peanut butters, a weaker console. Companies that grew by offering less than their rivals.",
    stories: [
      "apple-product-line-focus",
      "trader-joes-limited-assortment",
      "southwest-airlines-one-aircraft-type",
      "lego-disciplined-innovation",
      "nintendo-graphics-race",
    ],
  },
  {
    slug: "the-machinery-you-never-see",
    title: "The machinery you never see",
    blurb:
      "Half-empty trucks, shops opened next door to each other, a production line any worker can stop. The quiet systems behind brands you know.",
    stories: [
      "zara-responsive-supply-chain",
      "toyota-lean-production",
      "starbucks-third-place",
      "nike-direct-channel-risk",
    ],
  },
];
