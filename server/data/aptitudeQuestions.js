/**
 * Curated placement aptitude question bank (server-side only so answers cannot be inspected).
 */
export const APTITUDE_QUESTIONS = [
    // Quantitative Aptitude
    { id: 'q1', category: 'Quantitative', question: 'A shopkeeper buys an item for ₹400 and sells it for ₹500. What is the profit percentage?', options: ['20%', '25%', '30%', '15%'], correctIndex: 1, explanation: 'Profit = 500 − 400 = ₹100. Profit % = (100 / 400) × 100 = 25%.' },
    { id: 'q2', category: 'Quantitative', question: 'If 6 workers can complete a task in 10 days, how many days will 12 workers take at the same rate?', options: ['4 days', '5 days', '6 days', '8 days'], correctIndex: 1, explanation: 'Total work = 6 × 10 = 60 worker-days. With 12 workers: 60 / 12 = 5 days.' },
    { id: 'q3', category: 'Quantitative', question: 'A train 150 m long runs at 54 km/h. How long does it take to cross a pole?', options: ['8 sec', '10 sec', '12 sec', '15 sec'], correctIndex: 1, explanation: '54 km/h = 54 × (5/18) = 15 m/s. Time = 150 / 15 = 10 seconds.' },
    { id: 'q4', category: 'Quantitative', question: 'What is 15% of 600?', options: ['60', '75', '90', '120'], correctIndex: 2, explanation: '15% of 600 = (15 / 100) × 600 = 90.' },
    { id: 'q5', category: 'Quantitative', question: 'The average of 5 numbers is 20. If one number (40) is removed, what is the new average?', options: ['12', '15', '16', '18'], correctIndex: 1, explanation: 'Sum = 5 × 20 = 100. Remaining sum = 100 − 40 = 60. New average = 60 / 4 = 15.' },
    { id: 'q6', category: 'Quantitative', question: 'If the ratio of boys to girls in a class is 3:2 and there are 30 boys, how many girls are there?', options: ['15', '18', '20', '24'], correctIndex: 2, explanation: '3 parts = 30 ⇒ 1 part = 10 ⇒ 2 parts (girls) = 20.' },
    { id: 'q7', category: 'Quantitative', question: 'A fair six-sided die is rolled once. What is the probability of getting an even number?', options: ['1/6', '1/3', '1/2', '2/3'], correctIndex: 2, explanation: 'Even outcomes are {2, 4, 6} = 3 out of 6 ⇒ 3/6 = 1/2.' },
    { id: 'q8', category: 'Quantitative', question: 'Simple interest on ₹2,000 at 5% per annum for 3 years is:', options: ['₹250', '₹300', '₹350', '₹400'], correctIndex: 1, explanation: 'SI = (P × R × T) / 100 = (2000 × 5 × 3) / 100 = ₹300.' },

    // Logical Reasoning
    { id: 'l1', category: 'Logical', question: 'Find the next number in the series: 2, 6, 12, 20, 30, ?', options: ['38', '40', '42', '44'], correctIndex: 2, explanation: 'Differences are +4, +6, +8, +10, so next is +12 ⇒ 30 + 12 = 42.' },
    { id: 'l2', category: 'Logical', question: 'If CAT is coded as DBU, how is DOG coded?', options: ['EPH', 'EPF', 'CPH', 'EOG'], correctIndex: 0, explanation: 'Each letter shifts +1 forward: D→E, O→P, G→H ⇒ EPH.' },
    { id: 'l3', category: 'Logical', question: 'A man walks 3 km North, then 4 km East. How far is he from the starting point?', options: ['5 km', '6 km', '7 km', '4.5 km'], correctIndex: 0, explanation: 'By Pythagoras theorem: √(3² + 4²) = √(9 + 16) = √25 = 5 km.' },
    { id: 'l4', category: 'Logical', question: 'Pointing to a photograph, Maya says, "He is the son of my mother’s only son." Who is the person in the photo?', options: ['Maya’s brother', 'Maya’s nephew', 'Maya’s uncle', 'Maya’s cousin'], correctIndex: 1, explanation: 'Maya’s mother’s only son is Maya’s brother. His son is Maya’s nephew.' },
    { id: 'l5', category: 'Logical', question: 'Find the odd one out: 16, 25, 36, 48, 64.', options: ['16', '25', '48', '64'], correctIndex: 2, explanation: 'All others are perfect squares (4², 5², 6², 8²). 48 is not.' },
    { id: 'l6', category: 'Logical', question: 'All pens are books. All books are bags. Which conclusion must be true?', options: ['All bags are pens', 'All pens are bags', 'No pen is a bag', 'Some bags are not books'], correctIndex: 1, explanation: 'By transitivity: Pens ⊆ Books ⊆ Bags ⇒ All pens are bags.' },
    { id: 'l7', category: 'Logical', question: 'What comes next in the pattern: AZ, BY, CX, DW, ?', options: ['EU', 'EV', 'FV', 'EW'], correctIndex: 1, explanation: 'First letter moves forward (A→B→C→D→E), second moves backward (Z→Y→X→W→V) ⇒ EV.' },
    { id: 'l8', category: 'Logical', question: 'If Monday falls on the 1st of a month, what day falls on the 22nd?', options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday'], correctIndex: 1, explanation: '22 − 1 = 21 days later. Since 21 is divisible by 7, it is the same day: Monday.' },

    // Verbal Ability
    { id: 'v1', category: 'Verbal', question: 'Choose the synonym of "ABUNDANT":', options: ['Scarce', 'Plentiful', 'Fragile', 'Brief'], correctIndex: 1, explanation: '"Abundant" means existing in large quantities — same as "Plentiful".' },
    { id: 'v2', category: 'Verbal', question: 'Choose the antonym of "OPTIMISTIC":', options: ['Hopeful', 'Cheerful', 'Pessimistic', 'Confident'], correctIndex: 2, explanation: 'The opposite of optimistic (hopeful) is pessimistic.' },
    { id: 'v3', category: 'Verbal', question: 'Fill in the blank: Neither the manager nor the employees _____ present.', options: ['was', 'were', 'is', 'has'], correctIndex: 1, explanation: 'With "neither…nor", the verb agrees with the nearest subject ("employees", plural) ⇒ "were".' },
    { id: 'v4', category: 'Verbal', question: 'What does the idiom "break the ice" mean?', options: ['Cause an argument', 'Start a friendly conversation', 'Stop working early', 'Reveal a secret'], correctIndex: 1, explanation: '"Break the ice" means easing tension and starting a conversation.' },
    { id: 'v5', category: 'Verbal', question: 'Choose the correctly spelled word:', options: ['Accomodate', 'Acommodate', 'Accommodate', 'Accomodat'], correctIndex: 2, explanation: 'Correct spelling has double "c" and double "m": Accommodate.' },
    { id: 'v6', category: 'Verbal', question: 'Choose the grammatically correct sentence:', options: ['She don’t like coffee.', 'She doesn’t likes coffee.', 'She doesn’t like coffee.', 'She not like coffee.'], correctIndex: 2, explanation: 'Third-person singular negative uses "doesn’t" + base verb: "She doesn’t like coffee."' },
    { id: 'v7', category: 'Verbal', question: 'Choose the synonym of "CONCISE":', options: ['Lengthy', 'Brief', 'Confusing', 'Noisy'], correctIndex: 1, explanation: '"Concise" means giving information clearly and in few words — "Brief".' },
    { id: 'v8', category: 'Verbal', question: 'Fill in the blank: He has been working here _____ 2022.', options: ['for', 'from', 'since', 'by'], correctIndex: 2, explanation: 'Use "since" with a specific starting point in time (2022).' },

    // Technical / CS Basics
    { id: 't1', category: 'Technical', question: 'What is the time complexity of binary search on a sorted array of n elements?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], correctIndex: 1, explanation: 'Binary search halves the search range each step, giving O(log n).' },
    { id: 't2', category: 'Technical', question: 'Which HTTP status code indicates a resource was successfully created?', options: ['200 OK', '201 Created', '204 No Content', '404 Not Found'], correctIndex: 1, explanation: '201 Created confirms a new resource was created (e.g., after POST).' },
    { id: 't3', category: 'Technical', question: 'Which data structure follows the FIFO (First In, First Out) principle?', options: ['Stack', 'Queue', 'Tree', 'Graph'], correctIndex: 1, explanation: 'A Queue removes the earliest inserted element first (FIFO).' },
    { id: 't4', category: 'Technical', question: 'In SQL, which clause filters grouped aggregate results?', options: ['WHERE', 'ORDER BY', 'HAVING', 'GROUP BY'], correctIndex: 2, explanation: 'WHERE filters rows before grouping; HAVING filters groups after aggregation.' },
    { id: 't5', category: 'Technical', question: 'Which OOP concept hides internal implementation details and exposes only essential features?', options: ['Inheritance', 'Abstraction', 'Overloading', 'Recursion'], correctIndex: 1, explanation: 'Abstraction hides complexity and exposes only relevant interfaces.' },
    { id: 't6', category: 'Technical', question: 'Which command in Git downloads remote changes and merges them into the current branch?', options: ['git push', 'git init', 'git pull', 'git status'], correctIndex: 2, explanation: 'git pull fetches from remote and merges into your active branch.' },
    { id: 't7', category: 'Technical', question: 'In MongoDB, data is stored in:', options: ['Tables and Rows', 'JSON-like BSON Documents', 'XML Sheets', 'Flat CSV Files'], correctIndex: 1, explanation: 'MongoDB stores records as BSON (binary JSON-like) documents inside collections.' },
    { id: 't8', category: 'Technical', question: 'Which protocol encrypts web traffic between a browser and server?', options: ['HTTP', 'FTP', 'HTTPS (TLS)', 'SMTP'], correctIndex: 2, explanation: 'HTTPS wraps HTTP over TLS/SSL to encrypt data in transit.' },
];

export const APTITUDE_BY_ID = new Map(APTITUDE_QUESTIONS.map((q) => [q.id, q]));
