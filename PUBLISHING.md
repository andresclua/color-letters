# Publishing

Done on 2026-12-02: GitHub repo, npm 0.1.0, Netlify site `color-letters` with the `colorletters.js.org` domain, js.org PR https://github.com/js-org/js.org/pull/13111 (pending review).
The steps below are kept for reference.

## 1. GitHub

```bash
gh repo create andresclua/color-letters --public --source . --remote origin --push
```

## 2. Netlify

1. Add new site → Import from GitHub → `andresclua/color-letters`. `netlify.toml` already sets `npm run build:site` and `dist-site`.
2. Site name: `color-letters` (so the default URL is `color-letters.netlify.app`). If you pick another name, use it in step 3.
3. Domain management → Add a domain → `colorletters.js.org`. Netlify waits for the DNS (step 3), then issues HTTPS on its own.

## 3. js.org

Fork https://github.com/js-org/js.org and add this line to `cnames_active.js`, in alphabetical order:

```js
  "colorletters": "color-letters.netlify.app",
```

Pull request title: `Add colorletters.js.org`

Pull request body:

```
- Site: https://color-letters.netlify.app (will serve https://colorletters.js.org)
- Repo: https://github.com/andresclua/color-letters
- Content: website, examples and API docs for @andresclua/color-letters, a JavaScript library that splits text into letters with Splitting.js and colors them.

- [x] There is reasonable content on the page
- [x] I have read and accepted the Terms and Conditions
```

The js.org team reviews by hand; it usually takes a few days. Once merged, the domain resolves to Netlify.

## 4. npm

```bash
npm login
npm publish --access public
```

`prepublishOnly` runs the tests and the build first. The package contains `dist/` and `skill/` (check with `npm pack --dry-run`).

## After each release

- Bump `version` in `package.json` and add a line to the README if behaviour changed.
- Deploy the site (the Netlify site is linked through the CLI, not to GitHub):
  `npm run build:site && npx netlify-cli deploy --prod --dir dist-site --no-build`
