USE skillbridge;

UPDATE internships
SET verified=FALSE,approval_status='pending'
WHERE company_name IN ('CodeCraft India','GreenGrid Foundation','SkillFirst Labs');

ALTER TABLE users ADD COLUMN resume_data JSON;

CREATE TABLE skill_projects (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  level ENUM('Beginner','Intermediate','Advanced') NOT NULL DEFAULT 'Beginner',
  skills JSON NOT NULL,
  github_url VARCHAR(500) NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE community_posts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  body TEXT NOT NULL,
  project_url VARCHAR(500),
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_community_status_created (status, created_at),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE learning_activity (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  activity_type ENUM('career_path','project','placement','challenge','notes') NOT NULL,
  reference_key VARCHAR(120) NOT NULL,
  score SMALLINT UNSIGNED,
  total SMALLINT UNSIGNED,
  details JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_learning_activity_student_date (student_id, created_at),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO skill_projects(title,category,description,level,skills,github_url) VALUES
('Accessible personal portfolio','Web Development','Build a responsive portfolio with semantic HTML, keyboard-friendly navigation and honest project summaries. Test it on mobile and publish your own code. The linked repository is a CSS reference, not a finished student project.','Beginner',JSON_ARRAY('HTML','CSS','Accessibility','Git'), 'https://github.com/primer/css'),
('Student task planner API','Backend Development','Create a tested REST API for tasks with input validation, clear error responses and a short API guide. Use the linked framework repository as a reference and publish your own implementation.','Intermediate',JSON_ARRAY('Node.js','Express','REST APIs','Testing'),'https://github.com/expressjs/express'),
('Coursework data insights','Data Science','Choose a public dataset, clean it, answer a focused question and publish a dashboard with methodology and limitations. The linked repository is a data-analysis library reference.','Intermediate',JSON_ARRAY('Python','Pandas','Data Visualization','Statistics'),'https://github.com/pandas-dev/pandas'),
('Model evaluation report','Machine Learning','Train a small baseline classifier on an appropriate public dataset, compare evaluation metrics and document bias, limitations and reproducibility. The linked repository is a machine-learning toolkit reference.','Advanced',JSON_ARRAY('Python','Scikit-learn','Model Evaluation','Responsible AI'),'https://github.com/scikit-learn/scikit-learn');
