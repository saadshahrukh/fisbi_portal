"use client";

import { useState, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";

// Worker setup
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export default function PdfViewer({ fileUrl }) {
  const [pdfData, setPdfData] = useState(null);
  const [numPages, setNumPages] = useState(null);

  useEffect(() => {
    const loadPdf = async () => {
      try {
        console.log("📥 Fetching PDF from server:", fileUrl);

        // agar fileUrl already blob hai → dobara fetch mat karo
        if (fileUrl.startsWith("blob:")) {
          console.log("⚡ Using existing blob url, no fetch");
          setPdfData(fileUrl); // pass blob url directly
          return;
        }

        // otherwise normal fetch
        const response = await fetch(fileUrl);
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);

        const blob = await response.blob();
        console.log("✅ Blob fetched, buffer size:", blob.size);

        // Convert to object URL (not Uint8Array this time)
        const objectUrl = URL.createObjectURL(blob);
        console.log("🔗 Object URL created:", objectUrl);

        setPdfData(objectUrl);
      } catch (error) {
        console.error("❌ Error loading PDF:", error);
      }
    };

    loadPdf();
  }, [fileUrl]);

  function onDocumentLoadSuccess({ numPages }) {
    console.log("📄 PDF loaded with pages:", numPages);
    setNumPages(numPages);
  }

  return (
    <div style={{ width: "100%", height: "70vh", overflow: "auto" }}>
      {!pdfData && <p>⏳ Loading PDF...</p>}

      {pdfData && (
        <Document
          file={pdfData} // blob url ya object url pass karo
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={(err) => console.error("❌ PDF render error:", err)}
          loading={<p>⚡ Rendering PDF...</p>}
        >
          {Array.from(new Array(numPages), (_, index) => (
            <Page
              key={`page_${index + 1}`}
              pageNumber={index + 1}
              width={800}
              renderAnnotationLayer={false}
              renderTextLayer={false}
            />
          ))}
        </Document>
      )}
    </div>
  );
}
