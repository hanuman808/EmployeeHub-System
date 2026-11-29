package com.sh.app.services;

import com.sh.app.dto.ApplyLeaveRequest;
import com.sh.app.dto.LeaveBalanceResponse;
import com.sh.app.dto.LeaveResponse;
import com.sh.app.dto.ReviewLeaveRequest;
import com.sh.app.entity.Employee;
import com.sh.app.entity.LeaveRequest;
import com.sh.app.entity.LeaveStatus;
import com.sh.app.repositories.EmployeeRepo;
import com.sh.app.repositories.LeaveRequestRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class LeaveRequestService {

    private static final int ANNUAL_LEAVE_LIMIT = 12;

    private static final List<LeaveStatus> ACTIVE_STATUSES =
            Arrays.asList(LeaveStatus.PENDING, LeaveStatus.APPROVED);

    private final LeaveRequestRepository leaveRequestRepo;
    private final EmployeeRepo employeeRepo;

    public LeaveRequestService(
            LeaveRequestRepository leaveRequestRepo,
            EmployeeRepo employeeRepo) {

        this.leaveRequestRepo = leaveRequestRepo;
        this.employeeRepo = employeeRepo;
    }

    // =====================================================
    // EMPLOYEE: APPLY FOR LEAVE
    // =====================================================

    public LeaveResponse applyLeave(
            String employeeEmail,
            ApplyLeaveRequest request) {

        Employee employee = getEmployeeByEmail(employeeEmail);

        LocalDate startDate = request.getStartDate();
        LocalDate endDate = request.getEndDate();

        validateLeaveDates(startDate, endDate);

        String leaveType = request.getLeaveType().trim();

        if (leaveType.isEmpty()) {
            throw new IllegalArgumentException("Leave type is required");
        }

        int totalDays = calculateWorkingDays(startDate, endDate);

        if (totalDays == 0) {
            throw new IllegalArgumentException(
                    "Leave must contain at least one working day");
        }

        // Prevent overlapping pending or approved leave
        List<LeaveRequest> overlappingLeaves =
                leaveRequestRepo.findOverlappingLeaves(
                        employee.getId(),
                        ACTIVE_STATUSES,
                        startDate,
                        endDate
                );

        if (!overlappingLeaves.isEmpty()) {
            throw new IllegalArgumentException(
                    "You already have a pending or approved leave "
                            + "during the selected dates");
        }

        // Check annual leave balance year by year
        validateAnnualBalance(employee.getId(), startDate, endDate);

        LeaveRequest leave = new LeaveRequest();

        leave.setEmployee(employee);
        leave.setLeaveType(leaveType);
        leave.setStartDate(startDate);
        leave.setEndDate(endDate);
        leave.setTotalDays(totalDays);
        leave.setReason(request.getReason().trim());
        leave.setStatus(LeaveStatus.PENDING);
        leave.setAppliedDate(LocalDate.now());

        LeaveRequest savedLeave = leaveRequestRepo.save(leave);

        return mapToResponse(savedLeave);
    }

    // =====================================================
    // EMPLOYEE: GET OWN LEAVE REQUESTS
    // =====================================================

    @Transactional(readOnly = true)
    public List<LeaveResponse> getMyLeaves(String employeeEmail) {

        Employee employee = getEmployeeByEmail(employeeEmail);

        return leaveRequestRepo
                .findByEmployeeIdOrderByAppliedDateDesc(employee.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // EMPLOYEE: GET LEAVE BALANCE
    // =====================================================

    @Transactional(readOnly = true)
    public LeaveBalanceResponse getMyLeaveBalance(String employeeEmail) {

        Employee employee = getEmployeeByEmail(employeeEmail);

        return calculateLeaveBalance(employee.getId(), LocalDate.now().getYear());
    }

    // =====================================================
    // EMPLOYEE: CANCEL PENDING LEAVE
    // =====================================================

    public LeaveResponse cancelLeave(
            String employeeEmail,
            Long leaveId) {

        Employee employee = getEmployeeByEmail(employeeEmail);

        LeaveRequest leave = getLeaveById(leaveId);

        // Employees can cancel only their own requests
        if (!leave.getEmployee().getId().equals(employee.getId())) {
            throw new IllegalArgumentException(
                    "You cannot cancel another employee's leave");
        }

        // Only pending requests can be cancelled
        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending leave requests can be cancelled");
        }

        leave.setStatus(LeaveStatus.CANCELLED);

        LeaveRequest updatedLeave = leaveRequestRepo.save(leave);

        return mapToResponse(updatedLeave);
    }

    // =====================================================
    // ADMIN: GET ALL LEAVE REQUESTS
    // =====================================================

    @Transactional(readOnly = true)
    public List<LeaveResponse> getAllLeaveRequests() {

        return leaveRequestRepo
                .findAllByOrderByAppliedDateDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // ADMIN: APPROVE OR REJECT LEAVE
    // =====================================================

    public LeaveResponse reviewLeave(
            Long leaveId,
            String reviewerEmail,
            LeaveStatus decision,
            ReviewLeaveRequest request) {

        Employee reviewer = getEmployeeByEmail(reviewerEmail);

        LeaveRequest leave = getLeaveById(leaveId);

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalArgumentException(
                    "This leave request has already been reviewed");
        }

        if (decision != LeaveStatus.APPROVED
                && decision != LeaveStatus.REJECTED) {

            throw new IllegalArgumentException(
                    "Decision must be APPROVED or REJECTED");
        }

        // Recheck balance before approving
        if (decision == LeaveStatus.APPROVED) {

            validateAnnualBalance(
                    leave.getEmployee().getId(),
                    leave.getStartDate(),
                    leave.getEndDate(),
                    leaveId
            );
        }

        leave.setStatus(decision);
        leave.setReviewedBy(reviewer);
        leave.setReviewComment(
                request != null && request.getReviewComment() != null
                        ? request.getReviewComment().trim()
                        : null
        );

        LeaveRequest updatedLeave = leaveRequestRepo.save(leave);

        return mapToResponse(updatedLeave);
    }

    // =====================================================
    // LEAVE BALANCE CALCULATION
    // =====================================================

    private LeaveBalanceResponse calculateLeaveBalance(
            Long employeeId,
            int year) {

        LocalDate yearStart = LocalDate.of(year, 1, 1);
        LocalDate yearEnd = LocalDate.of(year, 12, 31);

        List<LeaveRequest> leaves =
                leaveRequestRepo.findOverlappingLeaves(
                        employeeId,
                        ACTIVE_STATUSES,
                        yearStart,
                        yearEnd
                );

        int used = 0;
        int pending = 0;

        for (LeaveRequest leave : leaves) {

            int days = calculateWorkingDaysWithinYear(
                    leave.getStartDate(),
                    leave.getEndDate(),
                    year
            );

            if (leave.getStatus() == LeaveStatus.APPROVED) {
                used += days;
            } else if (leave.getStatus() == LeaveStatus.PENDING) {
                pending += days;
            }
        }

        int available = ANNUAL_LEAVE_LIMIT - used - pending;

        return new LeaveBalanceResponse(
                ANNUAL_LEAVE_LIMIT,
                used,
                pending,
                Math.max(available, 0)
        );
    }

    // =====================================================
    // CHECK ANNUAL BALANCE BEFORE APPLYING
    // =====================================================

    private void validateAnnualBalance(
            Long employeeId,
            LocalDate startDate,
            LocalDate endDate) {

        validateAnnualBalance(employeeId, startDate, endDate, null);
    }

    private void validateAnnualBalance(
            Long employeeId,
            LocalDate startDate,
            LocalDate endDate,
            Long excludedLeaveId) {

        int firstYear = startDate.getYear();
        int lastYear = endDate.getYear();

        for (int year = firstYear; year <= lastYear; year++) {

            int requestedDays = calculateWorkingDaysWithinYear(
                    startDate,
                    endDate,
                    year
            );

            if (requestedDays == 0) {
                continue;
            }

            LocalDate yearStart = LocalDate.of(year, 1, 1);
            LocalDate yearEnd = LocalDate.of(year, 12, 31);

            List<LeaveRequest> existingLeaves =
                    leaveRequestRepo.findOverlappingLeaves(
                            employeeId,
                            ACTIVE_STATUSES,
                            yearStart,
                            yearEnd
                    );

            int alreadyBooked = 0;

            for (LeaveRequest existing : existingLeaves) {

                if (excludedLeaveId != null
                        && existing.getId().equals(excludedLeaveId)) {
                    continue;
                }

                alreadyBooked += calculateWorkingDaysWithinYear(
                        existing.getStartDate(),
                        existing.getEndDate(),
                        year
                );
            }

            int remaining = ANNUAL_LEAVE_LIMIT - alreadyBooked;

            if (requestedDays > remaining) {
                throw new IllegalArgumentException(
                        "Insufficient leave balance for year "
                                + year
                                + ". Available: "
                                + Math.max(remaining, 0)
                                + " days, requested: "
                                + requestedDays
                                + " days");
            }
        }
    }

    // =====================================================
    // WORKING DAYS CALCULATION
    // EXCLUDES SATURDAY AND SUNDAY
    // =====================================================

    private int calculateWorkingDays(
            LocalDate startDate,
            LocalDate endDate) {

        int workingDays = 0;

        LocalDate date = startDate;

        while (!date.isAfter(endDate)) {

            DayOfWeek day = date.getDayOfWeek();

            if (day != DayOfWeek.SATURDAY
                    && day != DayOfWeek.SUNDAY) {

                workingDays++;
            }

            date = date.plusDays(1);
        }

        return workingDays;
    }

    private int calculateWorkingDaysWithinYear(
            LocalDate startDate,
            LocalDate endDate,
            int year) {

        LocalDate yearStart = LocalDate.of(year, 1, 1);
        LocalDate yearEnd = LocalDate.of(year, 12, 31);

        LocalDate effectiveStart =
                startDate.isBefore(yearStart) ? yearStart : startDate;

        LocalDate effectiveEnd =
                endDate.isAfter(yearEnd) ? yearEnd : endDate;

        if (effectiveStart.isAfter(effectiveEnd)) {
            return 0;
        }

        return calculateWorkingDays(effectiveStart, effectiveEnd);
    }

    // =====================================================
    // VALIDATION
    // =====================================================

    private void validateLeaveDates(
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException(
                    "Start date and end date are required");
        }

        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException(
                    "End date cannot be before start date");
        }

        if (startDate.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Leave cannot be applied for past dates");
        }
    }

    // =====================================================
    // EMPLOYEE LOOKUP
    // =====================================================

    private Employee getEmployeeByEmail(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "Authenticated employee email is required");
        }

        return employeeRepo.findByEmail(
                        email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Employee not found"));
    }

    // =====================================================
    // LEAVE REQUEST LOOKUP
    // =====================================================

    private LeaveRequest getLeaveById(Long leaveId) {

        return leaveRequestRepo.findById(leaveId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Leave request not found: " + leaveId));
    }

    // =====================================================
    // ENTITY -> DTO MAPPING
    // =====================================================

    private LeaveResponse mapToResponse(LeaveRequest leave) {

        Employee employee = leave.getEmployee();
        Employee reviewer = leave.getReviewedBy();

        return new LeaveResponse(
                leave.getId(),
                employee.getId(),
                employee.getName(),
                leave.getLeaveType(),
                leave.getStartDate(),
                leave.getEndDate(),
                leave.getTotalDays(),
                leave.getReason(),
                leave.getStatus().name(),
                leave.getAppliedDate(),
                reviewer != null ? reviewer.getId() : null,
                leave.getReviewComment()
        );
    }
}