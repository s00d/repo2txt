#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

let version = process.argv[2];

// Если версия не передана, извлекаем текущую и увеличиваем на 0.0.1
if (!version) {
  const rootDir = path.join(__dirname, '..');
  const packageJsonPath = path.join(rootDir, 'package.json');
  
  if (!fs.existsSync(packageJsonPath)) {
    console.error('Error: package.json not found');
    process.exit(1);
  }
  
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const currentVersion = packageJson.version;
  
  if (!currentVersion) {
    console.error('Error: No version found in package.json');
    process.exit(1);
  }
  
  // Увеличиваем patch версию (X.Y.Z -> X.Y.Z+1)
  const versionParts = currentVersion.split('.');
  if (versionParts.length !== 3) {
    console.error(`Error: Invalid version format: ${currentVersion}. Expected X.Y.Z`);
    process.exit(1);
  }
  
  const major = parseInt(versionParts[0], 10);
  const minor = parseInt(versionParts[1], 10);
  const patch = parseInt(versionParts[2], 10) + 1;
  
  version = `${major}.${minor}.${patch}`;
  console.log(`Current version: ${currentVersion}`);
  console.log(`New version: ${version}\n`);
}

// Проверка формата версии
if (!/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('Error: Version must be in format X.Y.Z (e.g., 2.0.1)');
  process.exit(1);
}

const rootDir = path.join(__dirname, '..');

// Функция для замены всех вхождений версии в файле
function updateVersionInFile(filePath, versionPattern, replacement) {
  if (!fs.existsSync(filePath)) {
    console.log(`⚠ Skipping ${filePath} (not found)`);
    return false;
  }

  let content = fs.readFileSync(filePath, 'utf8');
  
  // Заменяем все вхождения версии (всегда, даже если версия та же)
  content = content.replace(versionPattern, replacement);
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`✓ Updated ${filePath}`);
  return true;
}

let updated = 0;

// package.json (корневой)
if (updateVersionInFile(
  path.join(rootDir, 'package.json'),
  /"version":\s*"[^"]+"/g,
  `"version": "${version}"`
)) updated++;

// npm-package/package.json (версия встречается дважды)
if (updateVersionInFile(
  path.join(rootDir, 'npm-package/package.json'),
  /"version":\s*"[^"]+"/g,
  `"version": "${version}"`
)) updated++;

// src-tauri/Cargo.toml
if (updateVersionInFile(
  path.join(rootDir, 'src-tauri/Cargo.toml'),
  /^version\s*=\s*"[^"]+"/m,
  `version = "${version}"`
)) updated++;

// src-tauri/tauri.conf.json
if (updateVersionInFile(
  path.join(rootDir, 'src-tauri/tauri.conf.json'),
  /"version":\s*"[^"]+"/g,
  `"version": "${version}"`
)) updated++;

// npm-package/install.js (два места)
const installJsPath = path.join(rootDir, 'npm-package/install.js');
if (fs.existsSync(installJsPath)) {
  let content = fs.readFileSync(installJsPath, 'utf8');
  
  // Заменяем дефолтную версию
  content = content.replace(
    /const VERSION = .*? \|\| '[\d.]+';/,
    `const VERSION = process.env.REPO2TXT_VERSION || config.version || packageJson.version || '${version}';`
  );
  
  // Заменяем пример в комментарии
  content = content.replace(
    /\/\/ Пример: repo2txt_[\d.]+_x86_64-apple-darwin\.tar\.gz/,
    `// Пример: repo2txt_${version}_x86_64-apple-darwin.tar.gz`
  );
  
  fs.writeFileSync(installJsPath, content, 'utf8');
  console.log(`✓ Updated ${installJsPath}`);
  updated++;
}

console.log(`\n✓ Version updated to ${version} in ${updated} file(s)`);

