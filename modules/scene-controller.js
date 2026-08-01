import { currentScene, setCurrentScene } from "./state.js";

/**
 * Creates the scene navigation controls and message renderer.
 *
 * @param {Array<Object>} scenes - Ordered scene configuration objects.
 * @param {function(): void} onSceneChange - Runs when a scene is activated.
 * @returns {{showScene: function(number): void}} Public controller methods.
 */
export function createSceneController(scenes, onSceneChange) {
  const controls = document.querySelector("#scene-controls");
  const sceneKicker = document.querySelector("#scene-kicker");
  const sceneTitle = document.querySelector("#scene-title");
  const sceneDescription = document.querySelector("#scene-description");

  /**
   * Activates a scene and updates its message and navigation state.
   *
   * @param {number} index - Zero-based index of the scene to display.
   * @returns {void}
   */
  function showScene(index) {
    const scene = scenes[index];

    sceneKicker.textContent = scene.explorationEnabled
      ? "Explore"
      : `Scene ${index + 1} of ${scenes.length - 1}`;
    sceneTitle.textContent = scene.title;
    sceneDescription.textContent = scene.description;
    setCurrentScene(index, scene);
    onSceneChange();

    controls.querySelectorAll("[data-scene-index]").forEach(button => {
      const isActive = Number(button.dataset.sceneIndex) === currentScene;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-current", isActive ? "step" : "false");
    });

    controls.querySelector("[data-action='previous']").disabled =
      currentScene === 0;
    controls.querySelector("[data-action='next']").disabled =
      currentScene === scenes.length - 1;
  }

  /**
   * Moves between scenes when the user presses a horizontal arrow key.
   *
   * @param {KeyboardEvent} event - Keyboard event from the document.
   * @returns {void}
   */
  function handleArrowNavigation(event) {
    if (event.key === "ArrowLeft" && currentScene > 0) {
      event.preventDefault();
      showScene(currentScene - 1);
    }

    if (event.key === "ArrowRight" && currentScene < scenes.length - 1) {
      event.preventDefault();
      showScene(currentScene + 1);
    }
  }

  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.dataset.action = "previous";
  previousButton.textContent = "Previous";
  previousButton.setAttribute("aria-keyshortcuts", "ArrowLeft");
  previousButton.addEventListener("click", () => showScene(currentScene - 1));
  controls.append(previousButton);

  scenes.forEach((scene, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.sceneIndex = index;
    button.textContent = scene.explorationEnabled ? "Explore" : index + 1;
    button.setAttribute(
      "aria-label",
      scene.explorationEnabled
        ? "Open full chart exploration"
        : `Show scene ${index + 1}: ${scene.title}`
    );
    button.addEventListener("click", () => showScene(index));
    controls.append(button);
  });

  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.dataset.action = "next";
  nextButton.textContent = "Next";
  nextButton.setAttribute("aria-keyshortcuts", "ArrowRight");
  nextButton.addEventListener("click", () => showScene(currentScene + 1));
  controls.append(nextButton);

  document.addEventListener("keydown", handleArrowNavigation);

  showScene(0);

  return { showScene };
}
