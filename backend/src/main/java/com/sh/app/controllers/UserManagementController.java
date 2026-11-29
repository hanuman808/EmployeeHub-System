
package com.sh.app.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.sh.app.dto.AssignRoleRequest;
import com.sh.app.dto.ResetPasswordRequest;
import com.sh.app.dto.UserManagementResponse;
import com.sh.app.dto.UserStatusRequest;
import com.sh.app.services.EmployeeService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserManagementController {

    private final EmployeeService employeeService;

    public UserManagementController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // Get all users or search by name/email
    @GetMapping
    public List<UserManagementResponse> getAllUsers(
            @RequestParam(required = false) String search) {

        return employeeService.getAllUsers(search);
    }

    // Assign access role
    @PatchMapping("/{employeeId}/role")
    public UserManagementResponse assignRole(
            @PathVariable Long employeeId,
            @Valid @RequestBody AssignRoleRequest request) {

        employeeService.assignRole(employeeId, request);

        return employeeService.getAllUsers(null)
                .stream()
                .filter(user -> user.id().equals(employeeId))
                .findFirst()
                .orElseThrow();
    }

    // Activate or deactivate user
    @PatchMapping("/{employeeId}/status")
    public UserManagementResponse updateUserStatus(
            @PathVariable Long employeeId,
            @Valid @RequestBody UserStatusRequest request) {

        return employeeService.updateUserStatus(employeeId, request);
    }

    // Reset user password
    @PatchMapping("/{employeeId}/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetUserPassword(
            @PathVariable Long employeeId,
            @Valid @RequestBody ResetPasswordRequest request) {

        employeeService.resetUserPassword(employeeId, request);
    }
}
