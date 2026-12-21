USE skillbridge;

ALTER TABLE users ADD COLUMN internship_preferences JSON;
ALTER TABLE internships ADD COLUMN company_logo_url VARCHAR(500);

ALTER TABLE applications
  MODIFY status ENUM('submitted','under_review','accepted','rejected','applied','interview','selected') NOT NULL DEFAULT 'applied';

UPDATE applications
SET status=CASE status
  WHEN 'submitted' THEN 'applied'
  WHEN 'under_review' THEN 'interview'
  WHEN 'accepted' THEN 'selected'
  ELSE status
END;

ALTER TABLE applications
  MODIFY status ENUM('applied','interview','selected','rejected') NOT NULL DEFAULT 'applied';
