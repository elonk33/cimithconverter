# Cimith Converter

A static PDF toolbox. Open index.html in a browser, or serve this folder using:

    python3 -m http.server 8000

Then visit http://localhost:8000.

Tools include merging, splitting, rotating, extracting, deleting and reordering pages, adding watermarks and page numbers, and converting JPG/PNG images to PDF. Files are processed in the browser. Password-protected PDFs are not supported. Large files may require substantial browser memory.

The app is deployed through GitHub Pages. No build command is required.

PDF processing uses pdf-lib 1.17.1 (MIT license).
