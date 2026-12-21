USE skillbridge;

INSERT INTO courses(title,category,description,level,duration,video_url,certificate_supported,is_published) VALUES
('Python Programming','Programming','Learn Python syntax, automation, APIs and practical programming projects.','Beginner','8 weeks','https://www.youtube.com/watch?v=rfscVS0vtbw',FALSE,TRUE),
('Web Development','Web Development','Build responsive websites using HTML, CSS, JavaScript and React.','Beginner','10 weeks','https://www.youtube.com/watch?v=UB1O30fR-EE',FALSE,TRUE),
('AI & Machine Learning','Artificial Intelligence','Understand machine learning, Python libraries, models and responsible AI.','Intermediate','12 weeks','https://www.youtube.com/watch?v=JMUxmLyrhSk',FALSE,TRUE),
('Data Analytics','Data Science','Analyze data with spreadsheets, SQL, Python and visual dashboards.','Beginner','9 weeks','https://www.youtube.com/watch?v=ua-CiDNNj30',FALSE,TRUE);

INSERT INTO skill_projects(title,category,description,level,skills,github_url) VALUES
('Accessible personal portfolio','Web Development','Build a responsive portfolio with semantic HTML, keyboard-friendly navigation and honest project summaries. Test it on mobile and publish your own code. The linked repository is a CSS reference, not a finished student project.','Beginner',JSON_ARRAY('HTML','CSS','Accessibility','Git'), 'https://github.com/primer/css'),
('Student task planner API','Backend Development','Create a tested REST API for tasks with input validation, clear error responses and a short API guide. Use the linked framework repository as a reference and publish your own implementation.','Intermediate',JSON_ARRAY('Node.js','Express','REST APIs','Testing'),'https://github.com/expressjs/express'),
('Coursework data insights','Data Science','Choose a public dataset, clean it, answer a focused question and publish a dashboard with methodology and limitations. The linked repository is a data-analysis library reference.','Intermediate',JSON_ARRAY('Python','Pandas','Data Visualization','Statistics'),'https://github.com/pandas-dev/pandas'),
('Model evaluation report','Machine Learning','Train a small baseline classifier on an appropriate public dataset, compare evaluation metrics and document bias, limitations and reproducibility. The linked repository is a machine-learning toolkit reference.','Advanced',JSON_ARRAY('Python','Scikit-learn','Model Evaluation','Responsible AI'),'https://github.com/scikit-learn/scikit-learn');

INSERT INTO quizzes(course_id,title,video_id,questions) VALUES
(1,'Python video knowledge check','rfscVS0vtbw',JSON_ARRAY(
  JSON_OBJECT('q','What is Python primarily known for?','options',JSON_ARRAY('Complex hardware syntax','Readable general-purpose syntax','Only mobile apps','Only database queries'),'answer',1,'explanation','Python emphasizes readable, general-purpose syntax and has a large ecosystem.'),
  JSON_OBJECT('q','Which command displays output?','options',JSON_ARRAY('print()','show()','write()','display()'),'answer',0,'explanation','print() writes a value to standard output.'),
  JSON_OBJECT('q','Which is a Python list?','options',JSON_ARRAY('{1,2}','(1,2)','[1,2]','<1,2>'),'answer',2,'explanation','Square brackets create a list.')
));
