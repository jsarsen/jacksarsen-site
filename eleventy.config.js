import { load as loadYaml } from "js-yaml";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

// Typographer's quotes and apostrophes, so copy typed with straight quotes in
// the CMS still sets properly on the page.
function smart(value) {
  if (value === undefined || value === null) return "";
  return String(value)
    .replace(/(^|[\s(\[{—-])"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(^|[\s(\[{—-])'/g, "$1‘")
    .replace(/'/g, "’");
}

// Keeps the last two words of a line together so no line ends on a single word.
function nowidow(value) {
  const text = String(value ?? "").trim();
  const i = text.lastIndexOf(" ");
  if (i < 0 || text.length - i > 18) return text;
  return text.slice(0, i) + " " + text.slice(i + 1);
}

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yml,yaml", (contents) => loadYaml(contents));

  eleventyConfig.setNunjucksEnvironmentOptions({ autoescape: true });
  eleventyConfig.addFilter("smart", smart);
  eleventyConfig.addFilter("nowidow", nowidow);
  // Every <img> on the site is resized and converted to AVIF and WebP at build
  // time, so images uploaded through Pages CMS stay light on phones.
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["avif", "webp", "jpeg"],
    widths: [480, 800, 1200, 1650, 2000, 2576],
    sharpJpegOptions: { quality: 82, progressive: true },
    sharpWebpOptions: { quality: 80 },
    sharpAvifOptions: { quality: 60 },
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async" },
    },
  });

  eleventyConfig.addPassthroughCopy("src/fonts");
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/robots.txt");

  eleventyConfig.addWatchTarget("src/css");
  eleventyConfig.addWatchTarget("src/js");

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
