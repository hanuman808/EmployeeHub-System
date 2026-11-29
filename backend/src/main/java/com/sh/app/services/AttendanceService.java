
package com.sh.app.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sh.app.entity.Attendance;
import com.sh.app.entity.Employee;
import com.sh.app.repositories.AttendanceRepository;
import com.sh.app.repositories.EmployeeRepo;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepo employeeRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            EmployeeRepo employeeRepository) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
    }

    @Transactional
    public Attendance checkIn(Long employeeId) {

        LocalDate today = LocalDate.now();

        if (attendanceRepository.existsByEmployee_IdAndAttendanceDate(
                employeeId, today)) {
            throw new IllegalStateException(
                    "You have already checked in today.");
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Employee not found."));

        Attendance attendance = new Attendance(
                employee,
                today,
                LocalDateTime.now()
        );

        return attendanceRepository.save(attendance);
    }

    @Transactional
    public Attendance checkOut(Long employeeId) {

        LocalDate today = LocalDate.now();

        Attendance attendance = attendanceRepository
                .findByEmployee_IdAndAttendanceDate(employeeId, today)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "You must check in before checking out."));

        if (attendance.getCheckOutTime() != null) {
            throw new IllegalStateException(
                    "You have already checked out today.");
        }

        attendance.setCheckOutTime(LocalDateTime.now());

        return attendanceRepository.save(attendance);
    }

    @Transactional(readOnly = true)
    public List<Attendance> getEmployeeAttendance(Long employeeId) {

        if (!employeeRepository.existsById(employeeId)) {
            throw new IllegalArgumentException("Employee not found.");
        }

        return attendanceRepository
                .findByEmployee_IdOrderByAttendanceDateDesc(employeeId);
    }

    @Transactional(readOnly = true)
    public List<Attendance> getAllAttendance() {
        return attendanceRepository
                .findAllByOrderByAttendanceDateDesc();
    }

    @Transactional(readOnly = true)
    public List<Attendance> getAttendanceByDate(LocalDate date) {
        return attendanceRepository
                .findByAttendanceDateOrderByCheckInTimeDesc(date);
    }

    @Transactional(readOnly = true)
    public Attendance getAttendanceByEmployeeAndDate(
            Long employeeId, LocalDate date) {

        return attendanceRepository
                .findByEmployee_IdAndAttendanceDate(employeeId, date)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Attendance record not found."));
    }
}
