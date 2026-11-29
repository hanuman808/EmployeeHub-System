package com.sh.app.controllers;

import com.sh.app.dto.ApplyLeaveRequest;
import com.sh.app.dto.LeaveBalanceResponse;
import com.sh.app.dto.LeaveResponse;
import com.sh.app.dto.ReviewLeaveRequest;
import com.sh.app.entity.LeaveStatus;
import com.sh.app.services.LeaveRequestService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;

    public LeaveRequestController(LeaveRequestService leaveRequestService) {
        this.leaveRequestService = leaveRequestService;
    }

    // =====================================================
    // EMPLOYEE: APPLY FOR LEAVE
    // POST /api/leaves
    // =====================================================

    @PostMapping
    public ResponseEntity<LeaveResponse> applyLeave(
            @Valid @RequestBody ApplyLeaveRequest request,
            Authentication authentication) {

        LeaveResponse response = leaveRequestService.applyLeave(
                authentication.getName(),
                request
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // =====================================================
    // EMPLOYEE: GET OWN LEAVE REQUESTS
    // GET /api/leaves/my
    // =====================================================

    @GetMapping("/my")
    public ResponseEntity<List<LeaveResponse>> getMyLeaves(
            Authentication authentication) {

        List<LeaveResponse> leaves =
                leaveRequestService.getMyLeaves(authentication.getName());

        return ResponseEntity.ok(leaves);
    }

    // =====================================================
    // EMPLOYEE: GET OWN LEAVE BALANCE
    // GET /api/leaves/balance
    // =====================================================

    @GetMapping("/balance")
    public ResponseEntity<LeaveBalanceResponse> getMyLeaveBalance(
            Authentication authentication) {

        LeaveBalanceResponse balance =
                leaveRequestService.getMyLeaveBalance(
                        authentication.getName()
                );

        return ResponseEntity.ok(balance);
    }

    // =====================================================
    // EMPLOYEE: CANCEL PENDING LEAVE
    // PATCH /api/leaves/{id}/cancel
    // =====================================================

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<LeaveResponse> cancelLeave(
            @PathVariable Long id,
            Authentication authentication) {

        LeaveResponse response =
                leaveRequestService.cancelLeave(
                        authentication.getName(),
                        id
                );

        return ResponseEntity.ok(response);
    }

    // =====================================================
    // MANAGER / HR: GET ALL LEAVE REQUESTS
    // GET /api/leaves/admin/all        needs LEAVE_VIEW
    // =====================================================

    @GetMapping("/admin/all")
    public ResponseEntity<List<LeaveResponse>> getAllLeaveRequests(
            Authentication authentication) {

        requirePermission(authentication, "LEAVE_VIEW");

        List<LeaveResponse> leaves =
                leaveRequestService.getAllLeaveRequests();

        return ResponseEntity.ok(leaves);
    }

    // =====================================================
    // MANAGER / HR: APPROVE OR REJECT
    // PATCH /api/leaves/admin/{id}/review?decision=APPROVED
    //   APPROVED needs LEAVE_APPROVE, anything else needs LEAVE_REJECT
    // =====================================================

    @PatchMapping("/admin/{id}/review")
    public ResponseEntity<LeaveResponse> reviewLeave(
            @PathVariable Long id,
            @RequestParam LeaveStatus decision,
            @Valid @RequestBody(required = false) ReviewLeaveRequest request,
            Authentication authentication) {

        requirePermission(
                authentication,
                decision == LeaveStatus.APPROVED ? "LEAVE_APPROVE" : "LEAVE_REJECT"
        );

        LeaveResponse response =
                leaveRequestService.reviewLeave(
                        id,
                        authentication.getName(),
                        decision,
                        request
                );

        return ResponseEntity.ok(response);
    }

    // =====================================================
    // PERMISSION CHECK
    // =====================================================

    private void requirePermission(
            Authentication authentication,
            String permissionCode) {

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new AccessDeniedException("Authentication required");
        }

        boolean allowed = authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(permissionCode::equals);

        if (!allowed) {
            throw new AccessDeniedException(
                    "You do not have permission to do this.");
        }
    }
}