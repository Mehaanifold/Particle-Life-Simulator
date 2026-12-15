# Particle Life

Open public/index.html directly in a modern browser. No dependencies or server are required. Each visitor runs a separate simulation. Settings last until the page reloads.

## Play

- Hold or drag on the canvas to attract, repel or swirl particles. On phones, tap the sliders icon to open or close controls.
- Select a matrix cell, then move the slider below it. The row responds to the column. Positive values attract, negative values repel, and zero leaves only the short-range repulsion. Try setting Mint toward Violet to +1 and Violet toward Mint to -1.
- Changing population, type count or preset restarts positions. Restart keeps current rules. Randomize changes rules in place. Reducing the number of types drops their rules.
- For slower devices, lower the interaction radius or population. High density and large radii increase the number of neighboring pairs. The world scales with population. The radius is capped at one third of the shorter world dimension.
- Run node test.js from the project root to check physics using Node.js.

## Publish on Render

1. Upload the extracted files to a GitHub repository. Keep render.yaml at the root beside the public folder.
2. In the Render dashboard choose New > Blueprint. Connect that repository, review the static site and deploy it.
3. Open the generated onrender.com URL and share it.

For manual deployment choose New > Static Site, connect the repository, set the build command to echo "Static files ready" and publish directory to public. Leave the root directory empty.
