import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getPremiumOverview } from '../api/premiumApi.js';
import { listDrafts, getDraft, saveDraft, deleteDraft, suggestContent } from '../api/resumeBuilderApi.js';
import ResumePreview from '../components/ResumePreview.jsx';
import '../styles/resume-builder.css';

const sections = [
    { key: 'education', label: 'Education', fields: [['institution', 'Institution'], ['degree', 'Degree'], ['year', 'Year'], ['details', 'Details', true]] },
    { key: 'experience', label: 'Experience', fields: [['company', 'Company'], ['role', 'Role'], ['period', 'Period'], ['description', 'Description', true]] },
    { key: 'projects', label: 'Projects', fields: [['name', 'Project name'], ['technologies', 'Technologies'], ['description', 'Description', true]] },
    { key: 'certifications', label: 'Certifications', fields: [['name', 'Certificate'], ['issuer', 'Issuer'], ['year', 'Year']] },
];
const personalFields = [['name', 'Full name'], ['headline', 'Headline'], ['email', 'Email'], ['phone', 'Phone'], ['location', 'Location'], ['links', 'Portfolio or profile links']];
const templates = ['professional', 'modern', 'fresher', 'minimal'];
const emptyDraft = (name = '') => ({
    title: '', template: 'professional', personal: { name, headline: '', email: '', phone: '', location: '', links: '' },
    summary: '', skills: [], education: [], experience: [], projects: [], certifications: [],
});
const blankEntry = (fields) => Object.fromEntries(fields.map(([key]) => [key, '']));
const capitalized = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const Field = ({ label, value, onChange, multiline = false, maxLength = 300 }) => <label className="form-label d-block mb-3">
    {label}
    {multiline
        ? <textarea className="form-control mt-1" rows={3} value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} />
        : <input className="form-control mt-1" value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} />}
</label>;

const ResumeBuilder = () => {
    const { user } = useAuth();
    const [draft, setDraft] = useState(() => emptyDraft(user?.name));
    const [skillsText, setSkillsText] = useState('');
    const [activeId, setActiveId] = useState('');
    const [drafts, setDrafts] = useState([]);
    const [dirty, setDirty] = useState(false);
    const [busy, setBusy] = useState('');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [premium, setPremium] = useState(null);
    const [provider, setProvider] = useState('groq');
    const [consent, setConsent] = useState(false);
    const [suggestions, setSuggestions] = useState(null);

    useEffect(() => {
        listDrafts().then((res) => setDrafts(res.data.drafts)).catch(() => setError('Could not load saved drafts.'));
        getPremiumOverview().then((res) => setPremium(res.data)).catch(() => {});
    }, []);

    useEffect(() => {
        if (!dirty) return undefined;
        const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty]);

    const markChanged = () => { setDirty(true); setSuggestions(null); setNotice(''); };
    const change = (key, value) => { setDraft((previous) => ({ ...previous, [key]: value })); markChanged(); };
    const changePersonal = (key, value) => {
        setDraft((previous) => ({ ...previous, personal: { ...previous.personal, [key]: value } }));
        markChanged();
    };
    const changeEntry = (section, index, key, value) => {
        setDraft((previous) => ({ ...previous, [section]: previous[section].map((item, i) => i === index ? { ...item, [key]: value } : item) }));
        markChanged();
    };
    const addEntry = (section) => {
        setDraft((previous) => ({ ...previous, [section.key]: [...previous[section.key], blankEntry(section.fields)] }));
        markChanged();
    };
    const removeEntry = (section, index) => {
        setDraft((previous) => ({ ...previous, [section]: previous[section].filter((_, i) => i !== index) }));
        markChanged();
    };
    const loadForm = (value, id = '') => {
        const base = emptyDraft();
        const next = { ...base, ...Object.fromEntries(Object.keys(base).map((key) => [key, value[key] ?? base[key]])) };
        next.personal = { ...base.personal, ...next.personal };
        setDraft(next);
        setSkillsText(next.skills.join(', '));
        setActiveId(id);
        setDirty(false);
        setSuggestions(null);
        setConsent(false);
        setError('');
        setNotice('');
    };
    const switchDraft = async (id) => {
        if (dirty && !window.confirm('Discard unsaved changes?')) return;
        if (!id) { loadForm(emptyDraft(user?.name)); return; }
        setBusy('load');
        setError('');
        try {
            const res = await getDraft(id);
            loadForm(res.data.draft, id);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not load the draft.');
        } finally { setBusy(''); }
    };
    const save = async () => {
        setBusy('save'); setError(''); setNotice('');
        try {
            const payload = { ...draft, title: draft.title.trim() || `${draft.personal.name || 'Untitled'} resume` };
            const res = await saveDraft(payload, activeId);
            const saved = res.data.draft;
            loadForm(saved, saved._id);
            setDrafts((previous) => [saved, ...previous.filter((item) => item._id !== saved._id)]);
            setNotice('Resume draft saved.');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not save the draft.');
        } finally { setBusy(''); }
    };
    const remove = async () => {
        if (!window.confirm('Delete this saved resume draft?')) return;
        setBusy('delete'); setError(''); setNotice('');
        try {
            await deleteDraft(activeId);
            setDrafts((previous) => previous.filter((item) => item._id !== activeId));
            loadForm(emptyDraft(user?.name));
            setNotice('Resume draft deleted.');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete the draft.');
        } finally { setBusy(''); }
    };
    const generate = async () => {
        setBusy('ai'); setError(''); setNotice(''); setSuggestions(null);
        try {
            const res = await suggestContent(draft, provider, consent);
            setSuggestions(res.data);
            setConsent(false);
            setPremium((previous) => previous ? { ...previous, premiumCredits: Math.max(0, previous.premiumCredits - 1) } : previous);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not generate suggestions.');
        } finally { setBusy(''); }
    };
    const applySummary = () => {
        setDraft((previous) => ({ ...previous, summary: suggestions.summary }));
        setDirty(true);
        setSuggestions((previous) => ({ ...previous, summary: '' }));
    };
    const applyProject = (index) => {
        setDraft((previous) => ({ ...previous, projects: previous.projects.map((item, i) => i === index ? { ...item, description: suggestions.projectDescriptions[index] } : item) }));
        setDirty(true);
        setSuggestions((previous) => ({ ...previous, projectDescriptions: previous.projectDescriptions.map((item, i) => i === index ? '' : item) }));
    };
    const print = () => {
        if (!draft.personal.name.trim()) { setError('Enter your name before printing.'); return; }
        setError('');
        window.print();
    };

    return <div className="dashboard-wrapper"><div className="container">
        <h2 className="mb-1">AI Resume Builder</h2>
        <p className="text-muted mb-4">Create a resume, preview a template and save drafts.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {notice && <div className="alert alert-success" role="status">{notice}</div>}
        <div className="row g-4 resume-builder-layout">
            <div className="col-lg-6"><div className="dashboard-panel">
                <fieldset disabled={Boolean(busy)}>
                    <label className="form-label" htmlFor="draftSelect">Saved drafts</label>
                    <select className="form-select mb-3" id="draftSelect" value={activeId} onChange={(event) => switchDraft(event.target.value)}>
                        <option value="">New resume</option>
                        {drafts.map((item) => <option key={item._id} value={item._id}>{item.title}</option>)}
                    </select>
                    <Field label="Draft name" value={draft.title} onChange={(value) => change('title', value)} maxLength={120} />
                    <label className="form-label" htmlFor="templateSelect">Template</label>
                    <select className="form-select mb-3" id="templateSelect" value={draft.template} onChange={(event) => change('template', event.target.value)}>
                        {templates.map((name) => <option key={name} value={name}>{capitalized(name)}</option>)}
                    </select>
                    <details className="builder-section" open><summary>Personal details</summary>
                        {personalFields.map(([key, label]) => <Field key={key} label={label} value={draft.personal[key]} maxLength={500} onChange={(value) => changePersonal(key, value)} />)}
                    </details>
                    <details className="builder-section" open><summary>Summary and skills</summary>
                        <Field label="Professional summary" value={draft.summary} onChange={(value) => change('summary', value)} multiline maxLength={2000} />
                        <Field label="Skills, separated by commas" value={skillsText} maxLength={4000} onChange={(value) => {
                            setSkillsText(value); change('skills', value.split(',').map((skill) => skill.trim().slice(0, 100)).filter(Boolean).slice(0, 40));
                        }} />
                    </details>
                    {sections.map((section) => <details className="builder-section" key={section.key}>
                        <summary>{section.label} ({draft[section.key].length})</summary>
                        {draft[section.key].map((item, index) => <div className="builder-entry" key={index}>
                            {section.fields.map(([key, label, multiline]) => <Field key={key} label={label} value={item[key] || ''} multiline={multiline}
                                maxLength={multiline ? 2500 : 300} onChange={(value) => changeEntry(section.key, index, key, value)} />)}
                            <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => removeEntry(section.key, index)}>Remove</button>
                        </div>)}
                        <button className="btn btn-sm btn-outline-primary" type="button" disabled={draft[section.key].length >= 12} onClick={() => addEntry(section)}>Add {section.label}</button>
                    </details>)}
                    <div className="d-flex flex-wrap gap-2 pt-3">
                        <button className="btn btn-gradient-primary" type="button" onClick={save}>{busy === 'save' ? 'Saving…' : 'Save draft'}</button>
                        {activeId && <button className="btn btn-outline-danger" type="button" onClick={remove}>Delete draft</button>}
                    </div>
                </fieldset>
            </div>
            <div className="dashboard-panel mt-4"><h5 className="panel-title">AI suggestions</h5>
                <p className="text-muted small">Generate a summary and project descriptions using your details. Each generation uses one premium credit.</p>
                <fieldset disabled={Boolean(busy)}>
                    <label className="form-label" htmlFor="builderProvider">Provider</label>
                    <select id="builderProvider" className="form-select mb-3" value={provider} onChange={(event) => { setProvider(event.target.value); setConsent(false); setSuggestions(null); }}>
                        <option value="groq" disabled={!premium?.providers.groq}>Groq</option>
                        <option value="gemini" disabled={!premium?.providers.gemini}>Google Gemini</option>
                    </select>
                    <div className="form-check mb-3"><input id="builderConsent" className="form-check-input" type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                        <label className="form-check-label" htmlFor="builderConsent">Send my resume content to {provider === 'groq' ? 'Groq' : 'Google Gemini'} for suggestions.</label>
                        {provider === 'gemini' && premium?.providerModes?.gemini === 'free' && (
                            <div className="form-text text-warning-emphasis mt-1">
                                Using Gemini free tier: Google may use submitted text to improve its products. Avoid including sensitive personal details.
                            </div>
                        )}
                    </div>
                    <button className="btn btn-outline-primary" type="button" onClick={generate}
                        disabled={!consent || !premium?.providers[provider] || !premium?.premiumCredits}>{busy === 'ai' ? 'Generating…' : 'Generate suggestions'}</button>
                    <p className="form-text mb-0">{premium ? `${premium.premiumCredits} premium credits remaining.` : 'AI options unavailable.'} <Link to="/premium">View premium</Link></p>
                </fieldset>
                {suggestions?.summary && <div className="border-top mt-3 pt-3"><strong>Suggested summary</strong><p>{suggestions.summary}</p>
                    <button className="btn btn-sm btn-outline-primary" onClick={applySummary}>Use summary</button></div>}
                {suggestions?.projectDescriptions.map((description, index) => description && <div key={index} className="border-top mt-3 pt-3">
                    <strong>{draft.projects[index]?.name || `Project ${index + 1}`}</strong><p>{description}</p>
                    <button className="btn btn-sm btn-outline-primary" onClick={() => applyProject(index)}>Use description</button></div>)}
            </div></div>
            <div className="col-lg-6"><div className="dashboard-panel">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"><h5 className="panel-title mb-0">Live preview</h5>
                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={print}>Print / Save PDF</button></div>
                <div className="resume-preview-wrap"><ResumePreview draft={draft} /></div>
            </div></div>
        </div>
    </div></div>;
};

export default ResumeBuilder;
