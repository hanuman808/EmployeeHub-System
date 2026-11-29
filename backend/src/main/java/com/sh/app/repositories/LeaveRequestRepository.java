
package com.sh.app.repositories;

import com.sh.app.entity.LeaveRequest;
import com.sh.app.entity.LeaveStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    // Employee: fetch own leave requests
    List<LeaveRequest> findByEmployeeIdOrderByAppliedDateDesc(Long employeeId);

    // Admin: fetch all leave requests
    List<LeaveRequest> findAllByOrderByAppliedDateDesc();

    // Admin: fetch leave requests by status
    List<LeaveRequest> findByStatusOrderByAppliedDateDesc(
            LeaveStatus status
    );

    // Check overlapping leave dates
    @Query("""
        SELECT l FROM LeaveRequest l
        WHERE l.employee.id = :employeeId
        AND l.status IN :statuses
        AND l.startDate <= :endDate
        AND l.endDate >= :startDate
    """)
    List<LeaveRequest> findOverlappingLeaves(
            @Param("employeeId") Long employeeId,
            @Param("statuses") List<LeaveStatus> statuses,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    // Sum leave days by employee and status
    @Query("""
        SELECT COALESCE(SUM(l.totalDays), 0)
        FROM LeaveRequest l
        WHERE l.employee.id = :employeeId
        AND l.status = :status
    """)
    Long sumLeaveDaysByEmployeeAndStatus(
            @Param("employeeId") Long employeeId,
            @Param("status") LeaveStatus status
    );
}
