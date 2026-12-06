const fs = require('node:fs');
const path = require('node:path');
const { exec, spawn } = require('node:child_process');

const DATA_DIR = path.join(__dirname, '..', 'data');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const DEFAULT_IGNORES = [
  '.git/',
  'node_modules/',
  'dist/',
  'dist-ssr/',
  'build/',
  '.next/',
  '.expo/',
  'coverage/',
  '.env',
  '.env.*',
];
const runningProjects = new Map();
const runningTasks = new Map();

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
      const regex = new RegExp(
        `^${cleanPattern
          .replace(/[.+^${}()|[\]\\]/g, '\\$&')
          .replace(/\*/g, '.*')}$`
      );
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

function createId(projectName) {
  return `${createProjectSlug(projectName)}-${Date.now().toString(36)}`;
}

function readProjects() {
  ensureDirectory(DATA_DIR);
  if (!fs.existsSync(PROJECTS_FILE)) {
    return [];
  }

  try {
    const projects = JSON.parse(fs.readFileSync(PROJECTS_FILE, 'utf8'));
    return Array.isArray(projects) ? projects : [];
  } catch {
    return [];
  }
}

function writeProjects(projects) {
  ensureDirectory(DATA_DIR);
  fs.writeFileSync(PROJECTS_FILE, `${JSON.stringify(projects, null, 2)}\n`);
}

function normalizeStack(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function getDefaultsForType(projectType = 'MERN') {
  const type = String(projectType || 'MERN').toUpperCase();

  if (type === 'REACT' || type === 'VITE') {
    return {
      projectType: 'React/Vite',
      frontendPath: '.',
      backendPath: '',
      frontendCommand: 'npm run dev -- --host 0.0.0.0',
      backendCommand: '',
      reviewUrl: 'http://localhost:5174',
    };
  }

  if (type === 'NODE' || type === 'API') {
    return {
      projectType: 'Node API',
      frontendPath: '',
      backendPath: '.',
      frontendCommand: '',
      backendCommand: 'npm run dev',
      reviewUrl: 'http://localhost:5001',
    };
  }

  return {
    projectType: type === 'OTHER' ? 'Other' : 'MERN',
    frontendPath: 'frontend',
    backendPath: 'backend',
    frontendCommand: 'npm run dev -- --host 0.0.0.0',
    backendCommand: 'npm run dev',
    reviewUrl: 'http://localhost:5174',
  };
}

function createProjectRecord(input = {}) {
  const defaults = getDefaultsForType(input.projectType);
  const title = String(input.title || input.name || 'Untitled Project').trim();

  return {
    id: input.id || createId(title),
    title,
    summary: String(input.summary || input.description || '').trim(),
    stack: normalizeStack(input.stack),
    projectType: input.projectType || defaults.projectType,
    codebaseUrl: String(input.codebaseUrl || input.codebase || '').trim(),
    liveUrl: String(input.liveUrl || input.href || '').trim(),
    localPath: String(input.localPath || '').trim(),
    frontendPath: String(input.frontendPath ?? defaults.frontendPath).trim(),
    backendPath: String(input.backendPath ?? defaults.backendPath).trim(),
    frontendCommand: String(input.frontendCommand ?? defaults.frontendCommand).trim(),
    backendCommand: String(input.backendCommand ?? defaults.backendCommand).trim(),
    installCommand: String(input.installCommand || 'npm install').trim(),
    reviewUrl: String(input.reviewUrl || defaults.reviewUrl).trim(),
    status: 'stopped',
    createdAt: input.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    uploadStats: input.uploadStats || null,
  };
}

function upsertProject(project) {
  const projects = readProjects();
  const index = projects.findIndex((item) => item.id === project.id);

  if (index >= 0) {
    projects[index] = { ...projects[index], ...project, updatedAt: new Date().toISOString() };
  } else {
    projects.unshift(project);
  }

  writeProjects(projects);
  return index >= 0 ? projects[index] : project;
}

function getProject(projectId) {
  return readProjects().find((project) => project.id === projectId);
}

function getProjectRuntime(projectId) {
  const runtime = runningProjects.get(projectId);
  const task = runningTasks.get(projectId);

  if (!runtime) {
    return {
      status: 'stopped',
      logs: [],
      startedAt: null,
      commands: [],
      task: task || null,
    };
  }

  return {
    status: runtime.status,
    logs: runtime.logs.slice(-160),
    startedAt: runtime.startedAt,
    commands: runtime.commands,
    reviewUrl: runtime.reviewUrl,
    task: task || null,
  };
}

function appendLog(runtime, source, value) {
  const text = String(value || '').trimEnd();
  if (!text) {
    return;
  }

  for (const line of text.split(/\r?\n/)) {
    runtime.logs.push(`[${source}] ${line}`);
  }

  if (runtime.logs.length > 240) {
    runtime.logs.splice(0, runtime.logs.length - 240);
  }
}

function assertInsideRoot(rootPath, targetPath) {
  const resolvedRoot = path.resolve(rootPath);
  const resolvedTarget = path.resolve(targetPath);

  if (resolvedTarget !== resolvedRoot && !resolvedTarget.startsWith(`${resolvedRoot}${path.sep}`)) {
    throw new Error('Path must stay inside the project root.');
  }

  return resolvedTarget;
}

function resolveCommandCwd(project, relativePath) {
  if (!project.localPath) {
    throw new Error('This project does not have a local codebase path yet.');
  }

  const root = path.resolve(project.localPath);
  if (!fs.existsSync(root)) {
    throw new Error(`Project path was not found: ${root}`);
  }

  const target = assertInsideRoot(root, path.join(root, relativePath || '.'));
  if (!fs.existsSync(target)) {
    throw new Error(`Command folder was not found: ${target}`);
  }

  return target;
}

function buildCommands(project) {
  const commands = [];

  if (project.backendCommand) {
    commands.push({
      name: 'backend',
      command: project.backendCommand,
      cwd: resolveCommandCwd(project, project.backendPath || '.'),
    });
  }

  if (project.frontendCommand) {
    commands.push({
      name: 'frontend',
      command: project.frontendCommand,
      cwd: resolveCommandCwd(project, project.frontendPath || '.'),
    });
  }

  if (commands.length === 0) {
    throw new Error('Add at least one frontend or backend run command.');
  }

  return commands;
}

function getProjectEnv(project) {
  const env = { ...process.env };
  delete env.DASHBOARD_OWNER_KEY;
  const mongoUri = project.mongoUri || process.env.MONGO_URI || process.env.MONGODB_URI || '';

  if (mongoUri) {
    env.MONGO_URI = mongoUri;
    env.MONGODB_URI = mongoUri;
    env.DATABASE_URL = mongoUri;
  }

  return env;
}

function spawnLocalCommand(commandConfig, runtime, env = process.env) {
  const isWindows = process.platform === 'win32';
  const executable = isWindows ? 'cmd.exe' : '/bin/sh';
  const args = isWindows ? ['/d', '/s', '/c', commandConfig.command] : ['-lc', commandConfig.command];
  const child = spawn(executable, args, {
    cwd: commandConfig.cwd,
    env,
    windowsHide: true,
  });

  appendLog(runtime, commandConfig.name, `Started "${commandConfig.command}" in ${commandConfig.cwd}`);

  child.stdout.on('data', (chunk) => appendLog(runtime, commandConfig.name, chunk));
  child.stderr.on('data', (chunk) => appendLog(runtime, commandConfig.name, chunk));
  child.on('exit', (code, signal) => {
    appendLog(runtime, commandConfig.name, `Exited with code ${code ?? 'n/a'}${signal ? ` (${signal})` : ''}`);
    runtime.children = runtime.children.filter((item) => item.pid !== child.pid);

    if (runtime.children.length === 0 && runtime.status === 'running') {
      runtime.status = code === 0 ? 'stopped' : 'failed';
    }
  });

  return { pid: child.pid, name: commandConfig.name, child };
}

function startProject(project) {
  const existingRuntime = runningProjects.get(project.id);
  if (existingRuntime?.status === 'running') {
    return getProjectRuntime(project.id);
  }

  const commands = buildCommands(project);
  const runtime = {
    status: 'running',
    startedAt: new Date().toISOString(),
    reviewUrl: project.reviewUrl,
    commands: commands.map(({ name, command, cwd }) => ({ name, command, cwd })),
    children: [],
    logs: [],
  };

  runningProjects.set(project.id, runtime);

  try {
    const env = getProjectEnv(project);
    runtime.children = commands.map((command) => spawnLocalCommand(command, runtime, env));
  } catch (error) {
    runtime.status = 'failed';
    appendLog(runtime, 'runner', error.message);
  }

  return getProjectRuntime(project.id);
}

function buildInstallCommands(project) {
  const command = project.installCommand || 'npm install';
  const directories = [];

  if (project.backendPath) {
    directories.push({ name: 'backend install', cwd: resolveCommandCwd(project, project.backendPath) });
  }

  if (project.frontendPath && project.frontendPath !== project.backendPath) {
    directories.push({ name: 'frontend install', cwd: resolveCommandCwd(project, project.frontendPath) });
  }

  if (directories.length === 0) {
    directories.push({ name: 'project install', cwd: resolveCommandCwd(project, '.') });
  }

  return directories.map((directory) => ({
    ...directory,
    command,
  }));
}

function runCommandOnce(commandConfig, env) {
  return new Promise((resolve) => {
    const isWindows = process.platform === 'win32';
    const executable = isWindows ? 'cmd.exe' : '/bin/sh';
    const args = isWindows ? ['/d', '/s', '/c', commandConfig.command] : ['-lc', commandConfig.command];
    const child = spawn(executable, args, {
      cwd: commandConfig.cwd,
      env,
      windowsHide: true,
    });
    let output = '';

    child.stdout.on('data', (chunk) => {
      output += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });
    child.on('exit', (code) => {
      resolve({
        name: commandConfig.name,
        command: commandConfig.command,
        cwd: commandConfig.cwd,
        code,
        output: output.split(/\r?\n/).slice(-80).join('\n'),
      });
    });
  });
}

async function installProject(project) {
  const task = {
    status: 'running',
    startedAt: new Date().toISOString(),
    finishedAt: null,
    logs: ['Installing project dependencies...'],
  };
  runningTasks.set(project.id, task);

  try {
    const env = getProjectEnv(project);
    const commands = buildInstallCommands(project);
    const results = [];

    for (const command of commands) {
      task.logs.push(`Running "${command.command}" in ${command.cwd}`);
      const result = await runCommandOnce(command, env);
      results.push(result);
      task.logs.push(`[${result.name}] exited with code ${result.code}`);
      if (result.output) {
        task.logs.push(result.output);
      }

      if (result.code !== 0) {
        task.status = 'failed';
        task.finishedAt = new Date().toISOString();
        task.results = results;
        return task;
      }
    }

    task.status = 'completed';
    task.finishedAt = new Date().toISOString();
    task.results = results;
    return task;
  } catch (error) {
    task.status = 'failed';
    task.finishedAt = new Date().toISOString();
    task.logs.push(error.message);
    return task;
  }
}

function stopProject(projectId) {
  const runtime = runningProjects.get(projectId);
  if (!runtime) {
    return getProjectRuntime(projectId);
  }

  runtime.status = 'stopping';

  for (const item of runtime.children) {
    if (!item.child?.pid) {
      continue;
    }

    if (process.platform === 'win32') {
      exec(`taskkill /pid ${item.child.pid} /T /F`, () => {});
    } else {
      item.child.kill('SIGTERM');
    }
  }

  runtime.children = [];
  runtime.status = 'stopped';
  appendLog(runtime, 'runner', 'Stopped local review processes.');
  return getProjectRuntime(projectId);
}

function getUploadRoot(projectName) {
  const slug = createProjectSlug(projectName);
  const stampedSlug = `${slug}-${Date.now().toString(36)}`;
  const root = path.join(UPLOADS_DIR, stampedSlug);
  ensureDirectory(root);
  return root;
}

function safeUploadTarget(root, relativePath) {
  const normalized = normalizePath(String(relativePath || '')).replace(/^\/+/, '');

  if (!normalized || normalized.includes('..') || path.isAbsolute(normalized)) {
    return null;
  }

  if (shouldIgnorePath(normalized, DEFAULT_IGNORES)) {
    return null;
  }

  const target = path.join(root, normalized);
  return assertInsideRoot(root, target);
}

function saveUploadedFiles(projectName, files = []) {
  const root = getUploadRoot(projectName);
  let saved = 0;
  let skipped = 0;
  let totalBytes = 0;

  for (const file of files) {
    const target = safeUploadTarget(root, file.relativePath || file.path || file.name);

    if (!target || !file.content) {
      skipped += 1;
      continue;
    }

    ensureDirectory(path.dirname(target));
    const buffer = Buffer.from(String(file.content), file.encoding === 'base64' ? 'base64' : 'utf8');
    fs.writeFileSync(target, buffer);
    saved += 1;
    totalBytes += buffer.length;
  }

  return {
    localPath: root,
    uploadStats: {
      saved,
      skipped,
      totalBytes,
    },
  };
}

function inspectProjectFiles(project, limit = 80) {
  if (!project.localPath || !fs.existsSync(project.localPath)) {
    return [];
  }

  const root = path.resolve(project.localPath);
  const files = [];

  function walk(currentDir) {
    if (files.length >= limit) {
      return;
    }

    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      if (files.length >= limit) {
        return;
      }

      const target = path.join(currentDir, entry.name);
      const relativePath = normalizePath(path.relative(root, target));

      if (shouldIgnorePath(relativePath, DEFAULT_IGNORES)) {
        continue;
      }

      if (entry.isDirectory()) {
        walk(target);
        continue;
      }

      const stats = fs.statSync(target);
      files.push({
        path: relativePath,
        size: stats.size,
      });
    }
  }

  walk(root);
  return files;
}

module.exports = {
  normalizePath,
  shouldIgnorePath,
  parseGitignore,
  ensureDirectory,
  safeReadFile,
  createProjectSlug,
  createProjectRecord,
  getDefaultsForType,
  getProject,
  getProjectRuntime,
  installProject,
  inspectProjectFiles,
  readProjects,
  saveUploadedFiles,
  startProject,
  stopProject,
  upsertProject,
};
