HOW TO RUN (no npm needed)
1. Unzip into a new folder and open the "portfolio" folder in VS Code.
2. Right-click index.html and choose "Open with Live Server".
   Pages then change with Ajax. (By double-click they still work, but reload fully.)

FILES
index, about, skills, projects, contact .html   the five pages
css/style.css     CSS used by the pages (built by Tailwind)
css/input.css     Tailwind source and my own CSS rules
js/script.js      jQuery and Ajax code
js/jquery.min.js  jQuery library (MIT licence)
assets/           photo and project screenshots
cv/               CV (PDF)

IF YOU ADD A NEW TAILWIND CLASS, rebuild (needs internet and Node.js):
npm install tailwindcss @tailwindcss/cli
npx @tailwindcss/cli -i css/input.css -o css/style.css
