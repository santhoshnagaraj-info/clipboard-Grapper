import { buildGoogleDriveDirectUrl, extractGoogleDriveId } from '../src/resolvers/googleDrive';
import { transformDropboxUrl } from '../src/resolvers/dropbox';
import { classifyMimeAndExt, formatBytes } from '../src/utils/mimeClassifier';
import {
  detectPlatform,
  extractFileExtension,
  extractFilenameFromContentDisposition,
  extractFilenameFromUrl,
  isValidHttpUrl,
} from '../src/utils/urlHelper';

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`  ✓ ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${testName}`);
    failed++;
  }
}

async function runTests() {
  console.log('\n--- 1. Testing URL Helper & Validation ---');
  assert(isValidHttpUrl('https://example.com/file.pdf') === true, 'Valid HTTPS URL');
  assert(isValidHttpUrl('http://sub.domain.co/path/video.mp4?v=1') === true, 'Valid HTTP URL with query');
  assert(isValidHttpUrl('ftp://example.com/file.zip') === false, 'Rejects FTP protocol');
  assert(isValidHttpUrl('not a url') === false, 'Rejects arbitrary text');

  console.log('\n--- 2. Testing Platform Detection ---');
  assert(detectPlatform('https://www.youtube.com/watch?v=dQw4w9WgXcQ').platform === 'youtube', 'YouTube watch URL');
  assert(detectPlatform('https://youtu.be/dQw4w9WgXcQ').platform === 'youtube', 'YouTube short URL');
  assert(detectPlatform('https://drive.google.com/file/d/1234567890/view').platform === 'googledrive', 'Google Drive URL');
  assert(detectPlatform('https://twitter.com/user/status/123').platform === 'twitter', 'Twitter URL');
  assert(detectPlatform('https://x.com/user/status/123').platform === 'twitter', 'X.com URL');
  assert(detectPlatform('https://dropbox.com/s/1234/doc.pdf?dl=0').platform === 'dropbox', 'Dropbox URL');
  assert(detectPlatform('https://example.com/document.pdf').platform === null, 'Generic direct URL has null platform');

  console.log('\n--- 3. Testing Google Drive & Dropbox Transforms (Phase 2) ---');
  const gdriveId = extractGoogleDriveId('https://drive.google.com/file/d/1A2B3C4D5E6F/view?usp=sharing');
  assert(gdriveId.fileId === '1A2B3C4D5E6F', 'Extracts Google Drive file ID');
  assert(
    buildGoogleDriveDirectUrl('1A2B3C4D5E6F') === 'https://drive.google.com/uc?export=download&id=1A2B3C4D5E6F&confirm=t',
    'Builds Google Drive direct download URL'
  );

  const docId = extractGoogleDriveId('https://docs.google.com/document/d/1X9Y8Z7W/edit');
  assert(docId.fileId === '1X9Y8Z7W' && docId.docType === 'doc', 'Extracts Google Docs document ID');
  assert(
    buildGoogleDriveDirectUrl('1X9Y8Z7W', 'doc') === 'https://docs.google.com/document/d/1X9Y8Z7W/export?format=pdf',
    'Builds Google Docs direct PDF export URL'
  );

  const dropboxDirect = transformDropboxUrl('https://www.dropbox.com/s/sample123/report.pdf?dl=0');
  assert(dropboxDirect.includes('dl=1'), 'Transforms Dropbox URL with dl=1 parameter');

  console.log('\n--- 4. Testing Filename & Extension Extraction ---');
  assert(extractFilenameFromUrl('https://example.com/assets/sample-report.pdf') === 'sample-report.pdf', 'Extracts filename from path');
  assert(extractFileExtension('sample-report.pdf') === 'pdf', 'Extracts pdf extension');
  assert(extractFileExtension('archive.tar.gz') === 'gz', 'Extracts gz extension');
  assert(
    extractFilenameFromContentDisposition('attachment; filename="annual_summary_2026.xlsx"') === 'annual_summary_2026.xlsx',
    'Extracts filename from Content-Disposition header'
  );
  assert(
    extractFilenameFromContentDisposition("attachment; filename*=UTF-8''special%20name.pdf") === 'special name.pdf',
    'Extracts encoded RFC5987 filename from Content-Disposition'
  );

  console.log('\n--- 5. Testing MIME & Category Classification ---');
  assert(classifyMimeAndExt('video/mp4', 'mp4') === 'video', 'video/mp4 -> video');
  assert(classifyMimeAndExt('image/png', 'png') === 'image', 'image/png -> image');
  assert(classifyMimeAndExt('application/pdf', 'pdf') === 'document', 'application/pdf -> document');
  assert(classifyMimeAndExt('application/zip', 'zip') === 'archive', 'application/zip -> archive');
  assert(classifyMimeAndExt('text/html', 'html') === 'webpage', 'text/html -> webpage');
  assert(classifyMimeAndExt('application/octet-stream', 'mp4') === 'video', 'Fallback to extension when mime is octet-stream');

  console.log('\n--- 6. Testing Byte Formatter ---');
  assert(formatBytes(1024) === '1.00 KB', '1024 bytes -> 1.00 KB');
  assert(formatBytes(1048576) === '1.00 MB', '1048576 bytes -> 1.00 MB');
  assert(formatBytes(1073741824 * 2.5) === '2.50 GB', '2.5 GB formatted correctly');
  assert(formatBytes(null) === 'Unknown size', 'Handles null bytes');

  console.log(`\n========================================`);
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
