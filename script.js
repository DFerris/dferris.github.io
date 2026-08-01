import { drawChart } from "./modules/chart.js";
import { createSceneController } from "./modules/scene-controller.js";
import { scenes } from "./modules/scenes.js";

/**
 * Calculates a person's completed age on a specific date.
 *
 * @param {Date} birthDate - Person's date of birth.
 * @param {Date} eventDate - Date on which the event occurred.
 * @returns {number} Completed years of age on the event date.
 */
function calculateAge(birthDate, eventDate) {
  let age = eventDate.getFullYear() - birthDate.getFullYear();
  const birthdayHasOccurred = eventDate.getMonth() > birthDate.getMonth()
    || (eventDate.getMonth() === birthDate.getMonth()
      && eventDate.getDate() >= birthDate.getDate());

  if (!birthdayHasOccurred) {
    age -= 1;
  }

  return age;
}

/**
 * Converts a CSV row into the values used by the chart.
 *
 * @param {Object} row - Raw row returned by D3's CSV loader.
 * @returns {Object} Parsed world-record observation.
 */
function parseRecord(row) {
  const date = d3.timeParse("%Y-%m-%d")(row.date);
  const birthDate = d3.timeParse("%Y-%m-%d")(row.birth_date);

  return {
    ...row,
    recordNumber: +row.record_number,
    ageAtRecord: calculateAge(birthDate, date),
    birthDate,
    date,
    year: +row.year,
    timeSeconds: +row.time_seconds
  };
}

/**
 * Reports a chart data-loading failure.
 *
 * @param {Error} error - Error raised while loading or drawing chart data.
 * @returns {void}
 */
function handleDataError(error) {
  console.error("Could not load data:", error);
}

/**
 * Draws the chart and connects scene changes to chart highlighting.
 *
 * @param {Array<Object>} data - Parsed mile world-record observations.
 * @returns {void}
 */
function initializeStory(data) {
  const highlightScene = drawChart(data);
  createSceneController(scenes, highlightScene);
}

const data = d3.csv(
  "data/mens_mile_world_record_progression.csv",
  parseRecord
)
  .then(initializeStory)
  .catch(handleDataError);
