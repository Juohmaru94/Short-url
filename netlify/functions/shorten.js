// Netlify Function: /api/shorten
// Proxies the Bitly API so the access token stays server-side,
// stored as the BITLY_TOKEN environment variable in Netlify.

const BITLY_API = "https://api-ssl.bitly.com/v4/shorten";

// Same URL validation the frontend uses, applied server-side as well
const URL_PATTERN = new RegExp(
  "^(https?:\\/\\/)?" + // protocol
    "((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|" + // domain name
    "((\\d{1,3}\\.){3}\\d{1,3}))" + // OR ip (v4) address
    "(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*" + // port and path
    "(\\?[;&a-z\\d%_.~+=-]*)?" + // query string
    "(\\#[-a-z\\d_]*)?$",
  "i"
);

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const respond = (statusCode, body) => ({
  statusCode,
  headers,
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  // CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return respond(405, { error: "Method not allowed" });
  }

  const token = process.env.BITLY_TOKEN;
  if (!token) {
    console.error("BITLY_TOKEN environment variable is not set");
    return respond(500, {
      error: "Server is not configured with a Bitly token yet",
    });
  }

  // Parse and validate the incoming long URL
  let longUrl;
  try {
    longUrl = JSON.parse(event.body || "{}").long_url;
  } catch (err) {
    return respond(400, { error: "Invalid JSON body" });
  }

  if (!longUrl || !URL_PATTERN.test(longUrl)) {
    return respond(400, { error: "Please enter a valid URL" });
  }

  // Forward the request to Bitly
  try {
    const response = await fetch(BITLY_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ long_url: longUrl }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.link) {
      console.error("Bitly API error:", response.status, data);
      return respond(502, {
        error: data.description || "Could not shorten that URL — please try again",
      });
    }

    return respond(200, { link: data.link });
  } catch (err) {
    console.error("Network error calling Bitly:", err);
    return respond(502, { error: "Network error — please try again" });
  }
};
