FROM python:3.12-slim

ENV DEBIAN_FRONTEND=noninteractive

# Install LibreOffice (writer for docx, calc for xlsx, impress for pptx, headless)
#
# Font packages, and why each one matters for PDF<->Word fidelity:
#  - fonts-dejavu, fonts-liberation: general-purpose + Arial/Times New Roman/
#    Courier New metric-compatible substitutes.
#  - fonts-crosextra-carlito: metric-compatible substitute for Calibri, which
#    has been Word's default body font since Word 2007. Without this, any
#    document using Calibri (the vast majority of real-world .docx files and
#    Word-exported PDFs) gets silently substituted to a fallback font by
#    LibreOffice/pdf2docx during conversion.
#  - fonts-crosextra-caladea: metric-compatible substitute for Cambria, Word's
#    default heading font, for the same reason.
#
# Font substitution doesn't just change how text looks: because bold/italic
# are frequently separate font *files* (e.g. "Calibri-Bold") rather than a
# style flag, losing the correct font family can also silently drop true
# bold/italic rendering, which is why this was showing up as broader
# "formatting not preserved" rather than only a font mismatch.
#
# Deliberately NOT using ttf-mscorefonts-installer here: unlike normal apt
# packages, its post-install script fetches the actual Microsoft font files
# from an external server at build time (Debian isn't allowed to redistribute
# them directly), which fails in build environments that restrict outbound
# network access during the build step -- exactly what happened on Render.
# Carlito/Caladea plus Liberation cover the fonts that actually matter here
# without that external dependency.
RUN apt-get update && apt-get install -y --no-install-recommends \
    libreoffice-writer \
    libreoffice-calc \
    libreoffice-impress \
    libreoffice-core \
    fonts-dejavu \
    fonts-liberation \
    fonts-crosextra-carlito \
    fonts-crosextra-caladea \
    tesseract-ocr \
    tesseract-ocr-eng \
    && fc-cache -f \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py converter.py ./

# Where uploaded/converted files are temporarily stored
ENV CONVERTER_TMP_DIR=/tmp/converter_jobs
RUN mkdir -p /tmp/converter_jobs

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
