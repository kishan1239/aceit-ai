export const careerPaths = [
    {
        id: 'mern', title: 'MERN Developer', icon: 'fa-code',
        project: 'Build a small full stack app that saves and displays records.',
        skills: [
            ['HTML & CSS', 'Build a responsive page with semantic sections and a mobile layout.'],
            ['JavaScript', 'Practice arrays, objects, promises and error handling in a small app.'],
            ['React', 'Create a form and list view using components, state and effects.'],
            ['Node.js', 'Write a small server that returns data for a frontend page.'],
            ['Express', 'Add routes and validation for creating and editing records.'],
            ['MongoDB', 'Model a collection and practice queries for filtering records.'],
        ],
    },
    {
        id: 'data', title: 'Data Analyst', icon: 'fa-chart-column',
        project: 'Create a dashboard that answers three questions from a public dataset.',
        skills: [
            ['Spreadsheets', 'Clean a table and summarize it with formulas and a pivot table.'],
            ['SQL', 'Practice joins, grouping and window functions on a sample dataset.'],
            ['Python', 'Use Python to clean a CSV and calculate summary statistics.'],
            ['Statistics', 'Compare distributions and explain the limits of a sample.'],
            ['Visualization', 'Choose charts for trends, comparisons and distributions.'],
            ['Dashboards', 'Build a report with filters and explain its key findings.'],
        ],
    },
    {
        id: 'java', title: 'Java Developer', icon: 'fa-laptop-code',
        project: 'Build a small Java service that manages a collection of records.',
        skills: [
            ['Java basics', 'Write classes and methods that handle a simple business task.'],
            ['OOP', 'Model a problem using interfaces and composition.'],
            ['Collections', 'Practice lists, maps and sets with a small data exercise.'],
            ['SQL', 'Write joins and aggregate queries against a sample database.'],
            ['Spring Boot', 'Create a basic service with a controller and data layer.'],
            ['REST APIs', 'Design a set of endpoints for reading and updating records.'],
        ],
    },
    {
        id: 'design', title: 'UI/UX Designer', icon: 'fa-pen-ruler',
        project: 'Document a small design case study from research to prototype.',
        skills: [
            ['User research', 'Write interview questions and group findings into themes.'],
            ['Wireframing', 'Sketch a task flow and low fidelity screens for a student app.'],
            ['Figma', 'Create reusable components and responsive frames.'],
            ['Prototyping', 'Connect screens into a clickable flow for a key task.'],
            ['Design systems', 'Define typography, color and component states for a small system.'],
            ['Usability testing', 'Run a task walkthrough and record issues to improve.'],
        ],
    },
];

export const exampleSkills = () => Object.fromEntries(careerPaths.map((role) => [role.id, [0, 1]]));

export const makeWeeklyPlan = (role, known, weeks) => {
    const tasks = role.skills.filter((_, index) => !known.includes(index))
        .map(([name, exercise]) => ({ name, exercise }));
    const practiceTopics = tasks.length ? tasks.map((task) => task.name) : role.skills.map(([name]) => name);
    let review = 0;
    while (tasks.length + 2 < weeks) {
        const topic = practiceTopics[review % practiceTopics.length];
        tasks.push({ name: `Review ${topic}`, exercise: `Repeat a small ${topic} exercise and note what needs more practice.` });
        review += 1;
    }
    tasks.push({ name: 'Portfolio project', exercise: role.project });
    tasks.push({ name: 'Resume review', exercise: 'Add the work you completed to your resume and review it against a job description.' });
    const plan = Array.from({ length: weeks }, () => []);
    tasks.forEach((task, index) => plan[Math.min(weeks - 1, Math.floor(index * weeks / tasks.length))].push(task));
    return plan.map((items, index) => ({
        week: index + 1,
        tasks: items.length ? items : [{ name: 'Practice and review', exercise: 'Revisit the previous exercise and record what you learned.' }],
    }));
};
