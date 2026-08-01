export const scenes = [
  {
    id: 0,
    title: "The four-minute barrier",
    description: "The record edged downward for decades before Roger Bannister broke four minutes in 1954.",
    startRecordNumber: 1,
    endRecordNumber: 14,
    annotationIds: ["bannister"]
  },
  {
    id: 1,
    title: "Progress accelerates",
    description: "After Bannister, runners steadily lowered the record to El Guerrouj's 3:43.13 in 1999.",
    startRecordNumber: 14,
    endRecordNumber: 32,
    annotationIds: ["bannister", "el-guerrouj"]
  },
  {
    id: 2,
    title: "A 27-year record falls",
    description: "Josh Kerr ran 3:42.66 in 2026, breaking El Guerrouj's long-standing mile record.",
    startRecordNumber: 32,
    endRecordNumber: 33,
    annotationIds: ["record-gap", "kerr"]
  },
  {
    id: 3,
    title: "Explore the record progression",
    description: "Hover over any point to inspect more than a century of mile world records.",
    startRecordNumber: null,
    endRecordNumber: null,
    annotationIds: [],
    explorationEnabled: true
  }
];

export const annotations = {
  bannister: {
    athlete: "Roger Bannister",
    heading: "THE BARRIER FALLS",
    lines: [
      "Bannister ran 3:59.4 in 1954,",
      "the first mile under four minutes."
    ]
  },
  "el-guerrouj": {
    athlete: "Hicham El Guerrouj",
    heading: "A RECORD FOR THE AGES",
    lines: [
      "El Guerrouj ran 3:43.13 in 1999,",
      "lowering the record by 1.26 seconds."
    ]
  },
  "record-gap": {
    athlete: "Hicham El Guerrouj",
    heading: "THE RECORD HOLDS",
    lines: [
      "The 1999 mark survived for 27 years",
      "before another runner broke it."
    ]
  },
  kerr: {
    athlete: "Josh Kerr",
    heading: "A NEW WORLD RECORD",
    lines: [
      "Kerr ran 3:42.66 in 2026,",
      "cutting 0.47 seconds from the record."
    ]
  }
};
