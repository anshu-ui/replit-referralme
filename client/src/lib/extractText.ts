import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import mammoth from "mammoth";
import Tesseract from "tesseract.js";

GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js";

export const extractTextFromFile = async (file: File): Promise<string> => {
  const fileType = file.type;

  if (fileType === "application/pdf") {
    try {
      const buffer = await file.arrayBuffer();
      const pdf = await getDocument({ data: buffer }).promise;

      let text = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item: any) => item.str);
        text += strings.join(" ") + "\n";
      }

      if (text.trim().length < 50) {
        const ocrText = await extractTextWithOCR(file);
        if (ocrText.trim().length < 50) throw new Error("Unable to extract readable text from resume.");
        return ocrText;
      }

      return text;
    } catch (error: any) {
      throw new Error(`Failed to read file: ${error.message || "Invalid PDF structure"}`);
    }
  }

  if (
    fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    file.name.endsWith(".docx")
  ) {
    try {
      const buffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer: buffer });
      const text = result.value;
      if (text.trim().length < 50) throw new Error("DOCX file does not contain enough readable text.");
      return text;
    } catch (err: any) {
      throw new Error("Failed to read DOCX file.");
    }
  }

  throw new Error("Unsupported file format. Only PDF and DOCX files are supported.");
};

const extractTextWithOCR = async (file: File): Promise<string> => {
  const buffer = await file.arrayBuffer();
  const blob = new Blob([buffer], { type: file.type });
  const imageUrl = URL.createObjectURL(blob);

  const result = await Tesseract.recognize(imageUrl, 'eng', { logger: () => {} });
  return result.data.text || "";
};
