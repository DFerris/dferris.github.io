import { annotations } from "./scenes.js";
import {
  annotationIds,
  endRecordNumber,
  explorationEnabled,
  setSelectedRecord,
  startRecordNumber
} from "./state.js";

const dimensions = {
  width: 1000,
  height: 520,
  margin: {
    top: 40,
    right: 40,
    bottom: 70,
    left: 80
  }
};

const pointRadius = 2;
const focusPointRadius = 8;
const annotationWidth = 250;
const annotationHeight = 72;


const { width, height, margin } = dimensions;
const innerWidth = width - margin.left - margin.right;
const innerHeight = height - margin.top - margin.bottom;

const svg = d3
  .select("#chart")
  .append("svg")
  .attr("viewBox", `0 0 ${width} ${height}`)
  .attr("width", "100%")
  .attr("role", "img")
  .attr(
    "aria-label",
    "Men's mile world-record progression from 1913 through 2026"
  );

const chart = svg
  .append("g")
  .attr("transform", `translate(${margin.left}, ${margin.top})`);

const tooltip = d3.select("#tooltip");

/**
 * Caps the chart height to the vertical space remaining in the viewport.
 *
 * @returns {void}
 */
function fitChartToViewport() {
  const chartTop = svg.node().getBoundingClientRect().top;
  const availableHeight = Math.max(360, window.innerHeight - chartTop - 20);
  const containerWidth = svg.node().parentElement.clientWidth;
  const fittedWidth = Math.min(
    containerWidth,
    availableHeight * width / height
  );

  svg.style("width", `${fittedWidth}px`);
}

window.addEventListener("resize", fitChartToViewport);

const countryCodeMap = {
  ALG: "dz",
  GBR: "gb",
  USA: "us",
  AUS: "au",
  NZL: "nz",
  SWE: "se",
  FIN: "fi",
  FRA: "fr",
  KEN: "ke",
  MAR: "ma",
  TAN: "tz"
};

/**
 * Formats a duration in seconds as a minute-and-second mile time.
 *
 * @param {number} totalSeconds - Duration in seconds.
 * @returns {string} The formatted time in m:ss.ss format.
 */
function formatMileTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;

  return `${minutes}:${seconds.toFixed(2).padStart(5, "0")}`;
}

/**
 * Draws the complete mile world-record progression chart.
 *
 * @param {Array<Object>} data - Parsed mile world-record observations.
 * @returns {function(): void} Function that highlights the active scene's records.
 */
export function drawChart(data) {
  const xScale = d3
    .scaleTime()
    .domain(d3.extent(data, d => d.date))
    .range([0, innerWidth]);

  const yScale = d3
    .scaleLinear()
    .domain([
      d3.max(data, d => d.timeSeconds) + 2,
      d3.min(data, d => d.timeSeconds) - 2
    ])
    .range([innerHeight, 0]);

  drawAxes(xScale, yScale);
  drawFourMinuteLine(yScale);
  drawRecordLine(data, xScale, yScale);
  const highlightScene = createSceneHighlighter(data, xScale, yScale);
  drawRecordPoints(data, xScale, yScale);
  const updateAnnotations = createAnnotationRenderer(data, xScale, yScale);

  /**
   * Updates every chart layer affected by the active scene.
   *
   * @returns {void}
   */
  function updateScene() {
    highlightScene();
    updateAnnotations();
    fitChartToViewport();
  }

  return updateScene;
}

/**
 * Draws the horizontal and vertical chart axes and their labels.
 *
 * @param {d3.ScaleTime} xScale - Scale used for record dates.
 * @param {d3.ScaleLinear} yScale - Scale used for record times.
 * @returns {void}
 */
function drawAxes(xScale, yScale) {
  const xAxis = d3
    .axisBottom(xScale)
    .ticks(10)
    .tickFormat(d3.timeFormat("%Y"));

  const yAxis = d3
    .axisLeft(yScale)
    .ticks(8)
    .tickFormat(formatMileTime);

  chart
    .append("g")
    .attr("transform", `translate(0, ${innerHeight})`)
    .call(xAxis);

  chart.append("g").call(yAxis);

  chart
    .append("text")
    .attr("class", "axis-label")
    .attr("x", innerWidth / 2)
    .attr("y", innerHeight + 55)
    .attr("text-anchor", "middle")
    .text("Year");

  chart
    .append("text")
    .attr("class", "axis-label")
    .attr("transform", "rotate(-90)")
    .attr("x", -innerHeight / 2)
    .attr("y", -58)
    .attr("text-anchor", "middle")
    .text("Mile world-record time");
}

/**
 * Draws the horizontal reference line at four minutes.
 *
 * @param {d3.ScaleLinear} yScale - Scale used for record times.
 * @returns {void}
 */
function drawFourMinuteLine(yScale) {
  chart
    .append("line")
    .attr("class", "reference-line")
    .attr("x1", 0)
    .attr("x2", innerWidth)
    .attr("y1", yScale(240))
    .attr("y2", yScale(240));

  chart
    .append("text")
    .attr("class", "reference-label")
    .attr("x", 8)
    .attr("y", yScale(240) - 8)
    .text("Four-minute barrier");
}

/**
 * Draws the world-record progression as a step-after line.
 *
 * @param {Array<Object>} data - Mile world-record observations.
 * @param {d3.ScaleTime} xScale - Scale used for record dates.
 * @param {d3.ScaleLinear} yScale - Scale used for record times.
 * @returns {void}
 */
function drawRecordLine(data, xScale, yScale) {
  const line = d3
    .line()
    .x(d => xScale(d.date))
    .y(d => yScale(d.timeSeconds))
    .curve(d3.curveStepAfter);

  chart
    .append("path")
    .datum(data)
    .attr("class", "record-line")
    .attr("d", line);
}

/**
 * Creates a function that emphasizes records inside a scene's record range.
 *
 * @param {Array<Object>} data - Mile world-record observations.
 * @param {d3.ScaleTime} xScale - Scale used for record dates.
 * @param {d3.ScaleLinear} yScale - Scale used for record times.
 * @returns {function(): void} Scene highlighting function.
 */
function createSceneHighlighter(data, xScale, yScale) {
  const line = d3
    .line()
    .x(d => xScale(d.date))
    .y(d => yScale(d.timeSeconds))
    .curve(d3.curveStepAfter);

  const highlightedLine = chart
    .append("path")
    .attr("class", "scene-record-line");

  /**
   * Highlights records whose sequence numbers fall within the active scene state.
   *
   * @returns {void}
   */
  function highlightScene() {
    const hasRecordRange = Number.isFinite(startRecordNumber)
      && Number.isFinite(endRecordNumber);
    const sceneData = hasRecordRange
      ? data.filter(d =>
        d.recordNumber >= startRecordNumber
        && d.recordNumber <= endRecordNumber
      )
      : [];

    highlightedLine
      .datum(sceneData)
      .attr("d", line);

    chart
      .selectAll(".record-point")
      .classed(
        "is-in-scene",
        d => hasRecordRange
          && d.recordNumber >= startRecordNumber
          && d.recordNumber <= endRecordNumber
      )
      .classed("is-exploration-enabled", explorationEnabled)
      .classed("is-interactive", explorationEnabled)
      .attr("r", pointRadius);

    setSelectedRecord(null);
    tooltip.style("display", "none");
  }

  return highlightScene;
}

/**
 * Draws an interactive point for every world-record observation.
 *
 * @param {Array<Object>} data - Mile world-record observations.
 * @param {d3.ScaleTime} xScale - Scale used for record dates.
 * @param {d3.ScaleLinear} yScale - Scale used for record times.
 * @returns {void}
 */
function drawRecordPoints(data, xScale, yScale) {
  chart
    .selectAll(".record-point")
    .data(data)
    .join("circle")
    .attr("class", "record-point")
    .attr("cx", d => xScale(d.date))
    .attr("cy", d => yScale(d.timeSeconds))
    .attr("r", pointRadius)
    .on("mouseover", showTooltip)
    .on("mousemove", moveTooltip)
    .on("mouseout", hideTooltip);
}

/**
 * Converts the step-after record line into horizontal and vertical segments.
 *
 * @param {Array<Object>} data - Mile world-record observations.
 * @param {d3.ScaleTime} xScale - Scale used for record dates.
 * @param {d3.ScaleLinear} yScale - Scale used for record times.
 * @returns {Array<Object>} Axis-aligned line segments in chart coordinates.
 */
function getRecordLineSegments(data, xScale, yScale) {
  const segments = [];

  for (let index = 1; index < data.length; index += 1) {
    const previous = data[index - 1];
    const current = data[index];
    const previousX = xScale(previous.date);
    const currentX = xScale(current.date);
    const previousY = yScale(previous.timeSeconds);
    const currentY = yScale(current.timeSeconds);

    segments.push({ x1: previousX, y1: previousY, x2: currentX, y2: previousY });
    segments.push({ x1: currentX, y1: previousY, x2: currentX, y2: currentY });
  }

  return segments;
}

/**
 * Tests whether a line segment crosses or approaches an annotation box.
 *
 * @param {Object} segment - Axis-aligned chart line segment.
 * @param {Object} box - Candidate annotation rectangle.
 * @returns {boolean} Whether the segment intersects the padded rectangle.
 */
function segmentOverlapsBox(segment, box) {
  const padding = 10;
  const left = box.x - padding;
  const right = box.x + box.width + padding;
  const top = box.y - padding;
  const bottom = box.y + box.height + padding;
  const segmentLeft = Math.min(segment.x1, segment.x2);
  const segmentRight = Math.max(segment.x1, segment.x2);
  const segmentTop = Math.min(segment.y1, segment.y2);
  const segmentBottom = Math.max(segment.y1, segment.y2);

  return segmentRight >= left
    && segmentLeft <= right
    && segmentBottom >= top
    && segmentTop <= bottom;
}

/**
 * Tests whether two annotation rectangles overlap.
 *
 * @param {Object} first - First annotation rectangle.
 * @param {Object} second - Second annotation rectangle.
 * @returns {boolean} Whether the rectangles overlap.
 */
function boxesOverlap(first, second) {
  const gap = 12;

  return first.x < second.x + second.width + gap
    && first.x + first.width + gap > second.x
    && first.y < second.y + second.height + gap
    && first.y + first.height + gap > second.y;
}

/**
 * Chooses the least obstructive annotation position around a record point.
 *
 * @param {Object} annotation - Annotation with target point coordinates.
 * @param {Array<Object>} segments - Record-line segments to avoid.
 * @param {Array<Object>} occupiedBoxes - Annotation and interface areas to avoid.
 * @returns {Object} Positioned annotation rectangle.
 */
function chooseAnnotationPosition(annotation, segments, occupiedBoxes) {
  const gap = 24;
  const candidatePositions = [
    { x: annotation.pointX - annotationWidth - gap, y: annotation.pointY - annotationHeight - gap },
    { x: annotation.pointX + gap, y: annotation.pointY - annotationHeight - gap },
    { x: annotation.pointX - annotationWidth - gap, y: annotation.pointY + gap },
    { x: annotation.pointX + gap, y: annotation.pointY + gap },
    { x: annotation.pointX - annotationWidth / 2, y: annotation.pointY - annotationHeight - 60 },
    { x: annotation.pointX - annotationWidth / 2, y: annotation.pointY + 60 },
    { x: annotation.pointX - annotationWidth - 160, y: annotation.pointY - annotationHeight / 2 },
    { x: annotation.pointX + 160, y: annotation.pointY - annotationHeight / 2 }
  ];

  for (let y = 0; y <= innerHeight - annotationHeight; y += 36) {
    for (let x = 0; x <= innerWidth - annotationWidth; x += 50) {
      candidatePositions.push({ x, y });
    }
  }

  const candidates = candidatePositions.map(candidate => ({
    x: Math.max(0, Math.min(innerWidth - annotationWidth, candidate.x)),
    y: Math.max(0, Math.min(innerHeight - annotationHeight, candidate.y)),
    width: annotationWidth,
    height: annotationHeight
  }));

  return candidates.reduce((best, candidate) => {
    const linePenalty = segments.filter(segment =>
      segmentOverlapsBox(segment, candidate)
    ).length * 100;
    const collisionPenalty = occupiedBoxes.filter(box =>
      boxesOverlap(box, candidate)
    ).length * 1000;
    const distancePenalty = Math.hypot(
      candidate.x + annotationWidth / 2 - annotation.pointX,
      candidate.y + annotationHeight / 2 - annotation.pointY
    ) / 100;
    const score = linePenalty + collisionPenalty + distancePenalty;

    return !best || score < best.score ? { ...candidate, score } : best;
  }, null);
}

/**
 * Creates the renderer for persistent scene annotations.
 *
 * @param {Array<Object>} data - Mile world-record observations.
 * @param {d3.ScaleTime} xScale - Scale used for record dates.
 * @param {d3.ScaleLinear} yScale - Scale used for record times.
 * @returns {function(): void} Annotation update function.
 */
function createAnnotationRenderer(data, xScale, yScale) {
  const lineSegments = getRecordLineSegments(data, xScale, yScale);
  lineSegments.push({
    x1: 0,
    y1: yScale(240),
    x2: innerWidth,
    y2: yScale(240)
  });
  const annotationLayer = chart
    .append("g")
    .attr("class", "annotation-layer");

  /**
   * Resolves active annotation IDs to definitions and chart coordinates.
   *
   * @returns {Array<Object>} Renderable annotation objects.
   */
  function getActiveAnnotations() {
    const occupiedBoxes = [];

    return annotationIds
      .map(id => ({ id, ...annotations[id] }))
      .filter(annotation => annotation.athlete)
      .map(annotation => {
        const record = data.find(d => d.athlete === annotation.athlete);

        const positionedAnnotation = {
          ...annotation,
          pointX: xScale(record.date),
          pointY: yScale(record.timeSeconds)
        };

        const position = chooseAnnotationPosition(
          positionedAnnotation,
          lineSegments,
          occupiedBoxes
        );
        occupiedBoxes.push(position);

        return { ...positionedAnnotation, ...position };
      });
  }

  /**
   * Draws the annotations selected by the active scene state.
   *
   * @returns {void}
   */
  function updateAnnotations() {
    const activeAnnotations = getActiveAnnotations();
    const groups = annotationLayer
      .selectAll(".chart-annotation")
      .data(activeAnnotations, d => d.id)
      .join(
        enter => {
          const group = enter
            .append("g")
            .attr("class", "chart-annotation");

          group.append("line").attr("class", "annotation-leader");
          group.append("circle").attr("class", "annotation-anchor").attr("r", 4);
          group
            .append("rect")
            .attr("class", "annotation-box")
            .attr("width", annotationWidth)
            .attr("height", annotationHeight)
            .attr("rx", 8);
          group
            .append("text")
            .attr("class", "annotation-heading")
            .attr("x", 14)
            .attr("y", 21);
          group
            .append("text")
            .attr("class", "annotation-copy")
            .attr("x", 14)
            .attr("y", 42);

          return group;
        },
        update => update,
        exit => exit.remove()
      );

    /**
     * Positions and fills one annotation group.
     *
     * @param {Object} annotation - Renderable annotation definition.
     * @returns {void}
     */
    groups.each(function renderAnnotation(annotation) {
      const calloutX = annotation.x;
      const calloutY = annotation.y;
      const group = d3.select(this);
      const relativePointX = annotation.pointX - calloutX;
      const relativePointY = annotation.pointY - calloutY;
      const leaderX = Math.max(0, Math.min(annotationWidth, relativePointX));
      const leaderY = Math.max(0, Math.min(annotationHeight, relativePointY));

      group.attr("transform", `translate(${calloutX}, ${calloutY})`);
      group
        .select(".annotation-leader")
        .attr("x1", relativePointX)
        .attr("y1", relativePointY)
        .attr("x2", leaderX)
        .attr("y2", leaderY);
      group
        .select(".annotation-anchor")
        .attr("cx", relativePointX)
        .attr("cy", relativePointY);
      group.select(".annotation-heading").text(annotation.heading);
      group
        .select(".annotation-copy")
        .selectAll("tspan")
        .data(annotation.lines)
        .join("tspan")
        .attr("x", 14)
        .attr("dy", (line, index) => index === 0 ? 0 : 17)
        .text(line => line);
    });
  }

  return updateAnnotations;
}

/**
 * Builds a flag image URL from a three-letter country code.
 *
 * @param {string} alpha3Code - Three-letter country code.
 * @returns {string|null} Flag image URL, or null for an unknown code.
 */
function getFlagUrl(alpha3Code) {
  const alpha2Code = countryCodeMap[alpha3Code];
  return alpha2Code ? `https://flagcdn.com/${alpha2Code}.svg` : null;
}

/**
 * Displays record details for the point under the pointer.
 *
 * @param {MouseEvent} event - Pointer event from the record point.
 * @param {Object} d - Record associated with the point.
 * @returns {void}
 */
function showTooltip(event, d) {
  setSelectedRecord(d);
  d3.select(event.currentTarget).attr("r", focusPointRadius);

  tooltip
    .style("display", "block")
    .html(`
      <div class="tooltip-title">${d.athlete}</div>
      <div class="tooltip-row">
        <span class="tooltip-label">Time</span>
        <span>${d.time}</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">Date</span>
        <span>${d3.timeFormat("%B %d, %Y")(d.date)}</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">Age</span>
        <span>${d.ageAtRecord} years old</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">Country</span>
        <span class="tooltip-country">
          ${d.country_code}
          <img
            class="tooltip-flag"
            src="${getFlagUrl(d.country_code)}"
            alt="${d.country_code} flag"
          >
        </span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">Location</span>
        <span>${d.location}</span>
      </div>
    `);
}

/**
 * Positions the visible tooltip beside the pointer.
 *
 * @param {MouseEvent} event - Pointer movement event.
 * @returns {void}
 */
function moveTooltip(event) {
  tooltip
    .style("left", `${event.pageX + 15}px`)
    .style("top", `${event.pageY - 20}px`);
}

/**
 * Hides the tooltip and resets the point radius.
 *
 * @param {MouseEvent} event - Pointer exit event from the record point.
 * @returns {void}
 */
function hideTooltip(event) {
  setSelectedRecord(null);
  d3.select(event.currentTarget).attr("r", pointRadius);
  tooltip.style("display", "none");
}
