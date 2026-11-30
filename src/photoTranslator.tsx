import { createWorker } from "tesseract.js";
import { getSavedUri } from "./photoStore";

export const extractText = () => {
  async () => {
    const worker = await createWorker("eng");
    const {
      data: { text },
    } = await worker.recognize(getSavedUri);

    console.log(text);
  };
};
