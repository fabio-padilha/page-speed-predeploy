# Page Speed Predeploy Skill

Claude Code skill for auditing webpages before deploy. It focuses on PageSpeed, Core Web Vitals, Lighthouse, technical SEO, accessibility, JSON-LD and Google Rich Results readiness.

## Install as project skill

Copy the skill folder into your project:

```bash
mkdir -p .claude/skills
cp -R skills/page-speed-predeploy .claude/skills/page-speed-predeploy
```

Then open Claude Code in the project and ask:

```text
Use the page-speed-predeploy skill to audit this project before deploy.
```

## Optional static audit script

The skill includes a dependency-free Node.js script:

```bash
node .claude/skills/page-speed-predeploy/scripts/static-audit.mjs dist
```

Replace `dist` with your build output folder, such as `build`, `public`, `.output/public`, `out`, or `site`.
