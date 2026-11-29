// import React, { useState, useMemo } from 'react';
// import {
//     CalendarDays,
//     ChevronLeft,
//     ChevronRight,
//     CalendarCheck,
//     PartyPopper,
//     Clock,
// } from 'lucide-react';
//
// const HolidayCalendar = ({
//                              holidays = [],
//                              loading = false,
//                          }) => {
//     const [currentMonth, setCurrentMonth] = useState(new Date());
//     const [selectedDate, setSelectedDate] = useState(null);
//
//     const today = new Date();
//
//     const dateKey = (date) => {
//         const year = date.getFullYear();
//         const month = String(date.getMonth() + 1).padStart(2, '0');
//         const day = String(date.getDate()).padStart(2, '0');
//
//         return `${year}-${month}-${day}`;
//     };
//
//     const monthName = currentMonth.toLocaleDateString('en-IN', {
//         month: 'long',
//         year: 'numeric',
//     });
//
//     const firstDayOfMonth = new Date(
//         currentMonth.getFullYear(),
//         currentMonth.getMonth(),
//         1
//     );
//
//     const lastDayOfMonth = new Date(
//         currentMonth.getFullYear(),
//         currentMonth.getMonth() + 1,
//         0
//     );
//
//     const startDay = firstDayOfMonth.getDay();
//     const daysInMonth = lastDayOfMonth.getDate();
//
//     const calendarDays = useMemo(() => {
//         const days = [];
//
//         // Previous month's trailing days
//         for (let i = 0; i < startDay; i++) {
//             days.push(null);
//         }
//
//         // Current month's days
//         for (let day = 1; day <= daysInMonth; day++) {
//             days.push(
//                 new Date(
//                     currentMonth.getFullYear(),
//                     currentMonth.getMonth(),
//                     day
//                 )
//             );
//         }
//
//         // Fill calendar grid
//         while (days.length % 7 !== 0) {
//             days.push(null);
//         }
//
//         return days;
//     }, [currentMonth, startDay, daysInMonth]);
//
//     const getHolidayForDate = (date) => {
//         if (!date) return null;
//
//         const key = dateKey(date);
//
//         return holidays.find((holiday) => {
//             const holidayDate = holiday.date
//                 ? String(holiday.date).substring(0, 10)
//                 : '';
//
//             return holidayDate === key;
//         });
//     };
//
//     const upcomingHolidays = useMemo(() => {
//         const todayKey = dateKey(today);
//
//         return holidays
//             .filter((holiday) => {
//                 const holidayDate = String(holiday.date || '').substring(
//                     0,
//                     10
//                 );
//
//                 return holidayDate >= todayKey;
//             })
//             .sort((a, b) =>
//                 String(a.date).localeCompare(String(b.date))
//             )
//             .slice(0, 10);
//     }, [holidays]);
//
//     const selectedHoliday = selectedDate
//         ? getHolidayForDate(selectedDate)
//         : null;
//
//     const previousMonth = () => {
//         setCurrentMonth(
//             new Date(
//                 currentMonth.getFullYear(),
//                 currentMonth.getMonth() - 1,
//                 1
//             )
//         );
//         setSelectedDate(null);
//     };
//
//     const nextMonth = () => {
//         setCurrentMonth(
//             new Date(
//                 currentMonth.getFullYear(),
//                 currentMonth.getMonth() + 1,
//                 1
//             )
//         );
//         setSelectedDate(null);
//     };
//
//     const goToToday = () => {
//         setCurrentMonth(new Date());
//         setSelectedDate(new Date());
//     };
//
//     const formatHolidayDate = (dateString) => {
//         if (!dateString) return '--';
//
//         return new Date(`${String(dateString).substring(0, 10)}T00:00:00`)
//             .toLocaleDateString('en-IN', {
//                 day: 'numeric',
//                 month: 'short',
//                 year: 'numeric',
//             });
//     };
//
//     const isToday = (date) => {
//         if (!date) return false;
//
//         return dateKey(date) === dateKey(today);
//     };
//
//     const isSelected = (date) => {
//         if (!date || !selectedDate) return false;
//
//         return dateKey(date) === dateKey(selectedDate);
//     };
//
//     return (
//         <>
//             <style>{`
//                 .holiday-page {
//                     width: 100%;
//                     min-height: 100%;
//                     padding: 28px;
//                     background: var(--bg-main, #F1F5F9);
//                     color: var(--text-primary, #0F172A);
//                     font-family: var(--font-sans, Arial, sans-serif);
//                 }
//
//                 .holiday-page * {
//                     box-sizing: border-box;
//                 }
//
//                 .holiday-header {
//                     display: flex;
//                     align-items: center;
//                     justify-content: space-between;
//                     flex-wrap: wrap;
//                     gap: 18px;
//                     margin-bottom: 28px;
//                 }
//
//                 .holiday-title {
//                     font-size: 28px;
//                     font-weight: 800;
//                     margin: 0;
//                 }
//
//                 .holiday-subtitle {
//                     font-size: 14px;
//                     color: var(--text-secondary, #64748B);
//                     margin: 8px 0 0;
//                 }
//
//                 .holiday-main-grid {
//                     display: grid;
//                     grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr);
//                     gap: 22px;
//                     align-items: start;
//                 }
//
//                 .holiday-calendar-card,
//                 .holiday-list-card {
//                     padding: 24px;
//                     border: 1px solid var(--border-color, #E2E8F0);
//                     background: var(--bg-card, white);
//                     border-radius: 18px;
//                 }
//
//                 .holiday-calendar-header {
//                     display: flex;
//                     align-items: center;
//                     justify-content: space-between;
//                     gap: 12px;
//                     margin-bottom: 24px;
//                 }
//
//                 .holiday-month-title {
//                     font-size: 20px;
//                     font-weight: 800;
//                     margin: 0;
//                 }
//
//                 .holiday-calendar-actions {
//                     display: flex;
//                     align-items: center;
//                     gap: 8px;
//                 }
//
//                 .holiday-nav-button {
//                     width: 38px;
//                     height: 38px;
//                     display: flex;
//                     align-items: center;
//                     justify-content: center;
//                     border: 1px solid var(--border-color, #E2E8F0);
//                     background: var(--bg-card, white);
//                     color: var(--text-primary, #334155);
//                     border-radius: 10px;
//                     cursor: pointer;
//                 }
//
//                 .holiday-nav-button:hover {
//                     background: rgba(79,70,229,0.08);
//                     color: #4F46E5;
//                 }
//
//                 .holiday-today-button {
//                     padding: 9px 12px;
//                     border: 1px solid rgba(79,70,229,0.25);
//                     background: rgba(79,70,229,0.06);
//                     color: #4F46E5;
//                     border-radius: 10px;
//                     font-size: 12px;
//                     font-weight: 700;
//                     cursor: pointer;
//                 }
//
//                 .holiday-weekdays {
//                     display: grid;
//                     grid-template-columns: repeat(7, minmax(0, 1fr));
//                     margin-bottom: 10px;
//                 }
//
//                 .holiday-weekday {
//                     text-align: center;
//                     padding: 10px 2px;
//                     font-size: 12px;
//                     font-weight: 800;
//                     color: var(--text-secondary, #64748B);
//                 }
//
//                 .holiday-calendar-grid {
//                     display: grid;
//                     grid-template-columns: repeat(7, minmax(0, 1fr));
//                     gap: 7px;
//                 }
//
//                 .holiday-calendar-day {
//                     min-height: 76px;
//                     padding: 8px;
//                     border: 1px solid var(--border-color, #E2E8F0);
//                     background: var(--bg-card, white);
//                     border-radius: 11px;
//                     cursor: pointer;
//                     text-align: left;
//                     transition: 0.15s;
//                     color: var(--text-primary, #0F172A);
//                 }
//
//                 .holiday-calendar-day:hover {
//                     border-color: #A5B4FC;
//                     background: rgba(79,70,229,0.04);
//                 }
//
//                 .holiday-calendar-day.empty {
//                     border: none;
//                     background: transparent;
//                     cursor: default;
//                 }
//
//                 .holiday-calendar-day.today {
//                     border: 2px solid #4F46E5;
//                 }
//
//                 .holiday-calendar-day.selected {
//                     background: rgba(79,70,229,0.09);
//                     border-color: #6366F1;
//                 }
//
//                 .holiday-calendar-day.has-holiday {
//                     background: rgba(5,150,105,0.06);
//                     border-color: rgba(5,150,105,0.25);
//                 }
//
//                 .holiday-calendar-day.has-holiday.selected {
//                     background: rgba(5,150,105,0.12);
//                     border-color: #059669;
//                 }
//
//                 .holiday-day-number {
//                     font-size: 13px;
//                     font-weight: 800;
//                 }
//
//                 .holiday-day-name {
//                     display: block;
//                     margin-top: 7px;
//                     font-size: 10px;
//                     font-weight: 700;
//                     color: #059669;
//                     overflow: hidden;
//                     text-overflow: ellipsis;
//                     white-space: nowrap;
//                 }
//
//                 .holiday-calendar-legend {
//                     display: flex;
//                     align-items: center;
//                     gap: 18px;
//                     flex-wrap: wrap;
//                     margin-top: 20px;
//                 }
//
//                 .holiday-legend-item {
//                     display: flex;
//                     align-items: center;
//                     gap: 7px;
//                     font-size: 12px;
//                     color: var(--text-secondary, #64748B);
//                 }
//
//                 .holiday-legend-dot {
//                     width: 10px;
//                     height: 10px;
//                     border-radius: 50%;
//                 }
//
//                 .holiday-list-title {
//                     font-size: 19px;
//                     font-weight: 800;
//                     margin: 0;
//                 }
//
//                 .holiday-list-subtitle {
//                     font-size: 13px;
//                     color: var(--text-secondary, #64748B);
//                     margin: 7px 0 20px;
//                 }
//
//                 .holiday-list-item {
//                     display: flex;
//                     gap: 13px;
//                     padding: 15px 0;
//                     border-bottom: 1px solid var(--border-color, #E2E8F0);
//                 }
//
//                 .holiday-list-item:last-child {
//                     border-bottom: none;
//                 }
//
//                 .holiday-list-icon {
//                     width: 42px;
//                     height: 42px;
//                     display: flex;
//                     align-items: center;
//                     justify-content: center;
//                     border-radius: 12px;
//                     background: rgba(5,150,105,0.10);
//                     color: #059669;
//                     flex-shrink: 0;
//                 }
//
//                 .holiday-list-name {
//                     font-size: 13px;
//                     font-weight: 800;
//                     margin: 0;
//                 }
//
//                 .holiday-list-date {
//                     font-size: 12px;
//                     color: var(--text-secondary, #64748B);
//                     margin: 6px 0 0;
//                 }
//
//                 .holiday-list-type {
//                     display: inline-block;
//                     margin-top: 7px;
//                     padding: 5px 8px;
//                     border-radius: 7px;
//                     font-size: 10px;
//                     font-weight: 700;
//                     color: #059669;
//                     background: rgba(5,150,105,0.10);
//                 }
//
//                 .holiday-empty {
//                     padding: 35px 15px;
//                     text-align: center;
//                     color: var(--text-secondary, #64748B);
//                 }
//
//                 .holiday-empty svg {
//                     opacity: 0.45;
//                     margin-bottom: 12px;
//                 }
//
//                 .holiday-selected-card {
//                     padding: 18px;
//                     margin-top: 22px;
//                     border: 1px solid var(--border-color, #E2E8F0);
//                     border-radius: 13px;
//                     background: var(--bg-input, #F8FAFC);
//                 }
//
//                 .holiday-selected-title {
//                     font-size: 14px;
//                     font-weight: 800;
//                     margin: 0;
//                 }
//
//                 .holiday-selected-description {
//                     font-size: 12px;
//                     line-height: 1.6;
//                     color: var(--text-secondary, #64748B);
//                     margin: 9px 0 0;
//                 }
//
//                 @media (max-width: 1050px) {
//                     .holiday-main-grid {
//                         grid-template-columns: 1fr;
//                     }
//                 }
//
//                 @media (max-width: 600px) {
//                     .holiday-page {
//                         padding: 18px;
//                     }
//
//                     .holiday-title {
//                         font-size: 23px;
//                     }
//
//                     .holiday-calendar-card,
//                     .holiday-list-card {
//                         padding: 15px;
//                     }
//
//                     .holiday-calendar-day {
//                         min-height: 52px;
//                         padding: 5px;
//                     }
//
//                     .holiday-day-name {
//                         font-size: 8px;
//                     }
//
//                     .holiday-weekday {
//                         font-size: 10px;
//                     }
//
//                     .holiday-calendar-grid {
//                         gap: 4px;
//                     }
//
//                     .holiday-month-title {
//                         font-size: 17px;
//                     }
//                 }
//             `}</style>
//
//             <div className="holiday-page">
//
//                 {/* Header */}
//                 <div className="holiday-header">
//                     <div>
//                         <h1 className="holiday-title">
//                             Holiday Calendar
//                         </h1>
//
//                         <p className="holiday-subtitle">
//                             View company holidays and upcoming days off.
//                         </p>
//                     </div>
//                 </div>
//
//                 <div className="holiday-main-grid">
//
//                     {/* Calendar */}
//                     <section className="holiday-calendar-card">
//
//                         <div className="holiday-calendar-header">
//                             <h2 className="holiday-month-title">
//                                 {monthName}
//                             </h2>
//
//                             <div className="holiday-calendar-actions">
//                                 <button
//                                     type="button"
//                                     className="holiday-today-button"
//                                     onClick={goToToday}
//                                 >
//                                     Today
//                                 </button>
//
//                                 <button
//                                     type="button"
//                                     className="holiday-nav-button"
//                                     onClick={previousMonth}
//                                     aria-label="Previous month"
//                                 >
//                                     <ChevronLeft size={18} />
//                                 </button>
//
//                                 <button
//                                     type="button"
//                                     className="holiday-nav-button"
//                                     onClick={nextMonth}
//                                     aria-label="Next month"
//                                 >
//                                     <ChevronRight size={18} />
//                                 </button>
//                             </div>
//                         </div>
//
//                         {/* Weekdays */}
//                         <div className="holiday-weekdays">
//                             {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
//                                 (day) => (
//                                     <div
//                                         className="holiday-weekday"
//                                         key={day}
//                                     >
//                                         {day}
//                                     </div>
//                                 )
//                             )}
//                         </div>
//
//                         {/* Calendar */}
//                         <div className="holiday-calendar-grid">
//                             {calendarDays.map((date, index) => {
//                                 if (!date) {
//                                     return (
//                                         <div
//                                             className="holiday-calendar-day empty"
//                                             key={`empty-${index}`}
//                                         />
//                                     );
//                                 }
//
//                                 const holiday = getHolidayForDate(date);
//
//                                 const classes = [
//                                     'holiday-calendar-day',
//                                     isToday(date) ? 'today' : '',
//                                     isSelected(date) ? 'selected' : '',
//                                     holiday ? 'has-holiday' : '',
//                                 ]
//                                     .filter(Boolean)
//                                     .join(' ');
//
//                                 return (
//                                     <button
//                                         type="button"
//                                         className={classes}
//                                         key={dateKey(date)}
//                                         onClick={() =>
//                                             setSelectedDate(date)
//                                         }
//                                     >
//                                         <span className="holiday-day-number">
//                                             {date.getDate()}
//                                         </span>
//
//                                         {holiday && (
//                                             <span className="holiday-day-name">
//                                                 {holiday.name}
//                                             </span>
//                                         )}
//                                     </button>
//                                 );
//                             })}
//                         </div>
//
//                         {/* Legend */}
//                         <div className="holiday-calendar-legend">
//                             <div className="holiday-legend-item">
//                                 <span
//                                     className="holiday-legend-dot"
//                                     style={{ background: '#4F46E5' }}
//                                 />
//                                 Today
//                             </div>
//
//                             <div className="holiday-legend-item">
//                                 <span
//                                     className="holiday-legend-dot"
//                                     style={{ background: '#059669' }}
//                                 />
//                                 Holiday
//                             </div>
//                         </div>
//
//                         {/* Selected Date Details */}
//                         {selectedDate && (
//                             <div className="holiday-selected-card">
//                                 <h3 className="holiday-selected-title">
//                                     {selectedDate.toLocaleDateString(
//                                         'en-IN',
//                                         {
//                                             weekday: 'long',
//                                             day: 'numeric',
//                                             month: 'long',
//                                             year: 'numeric',
//                                         }
//                                     )}
//                                 </h3>
//
//                                 {selectedHoliday ? (
//                                     <>
//                                         <p className="holiday-selected-description">
//                                             <strong>
//                                                 {selectedHoliday.name}
//                                             </strong>
//                                         </p>
//
//                                         {selectedHoliday.description && (
//                                             <p className="holiday-selected-description">
//                                                 {selectedHoliday.description}
//                                             </p>
//                                         )}
//
//                                         {selectedHoliday.type && (
//                                             <span className="holiday-list-type">
//                                                 {selectedHoliday.type}
//                                             </span>
//                                         )}
//                                     </>
//                                 ) : (
//                                     <p className="holiday-selected-description">
//                                         No holiday scheduled for this date.
//                                     </p>
//                                 )}
//                             </div>
//                         )}
//
//                     </section>
//
//                     {/* Upcoming Holidays */}
//                     <section className="holiday-list-card">
//
//                         <h2 className="holiday-list-title">
//                             Upcoming Holidays
//                         </h2>
//
//                         <p className="holiday-list-subtitle">
//                             Your next scheduled holidays.
//                         </p>
//
//                         {loading ? (
//                             <div className="holiday-empty">
//                                 <Clock size={30} />
//                                 <p>Loading holidays...</p>
//                             </div>
//                         ) : upcomingHolidays.length > 0 ? (
//                             upcomingHolidays.map((holiday, index) => (
//                                 <div
//                                     className="holiday-list-item"
//                                     key={holiday.id ?? index}
//                                 >
//                                     <div className="holiday-list-icon">
//                                         <PartyPopper size={20} />
//                                     </div>
//
//                                     <div>
//                                         <p className="holiday-list-name">
//                                             {holiday.name}
//                                         </p>
//
//                                         <p className="holiday-list-date">
//                                             {formatHolidayDate(
//                                                 holiday.date
//                                             )}
//                                         </p>
//
//                                         {holiday.type && (
//                                             <span className="holiday-list-type">
//                                                 {holiday.type}
//                                             </span>
//                                         )}
//                                     </div>
//                                 </div>
//                             ))
//                         ) : (
//                             <div className="holiday-empty">
//                                 <CalendarCheck size={35} />
//                                 <p>No upcoming holidays available.</p>
//                             </div>
//                         )}
//
//                     </section>
//
//                 </div>
//             </div>
//         </>
//     );
// };
//
// export default HolidayCalendar;