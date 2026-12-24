const hasContent = (item) => Object.values(item).some(Boolean);

const ResumePreview = ({ draft }) => {
    const { personal, summary, skills, education, experience, projects, certifications, template } = draft;
    const sections = [
        { title: 'Experience', items: experience.filter(hasContent).map((item) => ({
            heading: [item.role, item.company].filter(Boolean).join(' · '), meta: item.period, body: item.description,
        })) },
        { title: 'Projects', items: projects.filter(hasContent).map((item) => ({
            heading: item.name, meta: item.technologies, body: item.description,
        })) },
        { title: 'Education', items: education.filter(hasContent).map((item) => ({
            heading: [item.degree, item.institution].filter(Boolean).join(' · '), meta: item.year, body: item.details,
        })) },
        { title: 'Certifications', items: certifications.filter(hasContent).map((item) => ({
            heading: [item.name, item.issuer].filter(Boolean).join(' · '), meta: item.year,
        })) },
    ];
    if (template === 'fresher') {
        sections.unshift(sections.splice(2, 1)[0]);
    }
    return <article id="resume-print-area" className={`resume-paper resume-template-${template}`}>
        <header className="resume-paper-header">
            <h1>{personal.name || 'Your Name'}</h1>
            {personal.headline && <p className="resume-headline">{personal.headline}</p>}
            <p className="resume-contact">{[personal.email, personal.phone, personal.location, personal.links].filter(Boolean).join(' · ')}</p>
        </header>
        {summary && <section><h2>Professional Summary</h2><p>{summary}</p></section>}
        {skills.length > 0 && <section><h2>Skills</h2><p>{skills.join(' · ')}</p></section>}
        {sections.filter((section) => section.items.length).map((section) => <section key={section.title}>
            <h2>{section.title}</h2>
            {section.items.map((item, index) => <div key={index} className="resume-entry">
                {item.heading && <h3>{item.heading}</h3>}
                {item.meta && <p className="resume-meta">{item.meta}</p>}
                {item.body && <p>{item.body}</p>}
            </div>)}
        </section>)}
    </article>;
};

export default ResumePreview;
