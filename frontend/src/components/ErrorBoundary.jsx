import React from 'react';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        console.error('Unhandled UI error:', error, info);
    }

    render() {
        if (!this.state.hasError) return this.props.children;

        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                <div className="glass-panel empty-state" role="alert">
                    <h3>Something went wrong</h3>
                    <p>The page hit an unexpected error. Reload to try again.</p>
                    <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => window.location.reload()}>
                        Reload page
                    </button>
                </div>
            </div>
        );
    }
}
