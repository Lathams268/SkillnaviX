import { JAVA_CURRICULUM } from './javaCourse.js';
import { DSA_CURRICULUM } from './dsaCourse.js';
import { PYTHON_UPGRADED_LESSONS } from './pythonUpgradedLessons.js';
import { FULL_STACK_CURRICULUM } from './fullStackCourse.js';
import { DATA_SCIENCE_CURRICULUM } from './dataScienceCourse.js';
import { AI_ML_CURRICULUM } from './aiMlCourse.js';
import { CLOUD_CURRICULUM } from './cloudCourse.js';
import { CYBER_SECURITY_CURRICULUM } from './cyberSecurityCourse.js';
import { EMBEDDED_IOT_CURRICULUM } from './embeddedIotCourse.js';
import { OS_CURRICULUM } from './osCourse.js';
import { DBMS_CURRICULUM } from './dbmsCourse.js';
import { CN_CURRICULUM } from './cnCourse.js';
import { C_CURRICULUM, CPP_CURRICULUM, JAVASCRIPT_CURRICULUM } from './languagesCourse.js';
import { APTITUDE_FULL_LESSONS } from './aptitudeLessons.js';
import { attachTricksSection } from './topicTricks.js';

export const EXTRA_COURSES_BY_SLUG = {
  java: JAVA_CURRICULUM,
  c: C_CURRICULUM,
  cpp: CPP_CURRICULUM,
  javascript: JAVASCRIPT_CURRICULUM,
  dsa: DSA_CURRICULUM,
  'full-stack': FULL_STACK_CURRICULUM,
  'data-science': DATA_SCIENCE_CURRICULUM,
  'ai-ml': AI_ML_CURRICULUM,
  cloud: CLOUD_CURRICULUM,
  'cyber-security': CYBER_SECURITY_CURRICULUM,
  'embedded-iot': EMBEDDED_IOT_CURRICULUM,
  os: OS_CURRICULUM,
  dbms: DBMS_CURRICULUM,
  cn: CN_CURRICULUM
};

export { PYTHON_UPGRADED_LESSONS, APTITUDE_FULL_LESSONS, attachTricksSection };
