const margin = {
  top: 40,
  right: 40,
  bottom: 70,
  left: 80
};

const width = 1000;
const height = 600;

const innerWidth = width - margin.left - margin.right;
const innerHeight = height - margin.top - margin.bottom;

const svg = d3
  .select("#chart")
  .append("svg")
  .attr("viewBox", `0 0 ${width} ${height}`)
  .attr("width", "100%");

const chart = svg
  .append("g")
  .attr(
    "transform",
    `translate(${margin.left}, ${margin.top})`
  );

const tooltip = d3.select("#tooltip");

/**
 * Format's a time in mm:ss format
 * @param {Number} totalSeconds - The total seconds eg 240 = 4:00
 * @returns {String} The formatted time in mm:ss format
 */
function formatMileTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;

  return `${minutes}:${seconds
    .toFixed(2)
    .padStart(5, "0")}`;
}

d3.csv(
  "data/mens_mile_world_record_progression.csv",
  row => ({
    ...row,
    date: d3.timeParse("%Y-%m-%d")(row.date),
    year: +row.year,
    timeSeconds: +row.time_seconds
  })
)
  .then(drawChart)
  .catch(error => {
    console.error("Could not load data:", error);
  });

function drawChart(data) {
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
  drawRecordPoints(data, xScale, yScale);
}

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

  chart
    .append("g")
    .call(yAxis);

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

function drawRecordPoints(data, xScale, yScale) {
  chart
    .selectAll(".record-point")
    .data(data)
    .join("circle")
    .attr("class", "record-point")
    .attr("cx", d => xScale(d.date))
    .attr("cy", d => yScale(d.timeSeconds))
    .attr("r", 5)
    .on("mouseover", showTooltip)
    .on("mousemove", moveTooltip)
    .on("mouseout", hideTooltip);
}

function showTooltip(event, d) {
  d3.select(event.currentTarget)
    .attr("r", 8);

  tooltip
    .style("display", "block")
    .html(`
      <strong>${d.athlete}</strong><br>
      Time: ${d.time}<br>
      Date: ${d3.timeFormat("%B %d, %Y")(d.date)}<br>
      Country: ${d.country_code}<br>
      Location: ${d.location}
    `);
}

function moveTooltip(event) {
  tooltip
    .style("left", `${event.pageX + 15}px`)
    .style("top", `${event.pageY - 20}px`);
}

function hideTooltip(event) {
  d3.select(event.currentTarget)
    .attr("r", 5);

  tooltip.style("display", "none");
}