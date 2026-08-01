/** Zero-based index of the active story scene. */
export let currentScene = 0;

/** Record currently displayed in the tooltip, or null when none is selected. */
export let selectedRecord = null;

/** Whether free-form record exploration is enabled. */
export let explorationEnabled = false;

/** First record number emphasized by the active scene. */
export let startRecordNumber = null;

/** Last record number emphasized by the active scene. */
export let endRecordNumber = null;

/** Annotation identifiers visible in the active scene. */
export let annotationIds = [];

/**
 * Updates the shared state for a newly activated scene.
 *
 * @param {number} index - Zero-based index of the active scene.
 * @param {Object} scene - Active scene configuration.
 * @returns {void}
 */
export function setCurrentScene(index, scene) {
  currentScene = index;
  startRecordNumber = scene.startRecordNumber;
  endRecordNumber = scene.endRecordNumber;
  annotationIds = [...scene.annotationIds];
  explorationEnabled = scene.explorationEnabled ?? false;
  selectedRecord = null;
}

/**
 * Stores the record currently displayed in the tooltip.
 *
 * @param {Object|null} record - Selected record, or null to clear it.
 * @returns {void}
 */
export function setSelectedRecord(record) {
  selectedRecord = record;
}
