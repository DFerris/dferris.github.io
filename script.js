// Example dataset
const data = [
  { label: "A", value: 12 },
  { label: "B", value: 25 },
  { label: "C", value: 18 },
  { label: "D", value: 32 },
  { label: "E", value: 21 }
];

// Chart dimensions
const margin = {
  top: 20,
  right: 20,
  bottom: 50,
  left: 60
};

const chartWidth = 800;
const chartHeight = 400;

const width = chartWidth - margin.left - margin.right;
const height = chartHeight - margin.top - margin.bottom;

// Create the SVG
const svg = d3
  .select("#chart")
  .append("svg")
  .attr("viewBox", `0 0 ${chartWidth} ${chartHeight}`)
  .attr("role", "img")
  .attr("aria-labelledby", "chart-description");

// Create the inner chart group
const chart = svg
  .append("g")
  .attr("transform", `translate(${margin.left}, ${margin.top})`);

// Scales
const xScale = d3
  .scaleBand()
  .domain(data.map(d => d.label))
  .range([0, width])
  .padding(0.2);

const yScale = d3
  .scaleLinear()
  .domain([0, d3.max(data, d => d.value)])
  .nice()
  .range([height, 0]);

// Draw bars
chart
  .selectAll(".bar")
  .data(data)
  .join("rect")
  .attr("class", "bar")
  .attr("x", d => xScale(d.label))
  .attr("y", d => yScale(d.value))
  .attr("width", xScale.bandwidth())
  .attr("height", d => height - yScale(d.value));

// Add value labels
chart
  .selectAll(".value-label")
  .data(data)
  .join("text")
  .attr("class", "value-label")
  .attr("x", d => xScale(d.label) + xScale.bandwidth() / 2)
  .attr("y", d => yScale(d.value) - 8)
  .attr("text-anchor", "middle")
  .text(d => d.value);

// X axis
chart
  .append("g")
  .attr("transform", `translate(0, ${height})`)
  .call(d3.axisBottom(xScale));

// Y axis
chart
  .append("g")
  .call(d3.axisLeft(yScale));

// X-axis label
svg
  .append("text")
  .attr("class", "axis-label")
  .attr("x", margin.left + width / 2)
  .attr("y", chartHeight - 8)
  .attr("text-anchor", "middle")
  .text("Category");

// Y-axis label
svg
  .append("text")
  .attr("class", "axis-label")
  .attr("transform", "rotate(-90)")
  .attr("x", -(margin.top + height / 2))
  .attr("y", 18)
  .attr("text-anchor", "middle")
  .text("Value");
