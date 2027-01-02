// Mermaid removes any element that has the id it is about to draw with (also that id after "d" or "i"),
// so the id of a drawing must be one the post cannot have. Heading ids are lowercased: keep the capitals.
export const drawingId = (n) => `MermaidDrawing-${n}`;
