const fs = require("fs");
const path = require("path");

// Minimal valid 3-page PDF document generator in pure JS
function createTestPdf() {
  const content1 = "BT /F1 24 Tf 50 700 Td (Hyderabad Main - Page 1) Tj /F1 14 Tf 0 -30 Td (Headline: Major Infrastructure Project Announced in City) Tj ET";
  const content2 = "BT /F1 24 Tf 50 700 Td (Telangana News - Page 2) Tj /F1 14 Tf 0 -30 Td (Headline: Agriculture and Tech Hubs Expand Across District) Tj ET";
  const content3 = "BT /F1 24 Tf 50 700 Td (Sports & Business - Page 3) Tj /F1 14 Tf 0 -30 Td (Headline: Local Team Wins Regional Championship) Tj ET";

  const pdf = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R 4 0 R 5 0 R] /Count 3 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 6 0 R >> >> /Contents 7 0 R >>
endobj
4 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 6 0 R >> >> /Contents 8 0 R >>
endobj
5 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 6 0 R >> >> /Contents 9 0 R >>
endobj
6 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
7 0 obj
<< /Length ${content1.length} >>
stream
${content1}
endstream
endobj
8 0 obj
<< /Length ${content2.length} >>
stream
${content2}
endstream
endobj
9 0 obj
<< /Length ${content3.length} >>
stream
${content3}
endstream
endobj
xref
0 10
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000125 00000 n 
0000000253 00000 n 
0000000381 00000 n 
0000000509 00000 n 
0000000581 00000 n 
0000000732 00000 n 
0000000883 00000 n 
trailer
<< /Size 10 /Root 1 0 R >>
startxref
1033
%%EOF`;

  const outputPath = path.join(process.cwd(), "test-newspaper.pdf");
  fs.writeFileSync(outputPath, pdf);
  console.log("Successfully created test PDF at:", outputPath);
}

createTestPdf();
