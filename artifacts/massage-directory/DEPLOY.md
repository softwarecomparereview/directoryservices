# Deploy to GitHub Pages

## One-time setup

### 1. Enable GitHub Pages via Actions
Go to your repo settings:  
**Settings → Pages → Source → GitHub Actions**  
(not "Deploy from a branch" — select "GitHub Actions")

### 2. Add your custom domain (optional)
In **Settings → Pages → Custom domain**, enter: `thaimassageforu.com`  
Then add a CNAME DNS record at your domain registrar:
```
Type: CNAME
Name: @  (or thaimassageforu.com)
Value: softwarecomparereview.github.io
```
*(Allow up to 24 hours for DNS to propagate. GitHub will provision HTTPS automatically.)*

---

## Pushing the code

### First push
```bash
# Clone your existing repo
git clone https://github.com/softwarecomparereview/directoryservices.git
cd directoryservices

# Copy all the massage directory files into the repo root
# (run this from the folder containing the massage-directory source)
cp -r artifacts/massage-directory/. directoryservices/

# Commit and push
git add .
git commit -m "Initial deploy: Massage Services For You"
git push origin main
```

GitHub Actions will automatically build and deploy. Check progress at:  
`https://github.com/softwarecomparereview/directoryservices/actions`

---

## Future updates
Every `git push origin main` triggers a new build and deploy automatically.
No manual steps needed after the first setup.

---

## What gets built
The workflow:
1. Copies `package.standalone.json` → `package.json` (resolves monorepo dependencies)
2. Runs `npm install` then `npm run build` using `vite.config.ci.ts`
3. Uploads `dist/public/` to GitHub Pages

Build output: ~175 kB CSS + ~571 kB JS (gzipped: 20 kB CSS, 175 kB JS)
