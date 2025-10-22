const fs = require('fs');
const path = require('path');

const fileTypes = {
  images: ['.jpg', '.jpeg', '.png', '.gif'],
  documents: ['.pdf', '.docx', '.txt', '.xls', '.xlsx'],
  audio: ['.mp3', '.wav'],
  video: ['.mp4', '.mkv', '.avi'],
  archives: ['.zip', '.rar', '.tar', '.gz'],
};

function getFolderName(ext) {
  const extLower = ext.toLowerCase();
  for (const [mainCategory, subcategories] of Object.entries(fileTypes)) {
    if (typeof subcategories === 'object' && !Array.isArray(subcategories)) {
      // Nested category - return path.join(main, sub)
      for (const [subCategory, extensions] of Object.entries(subcategories)) {
        if (extensions.includes(extLower)) {
          return path.join(mainCategory, subCategory);
        }
      }
    } else if (Array.isArray(subcategories)) {
      // Simple category - return main only
      if (subcategories.includes(extLower)) {
        return mainCategory;
      }
    }
  }
  return 'others';
}


async function organizeFiles(dirPath) {
  if (!dirPath) {
    console.error('❌ Please provide a folder path!');
    return;
  }

  const exists = fs.existsSync(dirPath);
  if (!exists) {
    console.error('❌ Folder does not exist!');
    return;
  }

  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) continue;

    const ext = path.extname(file);
    const folderName = getFolderName(ext);
    const targetDir = path.join(dirPath, folderName);

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir);
    }

    const targetPath = path.join(targetDir, file);

    fs.renameSync(fullPath, targetPath);
    console.log(`Moved: ${file} → ${folderName}/`);
  }

  console.log('✅ Files organized successfully!');
}

const folderPath = process.argv[2];
organizeFiles(folderPath);
