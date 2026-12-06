const path = require("node:path")
const { createHash, timingSafeEqual } = require("node:crypto")

require("dotenv").config({ path: path.join(__dirname, ".env") })

const express = require("express")
const cors = require("cors")
const nodemailer = require("nodemailer")
const {
createProjectRecord,
getProject,
getProjectRuntime,
inspectProjectFiles,
installProject,
readProjects,
saveUploadedFiles,
startProject,
stopProject,
upsertProject,
} = require("./utils/projectRunner")

const app = express()
const localRunnerEnabled = process.env.ENABLE_LOCAL_PROJECT_RUNNER === "true"
const localFrontend = /^http:\/\/(?:localhost|127\.0\.0\.1):517[3-9]$/
const ownerKey = process.env.DASHBOARD_OWNER_KEY || ""
const hashKey = (value) => createHash("sha256").update(value).digest()
const ownerKeyHash = /^[a-f0-9]{64}$/.test(ownerKey) ? hashKey(ownerKey) : null

app.use("/api/projects", (req, res, next) => {
  if (!localRunnerEnabled) {
    return res.status(404).json({ message: "Local project runner is disabled." })
  }

  const origin = req.get("origin")
  const isLocalHost = /^(?:localhost|127\.0\.0\.1)$/.test(req.hostname)
  if (!isLocalHost || (origin && !localFrontend.test(origin))) {
    return res.status(403).json({ message: "Use the local SuadTech preview to access the runner." })
  }

  next()
}, cors({ origin: localFrontend }), (req, res, next) => {
  res.set("Cache-Control", "no-store")
  if (!ownerKeyHash) {
    return res.status(503).json({ message: "Dashboard owner access is not configured." })
  }

  const suppliedKey = /^Bearer ([a-f0-9]{64})$/.exec(req.get("authorization") || "")?.[1]
  if (!suppliedKey || !timingSafeEqual(hashKey(suppliedKey), ownerKeyHash)) {
    return res.status(401).json({ message: "Enter your dashboard owner access key." })
  }

  next()
}, express.json({ limit: "80mb" }))

app.use("/contact", cors(), express.json())

function safeProject(project) {
if (!project) {
return null
}

const { mongoUri, ...publicProject } = project

return {
...publicProject,
hasMongoUri: Boolean(mongoUri),
}
}

function getProjectOr404(req, res) {
const project = getProject(req.params.id)

if (!project) {
res.status(404).json({ message: "Project not found" })
return null
}

return project
}

app.get("/api/projects", (req,res)=>{
res.json({
projects: readProjects().map((project)=>({
...safeProject(project),
runtime: getProjectRuntime(project.id),
})),
})
})

app.post("/api/projects", (req,res)=>{
const record = createProjectRecord(req.body)
const project = upsertProject(record)

res.status(201).json({
project: safeProject(project),
runtime: getProjectRuntime(project.id),
})
})

app.post("/api/projects/upload", (req,res)=>{
const { files = [], ...projectInput } = req.body
const uploadResult = saveUploadedFiles(projectInput.title || projectInput.name || "project", files)
const record = createProjectRecord({
...projectInput,
...uploadResult,
})
const project = upsertProject(record)

res.status(201).json({
project: safeProject(project),
runtime: getProjectRuntime(project.id),
files: inspectProjectFiles(project),
})
})

app.get("/api/projects/:id", (req,res)=>{
const project = getProjectOr404(req, res)

if (!project) {
return
}

res.json({
project: safeProject(project),
runtime: getProjectRuntime(project.id),
files: inspectProjectFiles(project),
})
})

app.patch("/api/projects/:id", (req,res)=>{
const project = getProjectOr404(req, res)

if (!project) {
return
}

const updatedProject = upsertProject({
...project,
...req.body,
id: project.id,
updatedAt: new Date().toISOString(),
})

res.json({
project: safeProject(updatedProject),
runtime: getProjectRuntime(updatedProject.id),
})
})

app.post("/api/projects/:id/install", async(req,res)=>{
const project = getProjectOr404(req, res)

if (!project) {
return
}

const task = await installProject(project)
res.json({
project: safeProject(project),
runtime: getProjectRuntime(project.id),
task,
})
})

app.post("/api/projects/:id/start", (req,res)=>{
const project = getProjectOr404(req, res)

if (!project) {
return
}

try {
const runtime = startProject(project)
res.json({
project: safeProject(project),
runtime,
})
} catch (error) {
res.status(400).json({ message: error.message })
}
})

app.post("/api/projects/:id/stop", (req,res)=>{
const project = getProjectOr404(req, res)

if (!project) {
return
}

res.json({
project: safeProject(project),
runtime: stopProject(project.id),
})
})

app.get("/api/projects/:id/status", (req,res)=>{
const project = getProjectOr404(req, res)

if (!project) {
return
}

res.json({
project: safeProject(project),
runtime: getProjectRuntime(project.id),
})
})

app.get("/api/projects/:id/files", (req,res)=>{
const project = getProjectOr404(req, res)

if (!project) {
return
}

res.json({
files: inspectProjectFiles(project),
})
})

app.post("/contact", async(req,res)=>{

const {email,message} = req.body

const transporter = nodemailer.createTransport({
service:"gmail",
auth:{
user:process.env.EMAIL_USER || "suadikhussein2323@gmail.com",
pass:process.env.EMAIL_PASS || ""
}
})

await transporter.sendMail({
from:email,
to:"suadikhussein2323@gmail.com",
subject:"Portfolio Contact",
text:message
})

res.send("Email sent")
})

const port = Number(process.env.PORT || 5000)
const onListen = () => console.log(`Server running on port ${port}`)

if (localRunnerEnabled) {
  app.listen(port, "127.0.0.1", onListen)
} else {
  app.listen(port, onListen)
}
