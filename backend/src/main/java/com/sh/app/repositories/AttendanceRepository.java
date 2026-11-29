package com.sh.app.repositories;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sh.app.entity.Attendance;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    // Find attendance for a specific employee on a specific date
    Optional<Attendance> findByEmployee_IdAndAttendanceDate(
            Long employeeId,
            LocalDate attendanceDate
    );

    // Check whether employee already has an attendance record for that date
    boolean existsByEmployee_IdAndAttendanceDate(
            Long employeeId,
            LocalDate attendanceDate
    );

    // Get attendance history for a particular employee
    List<Attendance> findByEmployee_IdOrderByAttendanceDateDesc(
            Long employeeId
    );

    // Get attendance records for a specific date
    List<Attendance> findByAttendanceDateOrderByCheckInTimeDesc(
            LocalDate attendanceDate
    );

    // Get all attendance records, newest date first
    List<Attendance> findAllByOrderByAttendanceDateDesc();
}