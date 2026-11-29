package com.sh.app.controllers;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.sh.app.dto.AttendanceResponse;
import com.sh.app.entity.Employee;
import com.sh.app.repositories.EmployeeRepo;
import com.sh.app.service.AttendanceService;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final EmployeeRepo employeeRepo;

    public AttendanceController(
            AttendanceService attendanceService,
            EmployeeRepo employeeRepo) {
        this.attendanceService = attendanceService;
        this.employeeRepo = employeeRepo;
    }

    // Employee: Check-In
    @PostMapping("/check-in")
    public ResponseEntity<?> checkIn(Authentication authentication) {

        try {
            Employee employee = getLoggedInEmployee(authentication);

            AttendanceResponse response = AttendanceResponse.from(
                    attendanceService.checkIn(employee.getId())
            );

            return ResponseEntity.ok(response);

        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Employee: Check-Out
    @PostMapping("/check-out")
    public ResponseEntity<?> checkOut(Authentication authentication) {

        try {
            Employee employee = getLoggedInEmployee(authentication);

            AttendanceResponse response = AttendanceResponse.from(
                    attendanceService.checkOut(employee.getId())
            );

            return ResponseEntity.ok(response);

        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Employee: Get own attendance history
    @GetMapping("/my")
    public ResponseEntity<?> getMyAttendance(Authentication authentication) {

        try {
            Employee employee = getLoggedInEmployee(authentication);

            List<AttendanceResponse> response =
                    attendanceService.getEmployeeAttendance(employee.getId())
                            .stream()
                            .map(AttendanceResponse::from)
                            .toList();

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Admin: Get all attendance records
    @GetMapping("/admin")
    public List<AttendanceResponse> getAllAttendance() {

        return attendanceService.getAllAttendance()
                .stream()
                .map(AttendanceResponse::from)
                .toList();
    }

    // Admin: Get attendance by date
    @GetMapping("/admin/date")
    public List<AttendanceResponse> getAttendanceByDate(
            @RequestParam LocalDate date) {

        return attendanceService.getAttendanceByDate(date)
                .stream()
                .map(AttendanceResponse::from)
                .toList();
    }

    // Admin: Get attendance for employee on a date
    @GetMapping("/admin/employee/{employeeId}")
    public ResponseEntity<?> getAttendanceByEmployeeAndDate(
            @PathVariable Long employeeId,
            @RequestParam LocalDate date) {

        try {
            AttendanceResponse response = AttendanceResponse.from(
                    attendanceService.getAttendanceByEmployeeAndDate(
                            employeeId, date
                    )
            );

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Get employee from JWT-authenticated email
    private Employee getLoggedInEmployee(Authentication authentication) {

        String email = authentication.getName();

        return employeeRepo.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Employee not found."));
    }
}