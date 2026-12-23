export async function extractTextFromPdf(file: File): Promise<string> {
    const pdfjsLib = await import("pdfjs-dist");

    // Use CDN worker matching installed pdfjs-dist version to avoid bundling issues
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ");
        fullText += `\n--- Page ${i} ---\n${pageText}`;
    }

    return fullText.trim();
}