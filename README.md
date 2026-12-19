# Cimith Converter

A static PDF toolbox. Open index.html in a browser, or serve this folder using:

    python3 -m http.server 8000

Then visit http://localhost:8000.

Tools include merging, splitting, rotating, extracting, deleting and reordering pages, adding watermarks and page numbers, and converting JPG/PNG images to PDF. Files are processed in the browser. Password-protected PDFs are not supported. Large files may require substantial browser memory.

To publish, upload the contents of this folder to a static hosting service such as Netlify, Vercel or Cloudflare Pages. No build command is required. Use the folder containing index.html as the publish directory.

PDF processing uses pdf-lib 1.17.1 (MIT license).
