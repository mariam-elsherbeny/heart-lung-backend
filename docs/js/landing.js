import { createViewer } from "./viewer.js";
import { placements } from "./placements.js";

// Loading screen, then the welcome screen, then the page.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function intro() {
  const preloader = document.getElementById("preloader");
  for (let percent = 0; percent <= 100; percent += 4) {
    document.getElementById("loading-percentage").textContent = `${percent}%`;
    await wait(40);
  }
  preloader.classList.add("hide");
  await wait(700);
  preloader.remove();
  await wait(1500);
  document.body.classList.add("loaded");
}
intro();

// Fade sections in, and load the 3D models only when their boxes are near.
const reveal = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    target.classList.add("visible");
    reveal.unobserve(target);
  }
}, { threshold: 0.15 });
document.querySelectorAll("section").forEach((section) => reveal.observe(section));

const models = {
  "heart-viewer": ["heart", "Normalmotion.glb", { ...placements["Normalmotion.glb"], offset: [-0.507, -2.409, 1.453], size: 0.42 }],
  "lungs-viewer": ["lungs", "normal-lung.glb", placements["normal-lung.glb"]],
};
const near = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    near.unobserve(target);
    const [organ, file, placement] = models[target.id];
    try {
      createViewer(target, { [file]: placement }, { preview: true })
        .show(organ, file)
        .catch((error) => { console.error(error); target.textContent = "The 3D model didn't load."; });
    } catch (error) {
      console.error(error);
      target.textContent = "This browser can't show 3D graphics.";
    }
  }
}, { rootMargin: "300px" });
for (const id of Object.keys(models)) near.observe(document.getElementById(id));
