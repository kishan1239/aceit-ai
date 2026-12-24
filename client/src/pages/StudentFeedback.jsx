import { useEffect, useState } from 'react';
import { getMyFeedback, submitFeedback } from '../api/feedbackApi.js';
import { formatDate } from '../utils/formatDate.js';

const features = ['Website', 'Resume Analyzer', 'AI Interview', 'Premium AI', 'Placement', 'Aptitude', 'Other'];
const types = ['Suggestion', 'Problem', 'Experience'];
const initialForm = { feature: 'Website', type: 'Experience', rating: '5', message: '' };

const StudentFeedback = () => {
    const [form, setForm] = useState(initialForm);
    const [items, setItems] = useState([]);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        getMyFeedback().then((res) => setItems(res.data.feedback)).catch(() => setError('Could not load your feedback.'));
    }, []);

    const change = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        setNotice('');
        try {
            const res = await submitFeedback(form);
            setItems((previous) => [res.data.feedback, ...previous].slice(0, 50));
            setForm(initialForm);
            setNotice('Feedback submitted. You can follow its status below.');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not submit feedback.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="dashboard-wrapper"><div className="container">
            <h2 className="mb-1">Student Feedback</h2>
            <p className="text-muted mb-4">Rate a feature or share a suggestion.</p>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {notice && <div className="alert alert-success" role="status">{notice}</div>}
            <div className="row g-4">
                <div className="col-lg-6"><div className="dashboard-panel">
                    <h5 className="panel-title">Share feedback</h5>
                    <form onSubmit={submit}>
                        <label className="form-label" htmlFor="feedbackFeature">Feature</label>
                        <select className="form-select mb-3" id="feedbackFeature" name="feature" value={form.feature} onChange={change}>
                            {features.map((feature) => <option key={feature}>{feature}</option>)}
                        </select>
                        <label className="form-label" htmlFor="feedbackType">Type</label>
                        <select className="form-select mb-3" id="feedbackType" name="type" value={form.type} onChange={change}>
                            {types.map((type) => <option key={type}>{type}</option>)}
                        </select>
                        <label className="form-label" htmlFor="feedbackRating">Rating</label>
                        <select className="form-select mb-3" id="feedbackRating" name="rating" value={form.rating} onChange={change}>
                            {[1, 2, 3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating}/5</option>)}
                        </select>
                        <label className="form-label" htmlFor="feedbackMessage">Message</label>
                        <textarea className="form-control mb-3" id="feedbackMessage" name="message" value={form.message} onChange={change}
                            required minLength={10} maxLength={2000} rows={4} />
                        <button className="btn btn-gradient-primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit feedback'}</button>
                    </form>
                </div></div>
                <div className="col-lg-6"><div className="dashboard-panel">
                    <h5 className="panel-title">Your recent feedback</h5>
                    {!items.length && <p className="text-muted mb-0">No feedback submitted yet.</p>}
                    {items.map((item) => <div key={item._id} className="border-top py-3">
                        <strong>{item.feature} · {item.rating}/5</strong>
                        <p className="mb-1 text-break">{item.message}</p>
                        <span className="text-muted small">{item.type} · {item.status} · {formatDate(item.createdAt)}</span>
                    </div>)}
                </div></div>
            </div>
        </div></div>
    );
};

export default StudentFeedback;
