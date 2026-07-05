const fs = require('node:fs');
const path = require('node:path');

function normalizePath(value) {
  return value.replace(/\\/g, '/');
}

function shouldIgnorePath(relativePath, patterns = []) {
  const normalized = normalizePath(relativePath);
  const segments = normalized.split('/');

  if (segments.includes('.git') || segments.includes('node_modules') || normalized.startsWith('.git/')) {
    return true;
  }

  for (const pattern of patterns) {
    const cleanPattern = pattern.trim();
    if (!cleanPattern || cleanPattern.startsWith('#') || cleanPattern.startsWith('!')) {
      continue;
    }

    if (cleanPattern.endsWith('/')) {
      const dirPattern = cleanPattern.slice(0, -1);
      if (normalized === dirPattern || normalized.startsWith(`${dirPattern}/`)) {
        return true;
      }
      if (segments.includes(dirPattern)) {
        return true;
      }
      continue;
    }

    if (cleanPattern.includes('*')) {
      const regex = new RegExp(`^${cleanPattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\\\*/g, '.*')}$`);
      if (regex.test(normalized)) {
        return true;
      }
      continue;
    }

    if (normalized === cleanPattern || normalized.startsWith(`${cleanPattern}/`)) {
      return true;
    }
  }

  return false;
}

function parseGitignore(content = '') {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

function ensureDirectory(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function safeReadFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

function createProjectSlug(projectName) {
  return projectName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'project';
}

module.exports = {
  normalizePath,
  shouldIgnorePath,
  parseGitignore,
  ensureDirectory,
  safeReadFile,
  createProjectSlug,
};
