import React from 'react';
import EmployeeSidebar from './EmployeeSidebar';

const EmployeeLayout = ({
                            user,
                            activePage,
                            onNavigate,
                            onLogout,
                            unreadCount = 0,
                            children,
                        }) => {
    const [mobileOpen, setMobileOpen] = React.useState(false);

    return (
        <>
            <style>{`
                .employee-layout {
                    display: flex;
                    width: 100%;
                    min-height: 100vh;
                    background: var(--bg-main, #F1F5F9);
                }

                .employee-layout-content {
                    flex: 1;
                    min-width: 0;
                    min-height: 100vh;
                    overflow-x: hidden;
                }

                .employee-layout-inner {
                    width: 100%;
                    min-height: 100vh;
                }

                @media (max-width: 900px) {
                    .employee-layout-content {
                        width: 100%;
                    }
                }
            `}</style>

            <div className="employee-layout">

                <EmployeeSidebar
                    user={user}
                    activePage={activePage}
                    onNavigate={onNavigate}
                    onLogout={onLogout}
                    unreadCount={unreadCount}
                    mobileOpen={mobileOpen}
                    onMobileToggle={setMobileOpen}
                />

                <main className="employee-layout-content">
                    <div className="employee-layout-inner">
                        {children}
                    </div>
                </main>

            </div>
        </>
    );
};

export default EmployeeLayout;