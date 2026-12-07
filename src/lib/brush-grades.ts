// Existing brush records store grade codes alongside free-text specifications.
const gradeLabel = /^\s*(?:grades?|ग्रेड्स?|ग्रेड)\s*:/i;
const gradeGroup = /^\s*[A-Z]{1,5}\d+[A-Z]?\s*(?:\s*[/·]\s*[A-Z]{1,5}\d+[A-Z]?\s*)+$/i;

function gradeLine(line: string) {
  return gradeLabel.test(line) || gradeGroup.test(line);
}

export function readBrushGrades(specifications: string): string[] {
  const lines = specifications.split("\n").filter(gradeLine);
  const codes = lines.flatMap(line => line.replace(gradeLabel, "").split(/[,;/·]/));
  return [...new Set(codes.map(code => code.trim()).filter(Boolean))];
}

export function setBrushGrades(specifications: string, grades: string): string {
  const preserved = specifications.split("\n").filter(line => !gradeLine(line)).join("\n").trim();
  return [grades.trim() && "Grades: " + grades.trim(), preserved].filter(Boolean).join("\n");
}
