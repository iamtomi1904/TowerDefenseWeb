import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function runs(text) {
  return text.split('\n').map((line, i) => (i ? '<w:br/>' : '') + `<w:t xml:space="preserve">${esc(line)}</w:t>`).join('');
}

function paragraph(text, style) {
  const pr = style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : '';
  return `<w:p>${pr}<w:r>${runs(text)}</w:r></w:p>`;
}

function table(rows) {
  const border = 'w:val="single" w:sz="4" w:space="0" w:color="8A7A62"';
  const trs = rows.map((row, ri) => {
    const cells = row.map((cell) => `<w:tc><w:tcPr><w:tcW w:w="2400" w:type="dxa"/>${ri === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="E7D7B8"/>' : ''}</w:tcPr><w:p><w:r>${ri === 0 ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${esc(cell)}</w:t></w:r></w:p></w:tc>`).join('');
    return `<w:tr>${cells}</w:tr>`;
  }).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top ${border}/><w:left ${border}/><w:bottom ${border}/><w:right ${border}/><w:insideH ${border}/><w:insideV ${border}/></w:tblBorders></w:tblPr>${trs}</w:tbl>`;
}

function markdownToBody(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let para = [];
  let bullets = [];
  let grid = [];
  const flushPara = () => { if (para.length) { out.push(paragraph(para.join(' '))); para = []; } };
  const flushBullets = () => { if (bullets.length) { for (const item of bullets) out.push(paragraph(item)); bullets = []; } };
  const flushGrid = () => { if (grid.length) { out.push(table(grid.filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell.trim()))))); grid = []; } };
  for (const line of lines) {
    if (line.startsWith('|')) {
      flushPara(); flushBullets();
      grid.push(line.split('|').slice(1, -1).map((cell) => cell.trim()));
      continue;
    }
    flushGrid();
    if (!line.trim()) { flushPara(); flushBullets(); continue; }
    if (line.startsWith('# ')) { flushPara(); flushBullets(); out.push(paragraph(line.slice(2), 'Heading1')); continue; }
    if (line.startsWith('## ')) { flushPara(); flushBullets(); out.push(paragraph(line.slice(3), 'Heading2')); continue; }
    if (line.startsWith('### ')) { flushPara(); flushBullets(); out.push(paragraph(line.slice(4), 'Heading3')); continue; }
    if (line.startsWith('- ')) { flushPara(); bullets.push('• ' + line.slice(2)); continue; }
    bullets.length ? bullets[bullets.length - 1] += ' ' + line.trim() : para.push(line.trim());
  }
  flushPara(); flushBullets(); flushGrid();
  return out.join('');
}

function pack(mdPath, docxPath) {
  const body = markdownToBody(readFileSync(mdPath, 'utf8'));
  const dir = resolve('docs/.docx-tmp');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(resolve(dir, '_rels'), { recursive: true });
  mkdirSync(resolve(dir, 'word/_rels'), { recursive: true });
  writeFileSync(resolve(dir, '[Content_Types].xml'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`);
  writeFileSync(resolve(dir, '_rels/.rels'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`);
  writeFileSync(resolve(dir, 'word/_rels/document.xml.rels'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);
  writeFileSync(resolve(dir, 'word/styles.xml'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:style w:type="paragraph" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri"/><w:sz w:val="22"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="32"/><w:color w:val="3E4A34"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="5C4632"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="6E5A3E"/></w:rPr></w:style>
</w:styles>`);
  writeFileSync(resolve(dir, 'word/document.xml'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`);
  rmSync(docxPath, { force: true });
  const ps = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$dest = '${docxPath.replace(/\\/g, '\\\\')}'
$zip = [System.IO.Compression.ZipFile]::Open($dest, [System.IO.Compression.ZipArchiveMode]::Create)
function Add([string]$name, [string]$file) {
  $entry = $zip.CreateEntry($name, [System.IO.Compression.CompressionLevel]::Optimal)
  $stream = $entry.Open()
  $bytes = [System.IO.File]::ReadAllBytes($file)
  $stream.Write($bytes, 0, $bytes.Length)
  $stream.Close()
}
Add '[Content_Types].xml' '${resolve(dir, '[Content_Types].xml').replace(/\\/g, '\\\\')}'
Add '_rels/.rels' '${resolve(dir, '_rels/.rels').replace(/\\/g, '\\\\')}'
Add 'word/document.xml' '${resolve(dir, 'word/document.xml').replace(/\\/g, '\\\\')}'
Add 'word/styles.xml' '${resolve(dir, 'word/styles.xml').replace(/\\/g, '\\\\')}'
Add 'word/_rels/document.xml.rels' '${resolve(dir, 'word/_rels/document.xml.rels').replace(/\\/g, '\\\\')}'
$zip.Dispose()
`;
  execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
  rmSync(dir, { recursive: true, force: true });
}

const [md, docx] = process.argv.slice(2);
pack(resolve(md), resolve(docx));
