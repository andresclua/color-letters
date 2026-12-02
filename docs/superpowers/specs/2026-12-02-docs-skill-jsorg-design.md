# Docs, skill and colorletters.js.org

## Intent
Andrés wants to publish the site at colorletters.js.org, with documentation and a Claude skill.
The skill is a **usage guide for people who already have the library installed** (not an installer).

## Approaches
Only one sensible way, following his other packages: skill shipped in the npm package like `@andresclua/scrollbar` (`skill/`), `llms.txt` / `llms-full.txt` like PerlinDOM, js.org via Netlify + PR to js-org/js.org.
Rejected: installer workflow (he asked for a guide), zip download of the skill (copy command is enough).

## Design (approved)
1. `skill/SKILL.md` (`name: color-letters`) + `skill/references/{api,recipes,frameworks,pitfalls}.md`. Rules: check options against the installed `node_modules/@andresclua/color-letters`, browser only, CSS paints, `destroy()` on unmount, never invent options. Framework recipes marked untested. Site: "Use it with Claude" section on api.html with the copy command.
2. README complete (options, recipes, frameworks, a11y, skill); `site/public/llms.txt` and `llms-full.txt`.
3. js.org prep: canonical + Open Graph to https://colorletters.js.org, `og.png`; package.json `files: ["dist","skill"]`, `prepublishOnly`, homepage; `git init` + first commit (asks before committing); `PUBLISHING.md` with the user's steps and the js.org PR text.
