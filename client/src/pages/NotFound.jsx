import { useAuth } from '../context/AuthContext.jsx';
import { PaperSheet, PaperButton, StampBadge } from '../components/ui/index.js';

/**
 * 404 Error Page — "Misfiled Sheet" on the deep cobalt desk.
 */
const NotFound = () => {
    const { isLoggedIn } = useAuth();

    return (
        <main
            style={{
                position: 'relative',
                minHeight: 'calc(100vh - 140px)',
                background: 'var(--lr-cobalt)',
                display: 'grid',
                placeItems: 'center',
                padding: '56px 20px',
                overflow: 'hidden',
            }}
        >
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    backgroundImage:
                        'linear-gradient(to right, rgba(252,250,244,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(252,250,244,0.055) 1px, transparent 1px)',
                    backgroundSize: '44px 44px',
                }}
            ></div>

            <div style={{ position: 'relative', zIndex: 2, width: 'min(580px, 100%)' }}>
                <PaperSheet padding="lg" stacked elevated clip>
                    <div className="text-center py-3">
                        <div className="mb-3">
                            <StampBadge tone="coral" animated icon="fa-folder-open">
                                Error 404 · Misfiled sheet
                            </StampBadge>
                        </div>

                        <div
                            style={{
                                fontFamily: 'var(--lr-font-mono)',
                                fontSize: 'clamp(3.6rem, 11vw, 5.6rem)',
                                fontWeight: 700,
                                lineHeight: 1,
                                color: 'var(--lr-cobalt)',
                                marginBottom: '12px',
                            }}
                        >
                            404
                        </div>

                        <h1
                            style={{
                                fontFamily: 'var(--lr-font-serif)',
                                fontSize: 'clamp(1.75rem, 3.5vw, 2.3rem)',
                                fontWeight: 700,
                                color: 'var(--lr-ink)',
                                marginBottom: '10px',
                            }}
                        >
                            This page isn&apos;t in the folder.
                        </h1>

                        <p
                            style={{
                                fontSize: '1rem',
                                lineHeight: 1.6,
                                color: 'var(--lr-ink-muted)',
                                maxWidth: '420px',
                                margin: '0 auto 26px',
                            }}
                        >
                            The link may have moved or been mistyped. Head back to the front sheet or return to your workspace.
                        </p>

                        <div className="d-flex justify-content-center flex-wrap gap-2">
                            <PaperButton to="/" variant="coral" icon="fa-house">
                                Back to home
                            </PaperButton>
                            <PaperButton to={isLoggedIn ? '/dashboard' : '/login'} variant="outline" iconRight="fa-arrow-right">
                                {isLoggedIn ? 'Open dashboard' : 'Sign in'}
                            </PaperButton>
                        </div>
                    </div>
                </PaperSheet>
            </div>
        </main>
    );
};

export default NotFound;
