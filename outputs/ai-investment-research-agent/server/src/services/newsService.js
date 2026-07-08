import axios from "axios";
import { env } from "../config/env.js";
import { cached } from "./cacheService.js";
import { demoNews } from "./demoData.js";
import { withRetry } from "../utils/retry.js";
import { logger } from "../config/logger.js";

const http = axios.create({ timeout: 9000 });

function removeProviderArtifacts(articles) {
  return articles.filter(
    (article) => !/no valid crumb|crumb is included|unauthorized crumb|csrf|forbidden/i.test(`${article.title || ""} ${article.description || ""}`)
  );
}

export async function fetchLatestNews(company) {
  return cached(`news:${company}`, async () => {
    if (env.newsApiKey) {
      try {
        const response = await withRetry(
          () =>
            http.get("https://newsapi.org/v2/everything", {
              headers: {
                "User-Agent": "AI-Investment-Research-Agent"
              },
              params: {
                q: `"${company}" stock earnings`,
                sortBy: "publishedAt",
                language: "en",
                pageSize: 10,
                apiKey: env.newsApiKey
              }
            }),
          { label: "NewsAPI" }
        );
        const articles = (response.data.articles || []).map((article) => ({
          title: article.title,
          description: article.description,
          url: article.url,
          source: article.source?.name,
          publishedAt: article.publishedAt,
          sentiment: "Neutral"
        }));
        const cleanArticles = removeProviderArtifacts(articles);
        if (cleanArticles.length) return cleanArticles;
      } catch (error) {
        logger.warn({ err: error.message }, "NewsAPI failed, trying next news provider");
      }
    }

    if (env.gnewsKey) {
      try {
        const response = await withRetry(
          () =>
            http.get("https://gnews.io/api/v4/search", {
              params: { q: `${company} stock earnings`, lang: "en", max: 10, token: env.gnewsKey }
            }),
          { label: "GNews" }
        );
        const articles = (response.data.articles || []).map((article) => ({
          title: article.title,
          description: article.description,
          url: article.url,
          source: article.source?.name,
          publishedAt: article.publishedAt,
          sentiment: "Neutral"
        }));
        const cleanArticles = removeProviderArtifacts(articles);
        if (cleanArticles.length) return cleanArticles;
      } catch (error) {
        logger.warn({ err: error.message }, "GNews failed, falling back to demo news");
      }
    }

    return demoNews(company);
  }, 300);
}
