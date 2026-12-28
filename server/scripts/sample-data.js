// Made-up people, companies and jobs for development and the public demo.

// prettier-ignore
const FIRST_NAMES = [
  'Alice', 'Bruno', 'Carmen', 'Dev', 'Elena', 'Farid', 'Grace', 'Hugo', 'Imani', 'Jonas',
  'Keiko', 'Leo', 'Mina', 'Noel', 'Olivia', 'Pavel', 'Quinn', 'Rosa', 'Samir', 'Tessa',
  'Umar', 'Vera', 'Wes', 'Yara', 'Zoe',
];

// prettier-ignore
const LAST_NAMES = [
  'Abbott', 'Bowen', 'Castle', 'Dunn', 'Ellery', 'Frost', 'Garner', 'Hale', 'Ivers', 'Jessop',
  'Kerr', 'Lowell', 'Marsh', 'Nolan', 'Oakes', 'Pryor', 'Quill', 'Rowe', 'Stone', 'Tate',
  'Usher', 'Vance', 'Wilde', 'York', 'Zeller',
];

const RESUMES = [
  `EXPERIENCE
Office assistant, two years. Answered phones, booked rooms and kept the supply list.

EDUCATION
Diploma in business administration

SKILLS
Spreadsheets, scheduling, a second language`,
  `EXPERIENCE
Junior web developer, one year. Built landing pages and fixed layout bugs.
Shop assistant, three years.

PROJECTS
A recipe site with search, and a bus-times page for my street`,
  `EXPERIENCE
Line cook, four years. Ran the grill on weekends and trained new starters.

CERTIFICATES
Food safety level 2, first aid`,
];

const JOBS = [
  {
    title: 'Frontend Developer',
    company: 'Bluefinch Software',
    jobType: 'full-time',
    industry: 'Information Technology',
    salary: 92000,
    location: 'Remote',
    description:
      'Build the booking pages for a scheduling app used by about 400 clinics. You would work in React with one designer and two backend developers, and your code goes out every week.',
  },
  {
    title: 'Backend Developer (Node.js)',
    company: 'Bluefinch Software',
    jobType: 'full-time',
    industry: 'Information Technology',
    salary: 104000,
    location: 'Austin, TX',
    description:
      'Look after the API behind our scheduling app. The first project is moving reminder emails onto a queue so they stop slowing down bookings. MongoDB experience helps.',
  },
  {
    title: 'IT Support Technician',
    company: 'Oakwick Schools',
    jobType: 'full-time',
    industry: 'Information Technology',
    salary: 52000,
    location: 'Denver, CO',
    description:
      'Keep laptops, printers and classroom screens working across three schools. Expect a mix of tickets, walk-ups and one big project each summer.',
  },
  {
    title: 'QA Tester',
    company: 'Tinbird Robotics',
    jobType: 'contract',
    industry: 'Information Technology',
    salary: 68000,
    location: 'Boston, MA',
    description:
      'Six-month contract testing the app that controls our warehouse robots. You would write test plans, try to break things and help the team decide what gets fixed first.',
  },
  {
    title: 'Registered Nurse',
    company: 'Fernhollow Clinic',
    jobType: 'full-time',
    industry: 'Healthcare',
    salary: 86000,
    location: 'Portland, OR',
    description:
      'Join a family clinic with six exam rooms. Days only, no weekends, and the same patients often enough to get to know them.',
  },
  {
    title: 'Medical Receptionist',
    company: 'Fernhollow Clinic',
    jobType: 'part-time',
    industry: 'Healthcare',
    salary: 29000,
    location: 'Portland, OR',
    description:
      'Greet patients, book appointments and sort out insurance questions. Twenty-four hours a week over three mornings and one full day.',
  },
  {
    title: 'Physical Therapy Assistant',
    company: 'Halden Street Rehab',
    jobType: 'full-time',
    industry: 'Healthcare',
    salary: 61000,
    location: 'Chicago, IL',
    description:
      'Work alongside two therapists helping people recover from knee and hip surgery. We pay for your license renewal and training days.',
  },
  {
    title: 'Middle School Science Teacher',
    company: 'Oakwick Schools',
    jobType: 'full-time',
    industry: 'Education',
    salary: 58000,
    location: 'Denver, CO',
    description:
      'Teach grades 6 to 8 with a lab of your own and a small budget for experiments. Class sizes are capped at 24.',
  },
  {
    title: 'After-School Tutor',
    company: 'Maplehill Learning',
    jobType: 'part-time',
    industry: 'Education',
    salary: 24000,
    location: 'Seattle, WA',
    description:
      'Help groups of three or four students with math and reading, Monday to Thursday from 3 to 6. Training is paid.',
  },
  {
    title: 'Payroll Accountant',
    company: 'Halden Street Credit Union',
    jobType: 'full-time',
    industry: 'Finance',
    salary: 74000,
    location: 'Chicago, IL',
    description:
      'Run payroll twice a month for 180 people and help close the books. We are replacing our payroll software this year and want you involved in picking it.',
  },
  {
    title: 'Loan Officer',
    company: 'Halden Street Credit Union',
    jobType: 'full-time',
    industry: 'Finance',
    salary: 69000,
    location: 'Chicago, IL',
    description:
      'Meet members, work out what they can afford and guide them through first-home and car loans. No sales targets.',
  },
  {
    title: 'Store Manager',
    company: 'Stitch & Harbor',
    jobType: 'full-time',
    industry: 'Retail',
    salary: 57000,
    location: 'New York, NY',
    description:
      'Run a fabric shop with a team of seven. You would handle ordering, schedules and our Thursday sewing classes.',
  },
  {
    title: 'Weekend Sales Associate',
    company: 'Stitch & Harbor',
    jobType: 'part-time',
    industry: 'Retail',
    salary: 21000,
    location: 'New York, NY',
    description:
      'Cut fabric, help people find what they need and keep the shelves tidy. Saturdays and Sundays, with extra shifts in December if you want them.',
  },
  {
    title: 'CNC Machine Operator',
    company: 'Brightforge Tools',
    jobType: 'full-time',
    industry: 'Manufacturing',
    salary: 59000,
    location: 'Chicago, IL',
    description:
      'Set up and run three-axis mills making parts for garden tools. Four ten-hour days, and Fridays off.',
  },
  {
    title: 'Quality Inspector',
    company: 'Brightforge Tools',
    jobType: 'full-time',
    industry: 'Manufacturing',
    salary: 54000,
    location: 'Chicago, IL',
    description:
      'Measure finished parts, log what is out of tolerance and work with operators to find out why. You can read a drawing and use a micrometer.',
  },
  {
    title: 'Site Carpenter',
    company: 'Hollowbrook Builders',
    jobType: 'full-time',
    industry: 'Construction',
    salary: 66000,
    location: 'Austin, TX',
    description:
      'Framing and finish work on small apartment buildings. Bring your own hand tools and we supply the rest.',
  },
  {
    title: 'Construction Estimator',
    company: 'Hollowbrook Builders',
    jobType: 'full-time',
    industry: 'Construction',
    salary: 82000,
    location: 'Austin, TX',
    description:
      'Price jobs from drawings and site visits. You would take over from someone who is retiring in the spring, so there is time for a proper handover.',
  },
  {
    title: 'Line Cook',
    company: 'Copperkettle Kitchens',
    jobType: 'full-time',
    industry: 'Hospitality',
    salary: 42000,
    location: 'San Francisco, CA',
    description:
      'Evening shifts in a 60-seat restaurant with an open kitchen. The menu changes every month and cooks get a say in it.',
  },
  {
    title: 'Front Desk Agent',
    company: 'Moss & Lantern Hotel',
    jobType: 'part-time',
    industry: 'Hospitality',
    salary: 27000,
    location: 'Seattle, WA',
    description:
      'Check guests in, answer questions about the area and sort out small problems before they become big ones. Mostly evenings.',
  },
  {
    title: 'Delivery Driver',
    company: 'Dunmere Freight',
    jobType: 'full-time',
    industry: 'Transportation and Logistics',
    salary: 51000,
    location: 'Los Angeles, CA',
    description:
      'Local routes in an electric van, home every night. About 60 stops a day, and nothing heavier than 50 pounds.',
  },
  {
    title: 'Warehouse Coordinator',
    company: 'Dunmere Freight',
    jobType: 'full-time',
    industry: 'Transportation and Logistics',
    salary: 56000,
    location: 'Los Angeles, CA',
    description:
      'Plan what goes on which truck and keep the dock moving. You would lead a morning crew of eight.',
  },
  {
    title: 'Account Executive',
    company: 'Vireo Telecom',
    jobType: 'full-time',
    industry: 'Sales',
    salary: 78000,
    location: 'Remote',
    description:
      'Sell phone and internet plans to small offices. Most leads come from referrals, so there is little cold calling.',
  },
  {
    title: 'Social Media Coordinator',
    company: 'Quillfeather Studio',
    jobType: 'contract',
    industry: 'Marketing and Advertising',
    salary: 48000,
    location: 'Remote',
    description:
      'Three-month contract planning posts for four food brands. You would write captions, shoot short videos and report on what worked.',
  },
  {
    title: 'Marketing Intern',
    company: 'Quillfeather Studio',
    jobType: 'internship',
    industry: 'Marketing and Advertising',
    salary: 36000,
    location: 'New York, NY',
    description:
      'A paid summer internship. You would help run two real campaigns and present the results to the client at the end.',
  },
  {
    title: 'Customer Support Specialist',
    company: 'Vireo Telecom',
    jobType: 'full-time',
    industry: 'Customer Service',
    salary: 45000,
    location: 'Remote',
    description:
      'Answer chat and email from customers and spot problems that keep coming up. The support team meets with engineers every week.',
  },
  {
    title: 'Permit Clerk',
    company: 'City of Marrowdale',
    jobType: 'full-time',
    industry: 'Government and Public Administration',
    salary: 47000,
    location: 'Portland, OR',
    description:
      'Review building permit forms and help residents fix the ones that are missing something. Steady hours and a pension.',
  },
  {
    title: 'Parks Program Intern',
    company: 'City of Marrowdale',
    jobType: 'internship',
    industry: 'Government and Public Administration',
    salary: 34000,
    location: 'Portland, OR',
    description:
      'Help plan summer events in eight city parks. Good for anyone who likes being outside and is not afraid of a spreadsheet.',
  },
  {
    title: 'Mechanical Engineer',
    company: 'Tinbird Robotics',
    jobType: 'full-time',
    industry: 'Engineering',
    salary: 108000,
    location: 'Boston, MA',
    description:
      'Design the arm that lifts boxes off the shelf. You would take a part from sketch to prototype to production, with a machine shop down the hall.',
  },
  {
    title: 'Firmware Intern',
    company: 'Tinbird Robotics',
    jobType: 'internship',
    industry: 'Engineering',
    salary: 52000,
    location: 'Boston, MA',
    description:
      'Spend twelve weeks writing C for the sensors on our robots. You get a mentor, a desk robot and a project that ships.',
  },
  {
    title: 'Property Manager',
    company: 'Larkspur Lane Realty',
    jobType: 'full-time',
    industry: 'Real Estate',
    salary: 63000,
    location: 'San Francisco, CA',
    description:
      'Look after five small apartment buildings. You would handle repairs, renewals and the occasional noise complaint.',
  },
  {
    title: 'Copy Editor',
    company: 'Paperlark Press',
    jobType: 'contract',
    industry: 'Media and Entertainment',
    salary: 55000,
    location: 'Remote',
    description:
      'Edit two nonfiction books on a four-month contract. We follow a house style guide and pay half up front.',
  },
  {
    title: 'Video Editor',
    company: 'Paperlark Press',
    jobType: 'full-time',
    industry: 'Media and Entertainment',
    salary: 67000,
    location: 'Los Angeles, CA',
    description:
      'Cut author interviews and short trailers. You would own the edit from the raw footage to the final upload.',
  },
  {
    title: 'Network Technician',
    company: 'Vireo Telecom',
    jobType: 'full-time',
    industry: 'Telecommunications',
    salary: 64000,
    location: 'Seattle, WA',
    description:
      'Install and repair fiber connections for small businesses. A van, tools and training on our gear are included.',
  },
  {
    title: 'Greenhouse Supervisor',
    company: 'Sunfield Cooperative',
    jobType: 'full-time',
    industry: 'Agriculture',
    salary: 53000,
    location: 'Seattle, WA',
    description:
      'Lead a crew of twelve growing tomatoes and peppers under glass, from planting to packing. Housing is available on site.',
  },
  {
    title: 'Solar Installer',
    company: 'Palewind Energy',
    jobType: 'full-time',
    industry: 'Energy and Utilities',
    salary: 60000,
    location: 'Denver, CO',
    description:
      'Put panels on roofs in teams of three. No experience needed if you are comfortable with heights and can lift 50 pounds.',
  },
  {
    title: 'Paralegal',
    company: 'Tamber & Rowe',
    jobType: 'full-time',
    industry: 'Legal Services',
    salary: 65000,
    location: 'New York, NY',
    description:
      'Support two attorneys who handle tenant cases. You would draft filings, gather documents and keep the calendar straight.',
  },
];

const COMMENTS = [
  [5, 'Clear about what they wanted and quick to answer questions.'],
  [5, 'Paid on time and kept to everything in the contract.'],
  [5, 'I would work with them again.'],
  [5, 'Took the time to show me how things were done.'],
  [4, 'Good hiring process. I heard back within a week.'],
  [4, 'Friendly team and fair hours.'],
  [4, 'Flexible when something came up at home.'],
  [4, 'Gave useful feedback, even when I did not get the job.'],
  [3, 'Fine overall. The instructions could have been clearer.'],
  [3, 'Slow to reply, but the work was as described.'],
  [2, 'The plan kept changing halfway through.'],
  [2, 'Nice people, but the pay was low for the amount of work.'],
];

const TICKETS = [
  ['Apply button does nothing', 'I can open the listing, but nothing happens when I press Apply.'],
  [
    'Listing shows the wrong city',
    'I moved the job to Denver yesterday and the board still says Austin for me.',
  ],
  ['Cannot change my photo', 'It says the file is too large, but it is only 6 MB.'],
  [
    'Someone copied my listing',
    'Another account posted my job word for word. Can you take it down?',
  ],
  [
    'Filter leaves out remote jobs',
    'When I pick an industry I expected remote jobs to show up too.',
  ],
  ['How do I close a listing?', 'We hired someone last week and I am still getting applications.'],
  ['Applied to the wrong job', 'I pressed Apply on the job below the one I wanted. Can I undo it?'],
  [
    'Typo in my username',
    'I signed up with an extra letter. Is there a way to fix it without losing my applications?',
  ],
  [
    'Rude comment on my profile',
    'Someone I have never worked with left a comment. Please have a look.',
  ],
  [
    'Cannot see who applied',
    'My listing says there are applications but the list is empty on my phone.',
  ],
  [
    'Salary slider is hard to use',
    'It is tricky to land on an exact number on a small screen. A text box would help.',
  ],
  ['Please delete my account', 'I found a job. Thanks for the site.'],
];

module.exports = { FIRST_NAMES, LAST_NAMES, RESUMES, JOBS, COMMENTS, TICKETS };
