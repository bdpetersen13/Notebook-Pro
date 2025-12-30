const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');

const templatesDir = '/Users/brandonpetersen/Downloads/Meeting_Template';
const outputDir = path.join(__dirname, '../template-analysis');

// Create output directory
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function extractTemplate(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    const fileName = path.basename(filePath, '.docx');

    // Save as text
    fs.writeFileSync(
      path.join(outputDir, `${fileName}.txt`),
      result.value
    );

    console.log(`✓ Extracted: ${fileName}`);
    return {
      name: fileName,
      content: result.value
    };
  } catch (error) {
    console.error(`✗ Error extracting ${filePath}:`, error.message);
    return null;
  }
}

async function main() {
  const files = fs.readdirSync(templatesDir)
    .filter(f => f.endsWith('.docx'));

  console.log(`Found ${files.length} templates\n`);

  const templates = [];
  for (const file of files) {
    const result = await extractTemplate(path.join(templatesDir, file));
    if (result) {
      templates.push(result);
    }
  }

  // Create summary
  const summary = templates.map(t => ({
    name: t.name,
    sections: t.content.split('\n').filter(line => line.trim().length > 0).length,
    preview: t.content.substring(0, 200) + '...'
  }));

  fs.writeFileSync(
    path.join(outputDir, 'summary.json'),
    JSON.stringify(summary, null, 2)
  );

  console.log(`\n✓ Extraction complete! Files saved to: ${outputDir}`);
}

main();
