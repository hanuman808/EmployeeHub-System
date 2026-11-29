// import React from 'react';
// import {
//     LayoutDashboard,
//     Clock,
//     CalendarDays,
//     Wallet,
//     CalendarCheck,
//     Bell,
//     UserRound,
//     Settings,
//     LogOut,
//     Building2,
//     Menu,
//     X,
// } from 'lucide-react';
//
// const EmployeeSidebar = ({
//                              activePage = 'dashboard',
//                              onNavigate,
//                              user,
//                              onLogout,
//                              unreadCount = 0,
//                              mobileOpen = false,
//                              onMobileToggle,
//                          }) => {
//     const employeeName =
//         user?.name || user?.fullName || 'Employee';
//
//     const employeeRole =
//         String(user?.role || 'EMPLOYEE').replace('ROLE_', '');
//
//     const initials = employeeName
//         .split(' ')
//         .filter(Boolean)
//         .map((word) => word[0])
//         .join('')
//         .substring(0, 2)
//         .toUpperCase();
//
//     const navigationItems = [
//         {
//             label: 'Dashboard',
//             page: 'dashboard',
//             icon: LayoutDashboard,
//         },
//         {
//             label: 'Attendance',
//             page: 'attendance',
//             icon: Clock,
//         },
//         {
//             label: 'Leave Management',
//             page: 'leave',
//             icon: CalendarCheck,
//         },
//         {
//             label: 'Payslips',
//             page: 'payslips',
//             icon: Wallet,
//         },
//         {
//             label: 'Holiday Calendar',
//             page: 'holidays',
//             icon: CalendarDays,
//         },
//         {
//             label: 'Notifications',
//             page: 'notifications',
//             icon: Bell,
//             badge: unreadCount,
//         },
//         {
//             label: 'My Profile',
//             page: 'profile',
//             icon: UserRound,
//         },
//         {
//             label: 'Edit Profile',
//             page: 'edit-profile',
//             icon: Settings,
//         },
//     ];
//
//     const handleNavigate = (page) => {
//         onNavigate?.(page);
//
//         if (onMobileToggle) {
//             onMobileToggle(false);
//         }
//     };
//
//     return (
//         <>
//             <style>{`
//                 .employee-sidebar {
//                     width: 260px;
//                     min-width: 260px;
//                     height: 100vh;
//                     position: sticky;
//                     top: 0;
//                     display: flex;
//                     flex-direction: column;
//                     background: var(--bg-card, #FFFFFF);
//                     border-right: 1px solid var(--border-color, #E2E8F0);
//                     color: var(--text-primary, #0F172A);
//                     font-family: var(--font-sans, Arial, sans-serif);
//                     z-index: 100;
//                 }
//
//                 .employee-sidebar * {
//                     box-sizing: border-box;
//                 }
//
//                 .employee-sidebar-brand {
//                     display: flex;
//                     align-items: center;
//                     gap: 12px;
//                     padding: 24px 20px;
//                     border-bottom: 1px solid var(--border-color, #E2E8F0);
//                 }
//
//                 .employee-sidebar-brand-icon {
//                     width: 42px;
//                     height: 42px;
//                     display: flex;
//                     align-items: center;
//                     justify-content: center;
//                     border-radius: 12px;
//                     color: white;
//                     background: linear-gradient(135deg, #2563EB, #7C3AED);
//                     flex-shrink: 0;
//                 }
//
//                 .employee-sidebar-brand-name {
//                     font-size: 17px;
//                     font-weight: 900;
//                     margin: 0;
//                 }
//
//                 .employee-sidebar-brand-subtitle {
//                     font-size: 11px;
//                     color: var(--text-secondary, #64748B);
//                     margin: 4px 0 0;
//                 }
//
//                 .employee-sidebar-user {
//                     display: flex;
//                     align-items: center;
//                     gap: 12px;
//                     padding: 18px 16px;
//                     margin: 14px;
//                     background: var(--bg-input, #F8FAFC);
//                     border: 1px solid var(--border-color, #E2E8F0);
//                     border-radius: 13px;
//                 }
//
//                 .employee-sidebar-avatar {
//                     width: 42px;
//                     height: 42px;
//                     display: flex;
//                     align-items: center;
//                     justify-content: center;
//                     border-radius: 12px;
//                     background: linear-gradient(135deg, #DBEAFE, #C7D2FE);
//                     color: #3730A3;
//                     font-size: 14px;
//                     font-weight: 900;
//                     flex-shrink: 0;
//                 }
//
//                 .employee-sidebar-user-info {
//                     min-width: 0;
//                     flex: 1;
//                 }
//
//                 .employee-sidebar-user-name {
//                     font-size: 13px;
//                     font-weight: 800;
//                     margin: 0;
//                     overflow: hidden;
//                     text-overflow: ellipsis;
//                     white-space: nowrap;
//                 }
//
//                 .employee-sidebar-user-role {
//                     font-size: 11px;
//                     color: var(--text-secondary, #64748B);
//                     margin: 5px 0 0;
//                 }
//
//                 .employee-sidebar-nav {
//                     flex: 1;
//                     overflow-y: auto;
//                     padding: 8px 12px;
//                 }
//
//                 .employee-sidebar-section-label {
//                     padding: 12px 10px;
//                     font-size: 10px;
//                     font-weight: 800;
//                     letter-spacing: 1px;
//                     text-transform: uppercase;
//                     color: var(--text-secondary, #94A3B8);
//                 }
//
//                 .employee-sidebar-nav-item {
//                     display: flex;
//                     align-items: center;
//                     gap: 12px;
//                     width: 100%;
//                     padding: 12px;
//                     border: none;
//                     border-radius: 10px;
//                     margin-bottom: 4px;
//                     background: transparent;
//                     color: var(--text-secondary, #64748B);
//                     font-size: 13px;
//                     font-weight: 600;
//                     text-align: left;
//                     cursor: pointer;
//                     transition: 0.18s;
//                 }
//
//                 .employee-sidebar-nav-item:hover {
//                     background: rgba(79,70,229,0.06);
//                     color: #4F46E5;
//                 }
//
//                 .employee-sidebar-nav-item.active {
//                     background: rgba(79,70,229,0.10);
//                     color: #4F46E5;
//                     font-weight: 800;
//                 }
//
//                 .employee-sidebar-nav-icon {
//                     flex-shrink: 0;
//                 }
//
//                 .employee-sidebar-nav-label {
//                     flex: 1;
//                 }
//
//                 .employee-sidebar-badge {
//                     min-width: 20px;
//                     height: 20px;
//                     display: flex;
//                     align-items: center;
//                     justify-content: center;
//                     padding: 0 6px;
//                     border-radius: 999px;
//                     background: #DC2626;
//                     color: white;
//                     font-size: 10px;
//                     font-weight: 800;
//                 }
//
//                 .employee-sidebar-footer {
//                     padding: 14px;
//                     border-top: 1px solid var(--border-color, #E2E8F0);
//                 }
//
//                 .employee-sidebar-logout {
//                     display: flex;
//                     align-items: center;
//                     gap: 12px;
//                     width: 100%;
//                     padding: 12px;
//                     border: 1px solid rgba(220,38,38,0.15);
//                     border-radius: 10px;
//                     background: rgba(220,38,38,0.05);
//                     color: #DC2626;
//                     font-size: 13px;
//                     font-weight: 700;
//                     cursor: pointer;
//                     transition: 0.2s;
//                 }
//
//                 .employee-sidebar-logout:hover {
//                     background: rgba(220,38,38,0.12);
//                 }
//
//                 .employee-sidebar-mobile-button {
//                     display: none;
//                 }
//
//                 .employee-sidebar-overlay {
//                     display: none;
//                 }
//
//                 @media (max-width: 900px) {
//                     .employee-sidebar {
//                         position: fixed;
//                         left: 0;
//                         top: 0;
//                         transform: translateX(-100%);
//                         transition: transform 0.25s ease;
//                         box-shadow: 8px 0 25px rgba(0,0,0,0.08);
//                     }
//
//                     .employee-sidebar.mobile-open {
//                         transform: translateX(0);
//                     }
//
//                     .employee-sidebar-overlay.visible {
//                         display: block;
//                         position: fixed;
//                         inset: 0;
//                         background: rgba(15,23,42,0.45);
//                         z-index: 99;
//                     }
//
//                     .employee-sidebar-mobile-button {
//                         display: flex;
//                         align-items: center;
//                         justify-content: center;
//                         position: fixed;
//                         top: 14px;
//                         left: 14px;
//                         width: 42px;
//                         height: 42px;
//                         border: 1px solid var(--border-color, #E2E8F0);
//                         border-radius: 11px;
//                         background: var(--bg-card, white);
//                         color: var(--text-primary, #0F172A);
//                         cursor: pointer;
//                         z-index: 101;
//                     }
//                 }
//             `}</style>
//
//             {/* Mobile overlay */}
//             <div
//                 className={`employee-sidebar-overlay ${
//                     mobileOpen ? 'visible' : ''
//                 }`}
//                 onClick={() => onMobileToggle?.(false)}
//             />
//
//             {/* Mobile toggle */}
//             <button
//                 type="button"
//                 className="employee-sidebar-mobile-button"
//                 onClick={() => onMobileToggle?.(!mobileOpen)}
//                 aria-label="Toggle navigation"
//             >
//                 {mobileOpen ? <X size={20} /> : <Menu size={20} />}
//             </button>
//
//             {/* Sidebar */}
//             <aside
//                 className={`employee-sidebar ${
//                     mobileOpen ? 'mobile-open' : ''
//                 }`}
//             >
//
//                 {/* Brand */}
//                 <div className="employee-sidebar-brand">
//                     <div className="employee-sidebar-brand-icon">
//                         <Building2 size={22} />
//                     </div>
//
//                     <div>
//                         <h2 className="employee-sidebar-brand-name">
//                             EmployeeHub
//                         </h2>
//
//                         <p className="employee-sidebar-brand-subtitle">
//                             Employee Portal
//                         </p>
//                     </div>
//                 </div>
//
//                 {/* User */}
//                 <div className="employee-sidebar-user">
//                     <div className="employee-sidebar-avatar">
//                         {initials}
//                     </div>
//
//                     <div className="employee-sidebar-user-info">
//                         <p className="employee-sidebar-user-name">
//                             {employeeName}
//                         </p>
//
//                         <p className="employee-sidebar-user-role">
//                             {employeeRole}
//                         </p>
//                     </div>
//                 </div>
//
//                 {/* Navigation */}
//                 <nav className="employee-sidebar-nav">
//
//                     <div className="employee-sidebar-section-label">
//                         Main Menu
//                     </div>
//
//                     {navigationItems.map((item) => {
//                         const Icon = item.icon;
//
//                         return (
//                             <button
//                                 type="button"
//                                 key={item.page}
//                                 className={`employee-sidebar-nav-item ${
//                                     activePage === item.page ? 'active' : ''
//                                 }`}
//                                 onClick={() => handleNavigate(item.page)}
//                             >
//                                 <Icon
//                                     size={19}
//                                     className="employee-sidebar-nav-icon"
//                                 />
//
//                                 <span className="employee-sidebar-nav-label">
//                                     {item.label}
//                                 </span>
//
//                                 {item.badge > 0 && (
//                                     <span className="employee-sidebar-badge">
//                                         {item.badge > 99
//                                             ? '99+'
//                                             : item.badge}
//                                     </span>
//                                 )}
//                             </button>
//                         );
//                     })}
//                 </nav>
//
//                 {/* Footer */}
//                 <div className="employee-sidebar-footer">
//                     <button
//                         type="button"
//                         className="employee-sidebar-logout"
//                         onClick={onLogout}
//                     >
//                         <LogOut size={19} />
//                         Logout
//                     </button>
//                 </div>
//
//             </aside>
//         </>
//     );
// };
//
// export default EmployeeSidebar;