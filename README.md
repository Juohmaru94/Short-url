# **URL Shortener**
This is a simple web application that allows users to shorten their long URLs. It is built using HTML, CSS, and JavaScript, and it integrates with the Bitly API to generate short links.

**Features**
* Shortens long URLs
* Ability to copy the shortened link with one click
* Displays a warning message if an invalid URL is entered
* Displays a success message once the shortened link is ready

**Technologies Used**
* HTML
* CSS
* JavaScript
* Bitly API

**Getting Started**  
To use this web application, follow these steps:

1. Clone this repository to your local machine
2. Start the app with Netlify Dev (see below) — the shortening call goes through a Netlify Function, so opening `index.html` directly will not shorten links
3. Enter a long URL in the input field
4. Click the "Shorten" button
5. If the URL is valid, the shortened link will be displayed along with a success message. If the URL is invalid, a warning message will be displayed.

Alternatively, try out the app by visiting [the live site.](https://makemeshort.netlify.app/)

**Local Development**

```bash
netlify dev
```

This serves the site and the `/.netlify/functions/shorten` function together. Requires the [Netlify CLI](https://docs.netlify.com/cli/get-started/) and the `BITLY_TOKEN` environment variable (see below).

**Netlify & Bitly Setup (important)**

The Bitly access token is **not** stored in the code — it lives server-side in a Netlify Function (`netlify/functions/shorten.js`) as an environment variable:

1. **Rotate your Bitly token** — the old token used to be hardcoded in `script.js` and is public in the git history. In Bitly: [Settings → Developer settings → Generate new token](https://app.bitly.com/settings/api/) (give it the *shorten* scope)
2. In Netlify: **Site settings → Environment variables → Add a variable** with the name `BITLY_TOKEN` and the new token as the value
3. Redeploy the site

For local development, copy `.env.example` to `.env` and fill in the same token (`netlify dev` picks it up automatically; `.env` is gitignored).

**Contributing**  
If you would like to contribute to this project, please follow these steps:

1. Fork this repository
2. Create a new branch (git checkout -b new-feature)
3. Make your changes and commit them (git commit -am 'Add new feature')
4. Push to the branch (git push origin new-feature)
5. Create a new Pull Request

**Credits**  
*This web application was created by Dimitris Morrison.*
