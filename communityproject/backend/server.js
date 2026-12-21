require('dotenv').config();
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const {put: putBlob, del: deleteBlob} = require('@vercel/blob');

const app = express();
const port = Number(process.env.PORT || 3000);
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32 || /replace|change.?me|development/i.test(jwtSecret)) throw new Error('Set JWT_SECRET to a private random value of at least 32 characters');
const frontendDir = path.join(__dirname, '..', 'frontend');
const studyMaterialsDir = process.env.STUDY_MATERIALS_DIR || path.join(__dirname, 'uploads');
const studySubjects = new Set(['Python Programming','Java Programming','Artificial Intelligence','Machine Learning','Data Science','Web Development','Cybersecurity','Communication Skills']);
const maxStudyPdfSize = 4 * 1024 * 1024;
const studyPdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: {fileSize:maxStudyPdfSize,files:1,fields:6,parts:7},
  fileFilter: (_req,file,callback) => {
    if(file.mimetype !== 'application/pdf' || path.extname(file.originalname).toLowerCase() !== '.pdf'){
      const error = new Error('Only PDF files are allowed');
      error.status = 400;
      return callback(error);
    }
    callback(null,true);
  }
});
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'skillbridge',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'skillbridge',
  waitForConnections: true,
  connectionLimit: 10
});

app.use(helmet({contentSecurityPolicy:false}));
app.use(cors({origin:process.env.FRONTEND_ORIGIN || false,credentials:true}));
app.use(express.json({limit:'1mb'}));
app.use('/api/',rateLimit({windowMs:15*60*1000,max:240,standardHeaders:true,legacyHeaders:false}));
const internshipRecommendationLimiter=rateLimit({windowMs:15*60*1000,max:20,standardHeaders:true,legacyHeaders:false});
app.use(express.static(frontendDir,{extensions:['html']}));

const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const authenticate = asyncRoute(async (req,res,next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i,'');
  if(!token) return res.status(401).json({error:'Authentication required'});
  let claims;
  try {
    claims = jwt.verify(token,jwtSecret);
  } catch {
    return res.status(401).json({error:'Invalid or expired session'});
  }
  const [users]=await pool.execute('SELECT id,email,role FROM users WHERE id=?',[claims.id]);
  if(!users.length)return res.status(401).json({error:'Account no longer exists'});
  req.user={...claims,id:users[0].id,email:users[0].email,role:users[0].role};
  next();
});
const adminOnly = (req,res,next) => req.user.role === 'admin' ? next() : res.status(403).json({error:'Administrator access required'});
const signToken = user => jwt.sign({id:user.id,email:user.email,role:user.role},jwtSecret,{expiresIn:'7d'});
const validEmail = value => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const validHttpsUrl = value => {
  try { return new URL(value).protocol === 'https:'; }
  catch { return false; }
};
const internshipBranches = new Set(['AIML','CSE','IT','ECE','EEE','Mechanical','Civil','Chemical','Biotechnology','Aerospace','Other']);
const internshipYears = new Set(['First year','Second year','Third year','Fourth year','Final year']);
const internshipLevels = new Set(['Beginner','Intermediate','Advanced']);
const internshipTypes = new Set(['Any','Remote','Online','On-site']);
const internshipDurations = new Set(['Any duration','1-3 months','3-6 months','6+ months']);
const branchKeywords = {
  AIML:['artificial intelligence','machine learning','deep learning','data science','python'],
  CSE:['software','web','developer','programming','cybersecurity','cloud','backend','frontend','data'],
  IT:['software','web','developer','programming','cybersecurity','cloud','backend','frontend','data'],
  ECE:['embedded','iot','electronics','firmware','hardware','signal'],
  EEE:['electrical','electronics','power','energy','hardware','embedded'],
  Mechanical:['mechanical','cad','manufacturing','robotics','product design'],
  Civil:['civil','structural','construction','architecture','geotechnical'],
  Chemical:['chemical','process engineering','materials','manufacturing'],
  Biotechnology:['biotechnology','biomedical','bioinformatics','laboratory'],
  Aerospace:['aerospace','aeronautical','avionics','propulsion']
};
const normalizeText = value => String(value||'').toLowerCase().replace(/[^a-z0-9+#.]+/g,' ').trim();
function validateInternshipProfile(body){
  const profile=body||{};
  if(!internshipBranches.has(profile.branch))return {error:'Choose a valid engineering branch'};
  if(!internshipYears.has(profile.year))return {error:'Choose your current year of study'};
  if(!internshipLevels.has(profile.level))return {error:'Choose a valid skill level'};
  if(!internshipTypes.has(profile.work_type))return {error:'Choose a valid preferred internship type'};
  if(!internshipDurations.has(profile.duration))return {error:'Choose a valid preferred duration'};
  const cleanList=(value,label)=>{
    if(!Array.isArray(value)||!value.length||value.length>12||value.some(item=>typeof item!=='string'||!item.trim()||item.trim().length>60))return {error:`Enter 1 to 12 valid ${label}`};
    return [...new Set(value.map(item=>item.trim()).filter(Boolean))];
  };
  const skills=cleanList(profile.skills,'skills');
  if(!Array.isArray(skills))return skills;
  const interests=cleanList(profile.interests,'areas of interest');
  if(!Array.isArray(interests))return interests;
  return {profile:{branch:profile.branch,year:profile.year,skills,interests,level:profile.level,work_type:profile.work_type,duration:profile.duration}};
}
function matchInternship(internship,profile){
  const requiredSkills=Array.isArray(internship.skills)?internship.skills:typeof internship.skills==='string'?JSON.parse(internship.skills||'[]'):[];
  const skillNames=requiredSkills.map(String);
  const normalizedRequired=skillNames.map(normalizeText);
  const skillIsCovered=(skill,required)=>{
    const normalized=normalizeText(skill);
    return Boolean(normalized&&required&&(normalized===required||required.includes(normalized)||normalized.includes(required)));
  };
  const matchedSkills=profile.skills.filter(skill=>{
    return normalizedRequired.some(required=>skillIsCovered(skill,required));
  });
  const listingText=normalizeText([internship.title,internship.domain,internship.description,internship.qualification,...skillNames].join(' '));
  const branchTerms=branchKeywords[profile.branch]||[normalizeText(profile.branch)];
  const branchMatch=branchTerms.some(term=>listingText.includes(normalizeText(term)));
  const matchedInterests=profile.interests.filter(interest=>listingText.includes(` ${normalizeText(interest)} `));
  const eligibilityText=normalizeText(internship.qualification);
  const yearTokens={
    'First year':['first year','1st year','year 1'],
    'Second year':['second year','2nd year','year 2'],
    'Third year':['third year','3rd year','year 3'],
    'Fourth year':['fourth year','4th year','year 4'],
    'Final year':['final year','final-year','graduating year']
  }[profile.year];
  const yearMatch=yearTokens.some(token=>eligibilityText.includes(normalizeText(token)));
  const yearMentioned=/year|semester|undergraduate|graduate/.test(eligibilityText);
  const levelMentioned=['beginner','intermediate','advanced'].some(level=>eligibilityText.includes(level));
  const levelMatch=eligibilityText.includes(profile.level.toLowerCase());
  const workType=String(internship.work_type||'').toLowerCase();
  const preferredType=profile.work_type==='Any'||profile.work_type==='Online'&&workType==='remote'||profile.work_type==='On-site'&&workType==='office'||profile.work_type.toLowerCase()===workType;
  const durationText=String(internship.duration||'').toLowerCase();
  let durationMatch=profile.duration==='Any duration';
  const durationValue=durationText.match(/(\d+(?:\.\d+)?)\s*(week|month)/);
  if(!durationMatch&&durationValue){
    const weeks=Number(durationValue[1])*(durationValue[2]==='month'?4:1);
    durationMatch=profile.duration==='1-3 months'?weeks>=4&&weeks<=12:profile.duration==='3-6 months'?weeks>12&&weeks<=24:profile.duration==='6+ months'?weeks>=24:false;
  }
  const yearFit=yearMentioned?(yearMatch?1:0):.5;
  const levelFit=levelMentioned?(levelMatch?1:0):.5;
  const score=Math.round((matchedSkills.length/profile.skills.length)*40+(branchMatch?25:0)+(matchedInterests.length/profile.interests.length)*15+yearFit*5+levelFit*5+(preferredType?5:0)+(durationMatch?5:0));
  const reasons=[];
  if(matchedSkills.length)reasons.push(`Your skills match ${matchedSkills.join(', ')}.`);
  if(branchMatch)reasons.push(`The role aligns with your ${profile.branch} background.`);
  if(matchedInterests.length)reasons.push(`It matches your interest in ${matchedInterests.join(', ')}.`);
  if(yearMatch)reasons.push(`The eligibility text includes ${profile.year.toLowerCase()}.`);
  if(levelMentioned&&levelMatch)reasons.push(`The stated eligibility aligns with your ${profile.level.toLowerCase()} level.`);
  if(preferredType)reasons.push('The work arrangement matches your preference.');
  if(durationMatch)reasons.push('The duration fits your preference.');
  return {score,matchedSkills,missingSkills:skillNames.filter(required=>!profile.skills.some(skill=>skillIsCovered(skill,normalizeText(required)))),reason:reasons.join(' ')||'This is one of the closest matches among current verified listings.',requiredSkills:skillNames};
}
const validGithubUrl = value => {
  try {
    const url=new URL(value);
    return url.protocol==='https:'&&['github.com','www.github.com'].includes(url.hostname)&&/^\/[^/]+\/[^/]+\/?$/.test(url.pathname);
  } catch { return false; }
};
function studyMaterialMetadata(body, partial = false){
  const fields={title:180,subject:80,topic:160,semester:40,description:2000};
  const values={};
  for(const [field,max] of Object.entries(fields)){
    if(partial&&!Object.prototype.hasOwnProperty.call(body,field))continue;
    const value=typeof body[field]==='string'?body[field].trim():'';
    if(field!=='description'&&!value)return {error:`${field[0].toUpperCase()+field.slice(1)} is required`};
    if(value.length>max)return {error:`${field[0].toUpperCase()+field.slice(1)} must be ${max} characters or fewer`};
    values[field]=value;
  }
  if(values.subject&&!studySubjects.has(values.subject))return {error:'Choose a supported study subject'};
  if(!partial&&(!values.title||!values.subject||!values.topic||!values.semester))return {error:'Title, subject, topic and semester are required'};
  if(partial&&!Object.keys(values).length)return {error:'No study material fields supplied'};
  return {values};
}
const usesVercelBlob = () => process.env.STUDY_MATERIALS_STORAGE === 'vercel-blob' || Boolean(process.env.VERCEL);
async function storeStudyPdf(file){
  const key=`${crypto.randomUUID()}.pdf`;
  if(usesVercelBlob()){
    if(!process.env.BLOB_READ_WRITE_TOKEN){
      const error=new Error('PDF storage is not configured. Set BLOB_READ_WRITE_TOKEN in the deployment environment.');
      error.status=503;
      throw error;
    }
    const blob=await putBlob(`study-materials/${key}`,file.buffer,{access:'public',contentType:'application/pdf',addRandomSuffix:false,token:process.env.BLOB_READ_WRITE_TOKEN});
    return {storage_provider:'vercel-blob',storage_key:key,file_url:blob.url};
  }
  await fs.promises.mkdir(studyMaterialsDir,{recursive:true});
  await fs.promises.writeFile(path.join(studyMaterialsDir,key),file.buffer,{flag:'wx'});
  return {storage_provider:'local',storage_key:key,file_url:null};
}
async function removeStudyPdf(material){
  if(material.storage_provider==='vercel-blob'){
    if(!process.env.BLOB_READ_WRITE_TOKEN)throw new Error('BLOB_READ_WRITE_TOKEN is required to remove the stored PDF');
    await deleteBlob(material.file_url,{token:process.env.BLOB_READ_WRITE_TOKEN});
    return;
  }
  if(path.basename(material.storage_key)!==material.storage_key)throw new Error('Invalid stored PDF path');
  await fs.promises.unlink(path.join(studyMaterialsDir,material.storage_key));
}
async function readStudyPdf(material){
  if(material.storage_provider==='vercel-blob'){
    const response=await fetch(material.file_url);
    if(!response.ok)throw new Error(`PDF storage returned ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }
  if(path.basename(material.storage_key)!==material.storage_key)throw new Error('Invalid stored PDF path');
  return fs.promises.readFile(path.join(studyMaterialsDir,material.storage_key));
}

app.get('/api/health',asyncRoute(async (_req,res) => {
  const conn=await pool.getConnection();await conn.ping();conn.release();res.json({status:'ok',database:'connected'});
}));

app.post('/api/auth/register',asyncRoute(async (req,res) => {
  const {name,email,password}=req.body||{};
  if(typeof name!=='string'||name.trim().length<2||name.trim().length>120||!validEmail(email)||typeof password!=='string'||password.length<6) return res.status(400).json({error:'Enter a valid name, email and a password of at least 6 characters'});
  const hash=await bcrypt.hash(password,12);
  const [result]=await pool.execute('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,\'student\')',[name.trim(),email.trim().toLowerCase(),hash]);
  const user={id:result.insertId,name:name.trim(),email:email.trim().toLowerCase(),role:'student'};
  res.status(201).json({token:signToken(user),user});
}));

app.post('/api/auth/login',asyncRoute(async (req,res) => {
  const {email,password}=req.body||{};
  if(!validEmail(email)||typeof password!=='string'||!password) return res.status(400).json({error:'A valid email and password are required'});
  const [rows]=await pool.execute('SELECT id,name,email,password_hash,role FROM users WHERE email=?',[email.trim().toLowerCase()]);
  if(!rows.length || !(await bcrypt.compare(password,rows[0].password_hash))) return res.status(401).json({error:'Invalid email or password'});
  const user={id:rows[0].id,name:rows[0].name,email:rows[0].email,role:rows[0].role};
  res.json({token:signToken(user),user});
}));

app.post('/api/auth/forgot',asyncRoute(async (req,res) => {
  const {email}=req.body||{};
  if(!validEmail(email)) return res.status(400).json({error:'A valid email is required'});
  res.status(503).json({error:'Password recovery is not configured. Please contact support.'});
}));

app.get('/api/profile',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT id,name,email,role,education_level,college,degree,branch,skills,interests,resume_url FROM users WHERE id=?',[req.user.id]);
  if(!rows.length)return res.status(404).json({error:'Student not found'});
  res.json(rows[0]);
}));

app.put('/api/profile',authenticate,asyncRoute(async (req,res) => {
  const allowed=['education_level','college','degree','branch','skills','interests','resume_url'];
  const body=req.body||{};
  const fields=allowed.filter(k=>Object.prototype.hasOwnProperty.call(body,k));
  if(!fields.length)return res.status(400).json({error:'No supported profile fields supplied'});
  const values=fields.map(k=>typeof body[k]==='object'?JSON.stringify(body[k]):body[k]);
  await pool.execute(`UPDATE users SET ${fields.map(k=>`${k}=?`).join(',')} WHERE id=?`,[...values,req.user.id]);
  res.json({message:'Profile updated'});
}));

app.get('/api/resume',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT resume_data FROM users WHERE id=?',[req.user.id]);
  res.json(rows[0]?.resume_data||{});
}));
app.put('/api/resume',authenticate,asyncRoute(async (req,res) => {
  const data=req.body||{};
  const fields=['name','headline','education','skills','projects','achievements','experience','email','phone','location'];
  const limits={name:120,headline:180,education:1500,skills:1500,projects:2500,achievements:2500,experience:2500,email:190,phone:40,location:120};
  if(Object.keys(data).some(field=>!fields.includes(field)))return res.status(400).json({error:'Resume contains unsupported fields'});
  for(const field of fields){
    if(data[field]!==undefined&&typeof data[field]!=='string')return res.status(400).json({error:`${field} must be text`});
    if(typeof data[field]==='string'&&data[field].length>limits[field])return res.status(400).json({error:`${field} must be ${limits[field]} characters or fewer`});
  }
  await pool.execute('UPDATE users SET resume_data=? WHERE id=?',[JSON.stringify(data),req.user.id]);
  res.json({message:'Portfolio saved'});
}));

app.get('/api/progress',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT lp.course_id,c.title,c.category,lp.percent,lp.completed,lp.updated_at FROM learning_progress lp JOIN courses c ON c.id=lp.course_id WHERE lp.student_id=? ORDER BY lp.updated_at DESC',[req.user.id]);
  res.json(rows);
}));
app.put('/api/progress/:courseId',authenticate,asyncRoute(async (req,res) => {
  const courseId=Number(req.params.courseId),percent=Number((req.body||{}).percent);
  if(!Number.isInteger(courseId)||courseId<1||!Number.isInteger(percent)||percent<0||percent>100)return res.status(400).json({error:'A valid course ID and progress percentage from 0 to 100 are required'});
  const [courses]=await pool.execute('SELECT id FROM courses WHERE id=? AND is_published=TRUE',[courseId]);
  if(!courses.length)return res.status(404).json({error:'Published course not found'});
  await pool.execute('INSERT INTO learning_progress(student_id,course_id,percent,completed) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE percent=GREATEST(percent,VALUES(percent)),completed=(GREATEST(percent,VALUES(percent))>=100)',[req.user.id,courseId,percent,percent>=100]);
  res.json({message:'Progress saved'});
}));

app.get('/api/learning-activity',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT activity_type,reference_key,score,total,details,created_at FROM learning_activity WHERE student_id=? ORDER BY created_at DESC LIMIT 100',[req.user.id]);
  res.json(rows);
}));
app.post('/api/learning-activity',authenticate,asyncRoute(async (req,res) => {
  const {activity_type,reference_key,score,total,details}=req.body||{};
  if(!['career_path','project','placement','challenge','notes'].includes(activity_type)||typeof reference_key!=='string'||!reference_key.trim()||reference_key.length>120)return res.status(400).json({error:'A supported activity type and reference are required'});
  const numericScore=score===undefined?null:Number(score),numericTotal=total===undefined?null:Number(total);
  if((numericScore!==null&&(!Number.isInteger(numericScore)||numericScore<0))||(numericTotal!==null&&(!Number.isInteger(numericTotal)||numericTotal<1))||(numericScore!==null&&numericTotal!==null&&numericScore>numericTotal))return res.status(400).json({error:'Activity scores must be valid non-negative integers'});
  const serializedDetails=details===undefined?null:JSON.stringify(details);
  if(serializedDetails&&serializedDetails.length>5000)return res.status(400).json({error:'Activity details are too large'});
  await pool.execute('INSERT INTO learning_activity(student_id,activity_type,reference_key,score,total,details) VALUES(?,?,?,?,?,?)',[req.user.id,activity_type,reference_key.trim(),numericScore,numericTotal,serializedDetails]);
  res.status(201).json({message:'Learning activity saved'});
}));

app.get('/api/courses',asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute('SELECT * FROM courses WHERE is_published=TRUE ORDER BY created_at DESC');
  res.json(rows);
}));
app.post('/api/courses',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const {title,category,description,level,duration,video_url,certificate_supported}=req.body;
  if(!title||!category)return res.status(400).json({error:'Title and category are required'});
  const [r]=await pool.execute('INSERT INTO courses(title,category,description,level,duration,video_url,certificate_supported) VALUES(?,?,?,?,?,?,?)',[title,category,description||'',level||'Beginner',duration||'',video_url||'',Boolean(certificate_supported)]);
  res.status(201).json({id:r.insertId});
}));
app.put('/api/courses/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const fields=['title','category','description','level','duration','video_url','certificate_supported','is_published'].filter(k=>Object.hasOwn(req.body,k));
  if(!fields.length)return res.status(400).json({error:'No fields supplied'});
  await pool.execute(`UPDATE courses SET ${fields.map(k=>`${k}=?`).join(',')} WHERE id=?`,[...fields.map(k=>req.body[k]),req.params.id]);
  res.json({message:'Course updated'});
}));
app.delete('/api/courses/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {await pool.execute('DELETE FROM courses WHERE id=?',[req.params.id]);res.json({message:'Course deleted'})}));

app.get('/api/projects',asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute('SELECT id,title,category,description,level,skills,github_url FROM skill_projects WHERE is_published=TRUE ORDER BY created_at DESC');
  res.json(rows);
}));
app.post('/api/projects',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const {title,category,description,level,skills,github_url}=req.body||{};
  if(typeof title!=='string'||!title.trim()||typeof category!=='string'||!category.trim()||typeof description!=='string'||!description.trim()||!Array.isArray(skills)||!validGithubUrl(github_url)||!['Beginner','Intermediate','Advanced'].includes(level))return res.status(400).json({error:'Provide a title, category, description, difficulty, skills list and valid GitHub repository URL'});
  const [result]=await pool.execute('INSERT INTO skill_projects(title,category,description,level,skills,github_url) VALUES(?,?,?,?,?,?)',[title.trim(),category.trim(),description.trim(),level,JSON.stringify(skills.map(String)),github_url]);
  res.status(201).json({id:result.insertId});
}));
app.put('/api/projects/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const allowed=['title','category','description','level','skills','github_url','is_published'],fields=allowed.filter(key=>Object.hasOwn(req.body,key));
  if(!fields.length)return res.status(400).json({error:'No supported project fields supplied'});
  if(Object.hasOwn(req.body,'github_url')&&!validGithubUrl(req.body.github_url))return res.status(400).json({error:'A valid GitHub repository URL is required'});
  if(Object.hasOwn(req.body,'level')&&!['Beginner','Intermediate','Advanced'].includes(req.body.level))return res.status(400).json({error:'Choose a supported difficulty level'});
  if(Object.hasOwn(req.body,'skills')&&!Array.isArray(req.body.skills))return res.status(400).json({error:'Skills must be a list'});
  await pool.execute(`UPDATE skill_projects SET ${fields.map(field=>`${field}=?`).join(',')}`+' WHERE id=?',[...fields.map(field=>field==='skills'?JSON.stringify(req.body[field]):req.body[field]),req.params.id]);
  res.json({message:'Project updated'});
}));
app.delete('/api/projects/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {await pool.execute('DELETE FROM skill_projects WHERE id=?',[req.params.id]);res.json({message:'Project deleted'})}));
app.get('/api/admin/projects',authenticate,adminOnly,asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute('SELECT id,title,category,level,github_url,is_published,created_at FROM skill_projects ORDER BY created_at DESC');
  res.json(rows);
}));

app.get('/api/community',asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute("SELECT p.id,p.title,p.body,p.project_url,p.created_at,u.name AS author FROM community_posts p JOIN users u ON u.id=p.student_id WHERE p.status='approved' ORDER BY p.created_at DESC LIMIT 100");
  res.json(rows);
}));
app.post('/api/community',authenticate,asyncRoute(async (req,res) => {
  const {title,body,project_url}=req.body||{};
  if(typeof title!=='string'||title.trim().length<4||title.trim().length>180||typeof body!=='string'||body.trim().length<10||body.trim().length>5000)return res.status(400).json({error:'Post title must be 4–180 characters and discussion 10–5000 characters'});
  if(project_url&&(!validHttpsUrl(project_url)||project_url.length>500))return res.status(400).json({error:'Project links must be valid HTTPS URLs'});
  const [result]=await pool.execute('INSERT INTO community_posts(student_id,title,body,project_url) VALUES(?,?,?,?)',[req.user.id,title.trim(),body.trim(),project_url||null]);
  res.status(201).json({id:result.insertId,status:'pending',message:'Post submitted for moderator review'});
}));
app.get('/api/admin/community',authenticate,adminOnly,asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute('SELECT p.id,p.title,p.body,p.project_url,p.status,p.created_at,u.name AS author FROM community_posts p JOIN users u ON u.id=p.student_id ORDER BY p.created_at DESC LIMIT 200');
  res.json(rows);
}));
app.patch('/api/admin/community/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  if(!['approved','rejected'].includes(req.body.status))return res.status(400).json({error:'Status must be approved or rejected'});
  await pool.execute('UPDATE community_posts SET status=? WHERE id=?',[req.body.status,req.params.id]);
  res.json({message:'Community post moderation updated'});
}));
app.delete('/api/admin/community/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {await pool.execute('DELETE FROM community_posts WHERE id=?',[req.params.id]);res.json({message:'Community post removed'})}));

app.get('/api/admin/students',authenticate,adminOnly,asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute('SELECT id,name,email,role,education_level,college,degree,branch,created_at FROM users ORDER BY created_at DESC');
  res.json(rows);
}));
app.patch('/api/admin/students/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  if(!['student','admin'].includes(req.body.role))return res.status(400).json({error:'Role must be student or admin'});
  await pool.execute('UPDATE users SET role=? WHERE id=?',[req.body.role,req.params.id]);res.json({message:'Student account updated'});
}));

app.get('/api/advertisements',asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute('SELECT * FROM advertisements WHERE active=TRUE ORDER BY created_at DESC');
  res.json(rows);
}));
app.post('/api/advertisements',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const {title,description,link,sponsored}=req.body;if(!title)return res.status(400).json({error:'Advertisement title is required'});
  const [r]=await pool.execute('INSERT INTO advertisements(title,description,link,sponsored,active) VALUES(?,?,?,?,TRUE)',[title,description||'',link||'',Boolean(sponsored)]);
  res.status(201).json({id:r.insertId});
}));
app.put('/api/advertisements/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const fields=['title','description','link','sponsored','active'].filter(k=>Object.hasOwn(req.body,k));
  if(!fields.length)return res.status(400).json({error:'No fields supplied'});
  await pool.execute(`UPDATE advertisements SET ${fields.map(k=>`${k}=?`).join(',')} WHERE id=?`,[...fields.map(k=>req.body[k]),req.params.id]);res.json({message:'Advertisement updated'});
}));
app.delete('/api/advertisements/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {await pool.execute('DELETE FROM advertisements WHERE id=?',[req.params.id]);res.json({message:'Advertisement deleted'})}));

app.get('/api/internship-profile',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT internship_preferences FROM users WHERE id=?',[req.user.id]);
  res.json(rows[0]?.internship_preferences||{});
}));
app.put('/api/internship-profile',authenticate,asyncRoute(async (req,res) => {
  const result=validateInternshipProfile(req.body);
  if(result.error)return res.status(400).json({error:result.error});
  await pool.execute('UPDATE users SET internship_preferences=? WHERE id=?',[JSON.stringify(result.profile),req.user.id]);
  res.json({message:'Internship profile saved',profile:result.profile});
}));
app.post('/api/internships/recommendations',internshipRecommendationLimiter,asyncRoute(async (req,res) => {
  const result=validateInternshipProfile(req.body);
  if(result.error)return res.status(400).json({error:result.error});
  const profile=result.profile;
  const [rows]=await pool.execute('SELECT id,company_name,company_logo_url,title,description,skills,qualification,state,city,location,duration,stipend,paid,work_type,application_url,deadline,last_updated,verified,approval_status FROM internships WHERE approval_status=\'approved\' AND verified=TRUE AND deadline>=CURDATE() ORDER BY last_updated DESC LIMIT 100');
  const recommendations=rows.map(internship=>({internship, ...matchInternship(internship,profile)}))
    .filter(item=>item.score>=15)
    .sort((a,b)=>b.score-a.score)
    .slice(0,30);
  if(!recommendations.length)return res.json({ai_assisted:false,recommendations:[],notice:'No current verified listings are a close match yet. Try adjusting your skills or interests, or use the full internship search below.'});

  let aiAssisted=false;
  let notice='';
  if(process.env.AI_API_KEY){
    let response;
    try{
      response=await fetch(process.env.AI_API_URL||'https://api.openai.com/v1/chat/completions',{
        method:'POST',
        headers:{'Authorization':`Bearer ${process.env.AI_API_KEY}`,'Content-Type':'application/json'},
        signal:AbortSignal.timeout(15000),
        body:JSON.stringify({
          model:process.env.AI_MODEL||'gpt-4o-mini',
          temperature:0,
          max_tokens:700,
          response_format:{type:'json_object'},
          messages:[
            {role:'system',content:'Rank only the supplied internship IDs for a student profile. Consider branch, year, level, skills, interests, work type and duration. Do not invent opportunities or return explanations. Return JSON only in the shape {"ordered_ids":["id1","id2"]}. Include only supplied IDs, best fit first.'},
            {role:'user',content:JSON.stringify({profile,internships:recommendations.map(item=>({id:String(item.internship.id),company:item.internship.company_name,title:item.internship.title,description:String(item.internship.description||'').slice(0,400),skills:item.requiredSkills,eligibility:item.internship.qualification,duration:item.internship.duration,work_type:item.internship.work_type}))})}
          ]
        })
      });
    }catch(error){
      console.error('Internship recommender AI provider request failed:',error.message);
      return res.status(502).json({error:'AI internship recommendations are temporarily unavailable. Please try again or use the verified internship search.'});
    }
    if(!response.ok){
      const detail=await response.text();
      console.error('Internship recommender AI provider error:',detail);
      return res.status(502).json({error:'AI internship recommendations are temporarily unavailable. Please try again or use the verified internship search.'});
    }
    let providerData;
    try{providerData=await response.json()}catch{
      return res.status(502).json({error:'The AI provider returned an invalid recommendation response.'});
    }
    const content=providerData.choices?.[0]?.message?.content;
    let rankedIds;
    try{rankedIds=JSON.parse(content||'').ordered_ids}catch{
      return res.status(502).json({error:'The AI provider returned an invalid recommendation ranking.'});
    }
    const knownIds=new Set(recommendations.map(item=>String(item.internship.id)));
    if(!Array.isArray(rankedIds)||!rankedIds.some(id=>knownIds.has(String(id))))return res.status(502).json({error:'The AI provider returned no valid internship recommendations.'});
    const positions=new Map(rankedIds.map((id,index)=>[String(id),index]));
    recommendations.sort((a,b)=>(positions.get(String(a.internship.id))??Number.MAX_SAFE_INTEGER)-(positions.get(String(b.internship.id))??Number.MAX_SAFE_INTEGER)||b.score-a.score);
    aiAssisted=true;
  }else{
    notice='AI_API_KEY is not configured. These are transparent profile-based matches from current verified listings, not AI-ranked recommendations.';
  }
  res.json({
    ai_assisted:aiAssisted,
    notice,
    recommendations:recommendations.slice(0,8).map(item=>({
      internship:item.internship,
      match_percentage:item.score,
      reason:item.reason,
      matched_skills:item.matchedSkills,
      missing_skills:item.missingSkills,
      required_skills:item.requiredSkills
    }))
  });
}));

app.get('/api/internships',asyncRoute(async (req,res) => {
  const clauses=['approval_status=\'approved\'','verified=TRUE','deadline >= CURDATE()'];const values=[];
  const map={state:'state',city:'city',qualification:'qualification',duration:'duration',work_type:'work_type'};
  Object.entries(map).forEach(([key,col])=>{if(req.query[key]){clauses.push(`${col}=?`);values.push(req.query[key])}});
  if(req.query.paid==='true'){clauses.push('paid=TRUE')}else if(req.query.paid==='false'){clauses.push('paid=FALSE')}
  if(req.query.q){clauses.push('(title LIKE ? OR company_name LIKE ? OR description LIKE ?)');values.push(`%${req.query.q}%`,`%${req.query.q}%`,`%${req.query.q}%`)}
  const [rows]=await pool.execute(`SELECT * FROM internships WHERE ${clauses.join(' AND ')} ORDER BY last_updated DESC LIMIT 100`,values);
  res.json(rows);
}));
app.post('/api/internships',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const r=req.body;if(!r.title||!r.company_name||!validHttpsUrl(r.application_url))return res.status(400).json({error:'Title, company and a valid HTTPS application URL are required'});
  if(r.company_logo_url&&(!validHttpsUrl(r.company_logo_url)||r.company_logo_url.length>500))return res.status(400).json({error:'Company logo URL must be a valid HTTPS URL of 500 characters or fewer'});
  const [result]=await pool.execute('INSERT INTO internships(company_name,company_logo_url,title,description,skills,qualification,state,city,location,duration,stipend,paid,work_type,application_url,deadline,last_updated,verified,approval_status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,FALSE,\'pending\')',[r.company_name,r.company_logo_url||null,r.title,r.description||'',JSON.stringify(r.skills||[]),r.qualification||'',r.state||'',r.city||'',r.location||'',r.duration||'',r.stipend||'',Boolean(r.paid),r.work_type||'Office',r.application_url,r.deadline||null,new Date()]);
  res.status(201).json({id:result.insertId,status:'pending'});
}));
app.patch('/api/internships/:id/approval',authenticate,adminOnly,asyncRoute(async (req,res) => {
  if(!['approved','rejected'].includes(req.body.status))return res.status(400).json({error:'Status must be approved or rejected'});
  if(req.body.status==='approved'){
    const [rows]=await pool.execute('SELECT verified,application_url FROM internships WHERE id=?',[req.params.id]);
    if(!rows.length)return res.status(404).json({error:'Internship listing not found'});
    if(!rows[0].verified||!validHttpsUrl(rows[0].application_url))return res.status(400).json({error:'Verify the organization and original HTTPS application URL before approval'});
  }
  await pool.execute('UPDATE internships SET approval_status=? WHERE id=?',[req.body.status,req.params.id]);res.json({message:'Approval status updated'});
}));
app.put('/api/internships/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const fields=['company_name','company_logo_url','title','description','skills','qualification','state','city','location','duration','stipend','paid','work_type','application_url','deadline','verified'].filter(k=>Object.hasOwn(req.body,k));
  if(!fields.length)return res.status(400).json({error:'No supported internship fields supplied'});
  if(Object.hasOwn(req.body,'application_url')&&!validHttpsUrl(req.body.application_url))return res.status(400).json({error:'A valid HTTPS application URL is required'});
  if(req.body.company_logo_url&&(!validHttpsUrl(req.body.company_logo_url)||req.body.company_logo_url.length>500))return res.status(400).json({error:'Company logo URL must be a valid HTTPS URL of 500 characters or fewer'});
  const values=fields.map(k=>k==='skills'?JSON.stringify(req.body[k]):req.body[k]);
  if(fields.some(field=>field!=='verified')&&!Object.hasOwn(req.body,'verified')){
    fields.push('verified','approval_status');
    values.push(false,'pending');
  }
  await pool.execute(`UPDATE internships SET ${fields.map(k=>`${k}=?`).join(',')} WHERE id=?`,[...values,req.params.id]);res.json({message:'Internship updated'});
}));
app.delete('/api/internships/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  await pool.execute('DELETE FROM internships WHERE id=?',[req.params.id]);res.json({message:'Internship deleted'});
}));

app.post('/api/applications',authenticate,asyncRoute(async (req,res) => {
  const {internship_id}=(req.body||{});if(!Number.isInteger(Number(internship_id))||Number(internship_id)<1)return res.status(400).json({error:'A valid internship ID is required'});
  const [listings]=await pool.execute('SELECT id FROM internships WHERE id=? AND verified=TRUE AND approval_status=\'approved\' AND deadline>=CURDATE()',[internship_id]);
  if(!listings.length)return res.status(404).json({error:'Current approved internship not found'});
  await pool.execute('INSERT IGNORE INTO applications(student_id,internship_id,status) VALUES(?,?,\'applied\')',[req.user.id,internship_id]);res.status(201).json({message:'Application recorded'});
}));
app.get('/api/applications',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT a.*,i.title,i.company_name,i.application_url FROM applications a JOIN internships i ON i.id=a.internship_id WHERE a.student_id=? ORDER BY a.created_at DESC',[req.user.id]);res.json(rows);
}));
app.patch('/api/applications/:id/status',authenticate,asyncRoute(async (req,res) => {
  const id=Number(req.params.id),status=String((req.body||{}).status||'');
  if(!Number.isInteger(id)||id<1)return res.status(400).json({error:'A valid application ID is required'});
  if(!['applied','interview','selected','rejected'].includes(status))return res.status(400).json({error:'Choose Applied, Interview, Selected or Not selected'});
  const [result]=await pool.execute('UPDATE applications SET status=? WHERE id=? AND student_id=?',[status,id,req.user.id]);
  if(!result.affectedRows){
    const [rows]=await pool.execute('SELECT id FROM applications WHERE id=? AND student_id=?',[id,req.user.id]);
    if(!rows.length)return res.status(404).json({error:'Application not found'});
  }
  res.json({message:'Application status updated',status});
}));
app.get('/api/internship-tracker',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute(
    'SELECT i.id,i.company_name,i.company_logo_url,i.title,i.description,i.skills,i.qualification,i.state,i.city,i.location,i.duration,i.stipend,i.paid,i.work_type,i.application_url,i.deadline,i.last_updated,i.verified,i.approval_status,s.created_at AS saved_at,a.id AS application_id,a.status AS application_status,a.created_at AS applied_at FROM internships i LEFT JOIN saved_internships s ON s.internship_id=i.id AND s.student_id=? LEFT JOIN applications a ON a.internship_id=i.id AND a.student_id=? WHERE s.student_id IS NOT NULL OR a.student_id IS NOT NULL ORDER BY COALESCE(a.created_at,s.created_at) DESC',
    [req.user.id,req.user.id]
  );
  res.json(rows);
}));
app.get('/api/saved',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT internship_id FROM saved_internships WHERE student_id=? ORDER BY created_at DESC',[req.user.id]);res.json(rows);
}));
app.post('/api/saved',authenticate,asyncRoute(async (req,res) => {
  const {internship_id}=(req.body||{});if(!Number.isInteger(Number(internship_id))||Number(internship_id)<1)return res.status(400).json({error:'A valid internship ID is required'});
  const [listings]=await pool.execute('SELECT id FROM internships WHERE id=? AND verified=TRUE AND approval_status=\'approved\' AND deadline>=CURDATE()',[internship_id]);
  if(!listings.length)return res.status(404).json({error:'Current verified internship not found'});
  await pool.execute('INSERT IGNORE INTO saved_internships(student_id,internship_id) VALUES(?,?)',[req.user.id,internship_id]);res.json({message:'Saved'});
}));
app.delete('/api/saved/:id',authenticate,asyncRoute(async (req,res) => {await pool.execute('DELETE FROM saved_internships WHERE student_id=? AND internship_id=?',[req.user.id,req.params.id]);res.json({message:'Removed'})}));

app.get('/api/study-materials',asyncRoute(async (req,res) => {
  const clauses=[],values=[];
  if(req.query.subject){clauses.push('subject=?');values.push(req.query.subject)}
  if(req.query.semester){clauses.push('semester=?');values.push(req.query.semester)}
  if(req.query.q){clauses.push('(title LIKE ? OR topic LIKE ? OR description LIKE ?)');values.push(`%${req.query.q}%`,`%${req.query.q}%`,`%${req.query.q}%`)}
  const [rows]=await pool.execute(`SELECT id,title,subject,topic,semester,description,file_size,download_count,created_at FROM study_materials${clauses.length?` WHERE ${clauses.join(' AND ')}`:''} ORDER BY created_at DESC LIMIT 200`,values);
  res.json(rows);
}));
app.get('/api/study-materials/saved',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT m.id AS material_id,m.title,m.subject,m.topic,m.semester,m.description,m.file_size,m.download_count,s.created_at FROM saved_study_materials s JOIN study_materials m ON m.id=s.material_id WHERE s.student_id=? ORDER BY s.created_at DESC',[req.user.id]);
  res.json(rows);
}));
app.post('/api/study-materials/saved',authenticate,asyncRoute(async (req,res) => {
  const id=Number((req.body||{}).material_id);
  if(!Number.isInteger(id)||id<1)return res.status(400).json({error:'A valid study material ID is required'});
  const [materials]=await pool.execute('SELECT id FROM study_materials WHERE id=?',[id]);
  if(!materials.length)return res.status(404).json({error:'Study material not found'});
  await pool.execute('INSERT IGNORE INTO saved_study_materials(student_id,material_id) VALUES(?,?)',[req.user.id,id]);
  res.status(201).json({message:'Study material saved'});
}));
app.delete('/api/study-materials/saved/:id',authenticate,asyncRoute(async (req,res) => {
  await pool.execute('DELETE FROM saved_study_materials WHERE student_id=? AND material_id=?',[req.user.id,req.params.id]);
  res.json({message:'Study material removed from favourites'});
}));
app.get('/api/study-materials/recent',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT m.id AS material_id,m.title,m.subject,m.topic,m.semester,m.description,m.file_size,m.download_count,v.last_viewed_at FROM study_material_views v JOIN study_materials m ON m.id=v.material_id WHERE v.student_id=? ORDER BY v.last_viewed_at DESC LIMIT 30',[req.user.id]);
  res.json(rows);
}));
app.post('/api/study-materials/:id/view',authenticate,asyncRoute(async (req,res) => {
  const id=Number(req.params.id);
  if(!Number.isInteger(id)||id<1)return res.status(400).json({error:'A valid study material ID is required'});
  const [materials]=await pool.execute('SELECT id FROM study_materials WHERE id=?',[id]);
  if(!materials.length)return res.status(404).json({error:'Study material not found'});
  await pool.execute('INSERT INTO study_material_views(student_id,material_id,last_viewed_at) VALUES(?,?,CURRENT_TIMESTAMP) ON DUPLICATE KEY UPDATE last_viewed_at=CURRENT_TIMESTAMP',[req.user.id,id]);
  res.json({message:'Recent study material saved'});
}));
app.get('/api/study-materials/:id/file',asyncRoute(async (req,res) => {
  const id=Number(req.params.id);
  if(!Number.isInteger(id)||id<1)return res.status(400).json({error:'A valid study material ID is required'});
  const [rows]=await pool.execute('SELECT title,storage_provider,storage_key,file_url FROM study_materials WHERE id=?',[id]);
  if(!rows.length)return res.status(404).json({error:'Study material not found'});
  const material=rows[0],download=req.query.download==='1';
  let contents;
  try{contents=await readStudyPdf(material)}
  catch(error){
    if(error.code==='ENOENT')return res.status(404).json({error:'The PDF file is missing from storage'});
    throw error;
  }
  if(download)await pool.execute('UPDATE study_materials SET download_count=download_count+1 WHERE id=?',[id]);
  const safeName=`${String(material.title).replace(/[\\:*?"<>|\r\n]/g,' ').replace(/\//g,' ').trim()||'study-notes'}.pdf`;
  const fallbackName=safeName.replace(/[^\x20-\x7E]/g,'_').replace(/["\\]/g,'_');
  res.setHeader('Content-Type','application/pdf');
  res.setHeader('Content-Length',contents.length);
  res.setHeader('Content-Disposition',`${download?'attachment':'inline'}; filename="${fallbackName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`);
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','private, max-age=3600');
  res.send(contents);
}));
app.post('/api/study-materials',authenticate,adminOnly,studyPdfUpload.single('pdf'),asyncRoute(async (req,res) => {
  const metadata=studyMaterialMetadata(req.body||{});
  if(metadata.error)return res.status(400).json({error:metadata.error});
  if(!req.file)return res.status(400).json({error:'Choose a PDF file to upload'});
  if(req.file.buffer.length<5||req.file.buffer.subarray(0,5).toString('ascii')!=='%PDF-')return res.status(400).json({error:'The uploaded file does not contain a valid PDF header'});
  const stored=await storeStudyPdf(req.file);
  try{
    const [result]=await pool.execute('INSERT INTO study_materials(title,subject,topic,semester,description,storage_provider,storage_key,file_url,file_size,uploaded_by) VALUES(?,?,?,?,?,?,?,?,?,?)',[metadata.values.title,metadata.values.subject,metadata.values.topic,metadata.values.semester,metadata.values.description,stored.storage_provider,stored.storage_key,stored.file_url,req.file.size,req.user.id]);
    res.status(201).json({id:result.insertId,message:'Study material published'});
  }catch(error){await removeStudyPdf(stored).catch(cleanupError=>console.error('Could not clean up an unreferenced study PDF:',cleanupError));throw error}
}));
app.put('/api/study-materials/:id',authenticate,adminOnly,studyPdfUpload.single('pdf'),asyncRoute(async (req,res) => {
  const id=Number(req.params.id);
  if(!Number.isInteger(id)||id<1)return res.status(400).json({error:'A valid study material ID is required'});
  const [rows]=await pool.execute('SELECT storage_provider,storage_key,file_url FROM study_materials WHERE id=?',[id]);
  if(!rows.length)return res.status(404).json({error:'Study material not found'});
  const metadata=studyMaterialMetadata(req.body||{},true);
  if(metadata.error)return res.status(400).json({error:metadata.error});
  if(req.file&&(req.file.buffer.length<5||req.file.buffer.subarray(0,5).toString('ascii')!=='%PDF-'))return res.status(400).json({error:'The uploaded file does not contain a valid PDF header'});
  const fields=Object.keys(metadata.values),values=fields.map(field=>metadata.values[field]);
  let replacement;
  if(req.file){
    replacement=await storeStudyPdf(req.file);
    fields.push('storage_provider','storage_key','file_url','file_size');
    values.push(replacement.storage_provider,replacement.storage_key,replacement.file_url,req.file.size);
  }
  try{
    await pool.execute(`UPDATE study_materials SET ${fields.map(field=>`${field}=?`).join(',')} WHERE id=?`,[...values,id]);
  }catch(error){if(replacement)await removeStudyPdf(replacement).catch(cleanupError=>console.error('Could not clean up a replaced study PDF:',cleanupError));throw error}
  if(replacement)await removeStudyPdf(rows[0]).catch(error=>console.error(`Could not remove the replaced PDF for study material ${id}:`,error));
  res.json({message:'Study material updated'});
}));
app.delete('/api/study-materials/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const id=Number(req.params.id);
  if(!Number.isInteger(id)||id<1)return res.status(400).json({error:'A valid study material ID is required'});
  const [rows]=await pool.execute('SELECT storage_provider,storage_key,file_url FROM study_materials WHERE id=?',[id]);
  if(!rows.length)return res.status(404).json({error:'Study material not found'});
  await pool.execute('DELETE FROM study_materials WHERE id=?',[id]);
  try{await removeStudyPdf(rows[0]);res.json({message:'Study material and PDF deleted'})}
  catch(error){console.error(`Study material ${id} was removed from the database, but its stored PDF could not be deleted:`,error);res.json({message:'Study material deleted, but its stored PDF could not be removed. Check the server logs.',cleanupPending:true})}
}));
app.get('/api/admin/study-materials',authenticate,adminOnly,asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute('SELECT id,title,subject,topic,semester,description,file_size,download_count,storage_provider,created_at,updated_at FROM study_materials ORDER BY created_at DESC');
  res.json(rows);
}));

app.get('/api/quizzes/:id',asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT id,title,video_id,questions FROM quizzes WHERE id=?',[req.params.id]);if(!rows.length)return res.status(404).json({error:'Quiz not found'});res.json(rows[0]);
}));
app.get('/api/admin/quizzes',authenticate,adminOnly,asyncRoute(async (_req,res) => {
  const [rows]=await pool.execute('SELECT id,title,course_id,created_at FROM quizzes ORDER BY created_at DESC');
  res.json(rows);
}));
app.post('/api/quizzes',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const {title,video_id,questions,course_id}=req.body;
  if(!title||!Array.isArray(questions)||!questions.length)return res.status(400).json({error:'Title and a non-empty questions array are required'});
  const [r]=await pool.execute('INSERT INTO quizzes(course_id,title,video_id,questions) VALUES(?,?,?,?)',[course_id||null,title,video_id||'',JSON.stringify(questions)]);
  res.status(201).json({id:r.insertId});
}));
app.post('/api/quizzes/:id/attempt',authenticate,asyncRoute(async (req,res) => {
  const [rows]=await pool.execute('SELECT questions FROM quizzes WHERE id=?',[req.params.id]);if(!rows.length)return res.status(404).json({error:'Quiz not found'});
  const questions=rows[0].questions;const answers=req.body.answers||[];let score=0;questions.forEach((q,i)=>{if(Number(answers[i])===Number(q.answer))score++});
  await pool.execute('INSERT INTO quiz_attempts(student_id,quiz_id,score,total,answers) VALUES(?,?,?,?,?)',[req.user.id,req.params.id,score,questions.length,JSON.stringify(answers)]);
  res.json({score,total:questions.length,answers:questions.map(q=>({correct:q.answer,explanation:q.explanation}))});
}));
app.put('/api/quizzes/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  const fields=['course_id','title','video_id','questions'].filter(k=>Object.hasOwn(req.body,k));
  if(!fields.length)return res.status(400).json({error:'No supported quiz fields supplied'});
  const values=fields.map(k=>k==='questions'?JSON.stringify(req.body[k]):req.body[k]);
  await pool.execute(`UPDATE quizzes SET ${fields.map(k=>`${k}=?`).join(',')} WHERE id=?`,[...values,req.params.id]);res.json({message:'Quiz updated'});
}));
app.delete('/api/quizzes/:id',authenticate,adminOnly,asyncRoute(async (req,res) => {
  await pool.execute('DELETE FROM quizzes WHERE id=?',[req.params.id]);res.json({message:'Quiz deleted'});
}));

app.post('/api/contact',asyncRoute(async (req,res) => {
  const {name,email,subject,message}=req.body||{};
  if(typeof name!=='string'||!name.trim()||name.trim().length>120||!validEmail(email)||typeof subject!=='string'||!subject.trim()||subject.trim().length>180||typeof message!=='string'||!message.trim()||message.length>10000)return res.status(400).json({error:'Enter a valid name, email, subject and message'});
  await pool.execute('INSERT INTO contact_messages(name,email,subject,message) VALUES(?,?,?,?)',[name.trim(),email.trim().toLowerCase(),subject.trim(),message.trim()]);res.status(201).json({message:'Feedback received'});
}));

app.post('/api/assistant',asyncRoute(async (req,res) => {
  const body=req.body||{},message=String(body.message||'').trim();if(!message)return res.status(400).json({error:'A message is required'});
  if(!process.env.AI_API_KEY) return res.status(503).json({error:'AI_API_KEY is not configured'});
  const response=await fetch(process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Authorization':`Bearer ${process.env.AI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.AI_MODEL||'gpt-4o-mini',temperature:.4,max_tokens:600,messages:[{role:'system',content:'You are SkillBot, a supportive Indian youth career mentor. Ask for education level, interests and goals when needed. Identify skill gaps only from details the user provides. Give clear skill roadmaps, practical projects, internship advice and realistic weekly learning plans. Never claim an opportunity is real unless the user supplies a verified link.'},...(Array.isArray(body.history)?body.history:[]).filter(item=>item&&['user','assistant'].includes(item.role)&&typeof item.content==='string').slice(-8),{role:'user',content:message}]})});
  if(!response.ok){const detail=await response.text();console.error('AI provider error:',detail);return res.status(502).json({error:'AI provider request failed'})}
  const data=await response.json();const reply=data.choices?.[0]?.message?.content;if(!reply)return res.status(502).json({error:'AI provider returned no answer'});res.json({reply});
}));

app.get('/api/admin/analytics',authenticate,adminOnly,asyncRoute(async (_req,res) => {
  const [students]=await pool.execute('SELECT COUNT(*) AS count FROM users WHERE role=\'student\'');
  const [courses]=await pool.execute('SELECT COUNT(*) AS count FROM courses');
  const [internships]=await pool.execute('SELECT COUNT(*) AS count FROM internships');
  const [applications]=await pool.execute('SELECT COUNT(*) AS count FROM applications');
  res.json({students:students[0].count,courses:courses[0].count,internships:internships[0].count,applications:applications[0].count});
}));

app.get('*',(req,res)=>{if(req.path.startsWith('/api/'))return res.status(404).json({error:'API route not found'});res.sendFile(path.join(frontendDir,'index.html'))});
app.use((err,_req,res,_next)=>{
  console.error(err);
  const status=err.code==='LIMIT_FILE_SIZE'?413:(err.status||500);
  const message=err.code==='ER_DUP_ENTRY'?'This record already exists':err.code==='LIMIT_FILE_SIZE'?'PDF files must be 4 MB or smaller':status<500?err.message:'Server error';
  res.status(status).json({error:message});
});

if(require.main===module)app.listen(port,()=>console.log(`SkillBridge running at http://localhost:${port}`));
module.exports=app;
