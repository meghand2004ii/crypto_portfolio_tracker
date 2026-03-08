const axios = require("axios");

const RSS_FEEDS = [
  { url: "https://cointelegraph.com/rss", source: "Cointelegraph" },
  { url: "https://www.coindesk.com/arc/outboundfeeds/rss/", source: "CoinDesk" },
  { url: "https://decrypt.co/feed", source: "Decrypt" }
];

const decodeEntities = (text = "") =>
  text
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();

const extractTag = (input, tagName) => {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = input.match(regex);
  return match ? decodeEntities(match[1]) : "";
};

const toIsoDate = (dateValue) => {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
};

const parseRssItems = (xml = "", sourceName = "", limit = 4) => {
  const items = [];
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match = itemRegex.exec(xml);

  while (match && items.length < limit) {
    const rawItem = match[1];
    const title = extractTag(rawItem, "title");
    const url = extractTag(rawItem, "link");
    const publishedAt = extractTag(rawItem, "pubDate");
    const thumbnail =
      extractTag(rawItem, "media:thumbnail") ||
      extractTag(rawItem, "media:content") ||
      extractTag(rawItem, "enclosure");

    if (title && url) {
      items.push({
        title,
        source: sourceName,
        url,
        publishedAt: toIsoDate(publishedAt),
        thumbnail: thumbnail || ""
      });
    }

    match = itemRegex.exec(xml);
  }

  return items;
};

const fetchFallbackNews = async (limit = 8) => {
  const perFeedLimit = Math.max(2, Math.ceil(limit / RSS_FEEDS.length));

  const feedResults = await Promise.allSettled(
    RSS_FEEDS.map((feed) =>
      axios.get(feed.url, {
        timeout: 10000,
        headers: {
          "User-Agent": "crypto-portfolio-tracker/1.0"
        },
        responseType: "text"
      })
    )
  );

  const combined = [];

  feedResults.forEach((result, index) => {
    if (result.status !== "fulfilled") return;
    const xml = result.value.data;
    const { source } = RSS_FEEDS[index];
    const parsed = parseRssItems(xml, source, perFeedLimit);
    combined.push(...parsed);
  });

  return combined
    .filter((item) => item.title && item.url)
    .sort((a, b) => {
      const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, limit);
};

module.exports = {
  fetchFallbackNews
};
